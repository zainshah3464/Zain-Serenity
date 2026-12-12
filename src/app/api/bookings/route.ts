import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import Booking from "@/models/Booking";
import Room from "@/models/Room";
import User from "@/models/User";
import PropertySettings from "@/models/PropertySettings";
import { calculateBookingPrice } from "@/lib/pricing";
import { isRoomAvailable } from "@/lib/checkAvailability";
import { parseBookingDate, validateBookingInput } from "@/lib/bookingValidation";
import { rateLimit } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/requestIp";
import { expireStalePendingBookings } from "@/lib/checkAvailability";
import { getPropertyDateBounds } from "@/lib/propertyTime";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const clientIp = getClientIp(req);
  if (!(await rateLimit(`booking:${session.user.id}:${clientIp}`, 10, 10 * 60_000)).ok) {
    return NextResponse.json({ error: "Too many booking attempts. Please wait before trying again." }, { status: 429 });
  }

  let payload: Record<string, unknown>;
  try { payload = await req.json(); }
  catch { return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 }); }

  const { roomId, checkIn: rawCheckIn, checkOut: rawCheckOut, guests, children = 0, specialRequests = "", addOnIds = [] } = payload;
  if (typeof roomId !== "string" || !mongoose.isValidObjectId(roomId)) {
    return NextResponse.json({ error: "A valid room is required." }, { status: 400 });
  }
  if (!Array.isArray(addOnIds) || addOnIds.length > 10 || addOnIds.some((id) => typeof id !== "string" || id.length > 64)) {
    return NextResponse.json({ error: "Choose up to 10 valid optional services." }, { status: 400 });
  }
  if (typeof specialRequests !== "string" || specialRequests.length > 1000) {
    return NextResponse.json({ error: "Special requests must be 1,000 characters or fewer." }, { status: 400 });
  }

  const checkIn = parseBookingDate(rawCheckIn);
  const checkOut = parseBookingDate(rawCheckOut);
  if (!checkIn || !checkOut) return NextResponse.json({ error: "Invalid booking dates." }, { status: 400 });

  await dbConnect();
  const propertySettings = await PropertySettings.findOne({ key: "default" }).lean();
  const propertyTimezone = propertySettings?.timezone || "Indian/Mauritius";
  const propertyToday = getPropertyDateBounds(new Date(), propertyTimezone).start;
  const errors = validateBookingInput({ checkIn: rawCheckIn, checkOut: rawCheckOut, guests, children }, propertyToday);
  if (errors.length) return NextResponse.json({ error: errors.join(" ") }, { status: 400 });

  // Serialize booking creation per room with a short lease. The atomic update is
  // performed by MongoDB, so simultaneous application instances cannot both own it.
  const lockToken = randomUUID();
  const room = await Room.findOneAndUpdate(
    {
      _id: roomId,
      status: "active",
      $or: [
        { bookingLockUntil: { $lt: new Date() } },
        { bookingLockUntil: { $exists: false } },
      ],
    },
    {
      $set: {
        bookingLockToken: lockToken,
        bookingLockUntil: new Date(Date.now() + 120_000),
      },
    },
    { new: true }
  ).select("price discount capacity").lean();

  if (!room) {
    const activeRoom = await Room.exists({ _id: roomId, status: "active" });
    return NextResponse.json(
      { error: activeRoom ? "A booking request for this room is already being processed. Please retry shortly." : "This room is unavailable for booking." },
      { status: activeRoom ? 409 : 404 }
    );
  }

  try {
    if ((guests as number) + (children as number) > room.capacity) {
      return NextResponse.json({ error: `This room accommodates up to ${room.capacity} guests.` }, { status: 400 });
    }
    if (!(await isRoomAvailable(roomId, checkIn, checkOut))) {
      return NextResponse.json({ error: "Room not available for selected dates." }, { status: 409 });
    }

    const nights = Math.round((checkOut.getTime() - checkIn.getTime()) / 86_400_000);
    const discount = Math.min(100, Math.max(0, Number(room.discount || 0)));
    const nightlyRate = Number(room.price) * (1 - discount / 100);
    const taxRate = Number(propertySettings?.taxRate ?? 10);
    const currency = String(propertySettings?.currency || "USD").toUpperCase();
    const availableAddOns = (propertySettings?.addOns || []).filter((item) => item.active);
    const selectedAddOns = availableAddOns.filter((item) => (addOnIds as string[]).includes(item.id));
    if (selectedAddOns.length !== new Set(addOnIds as string[]).size) return NextResponse.json({ error: "A selected service is no longer available. Refresh and try again." }, { status: 409 });
    const price = calculateBookingPrice({ nightlyRate, nights, taxRate, guests: (guests as number) + (children as number), addOns: selectedAddOns.map((item) => ({ id: item.id, name: item.name, price: item.price, pricingType: item.pricingType })) });
    const subtotal = price.subtotal;
    const totalPrice = price.total;
    if (!Number.isFinite(totalPrice) || totalPrice <= 0) {
      return NextResponse.json({ error: "The room price is not configured correctly. Please contact the property." }, { status: 422 });
    }

    const booking = await Booking.create({
      userId: session.user.id, roomId, checkIn, checkOut, guests: guests as number, children: children as number,
      totalPrice, subtotal, taxAmount: price.taxAmount, taxRate, currency, addOns: price.addOns, specialRequests: specialRequests.trim(),
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    });
    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error("Booking creation failed:", error);
    return NextResponse.json({ error: "Unable to create booking right now." }, { status: 500 });
  } finally {
    await Room.updateOne(
      { _id: roomId, bookingLockToken: lockToken },
      { $unset: { bookingLockToken: 1, bookingLockUntil: 1 } }
    );
  }
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  await expireStalePendingBookings();

  if (session.user.role === "admin") {
    const allBookings = await Booking.find({}).sort({ createdAt: -1 }).limit(500).lean();
    const roomIds = [...new Set(allBookings.map((booking) => booking.roomId))];
    const userIds = [...new Set(allBookings.map((booking) => booking.userId))];
    const [rooms, users] = await Promise.all([
      Room.find({ _id: { $in: roomIds } }, "name").lean(),
      User.find({ _id: { $in: userIds } }, "email").lean(),
    ]);
    const roomMap = new Map(rooms.map((room) => [room._id.toString(), room.name]));
    const userMap = new Map(users.map((user) => [user._id.toString(), user.email]));
    return NextResponse.json(allBookings.map((booking) => ({
      ...booking,
      roomName: roomMap.get(booking.roomId) || "Deleted Room",
      userEmail: userMap.get(booking.userId) || "Unknown User",
    })), { headers: { "Cache-Control": "private, no-store" } });
  }

  const userBookings = await Booking.find({ userId: session.user.id }).sort({ createdAt: -1 }).limit(100).lean();
  const roomIds = [...new Set(userBookings.map((booking) => booking.roomId))];
  const rooms = await Room.find({ _id: { $in: roomIds } }, "name").lean();
  const roomMap = new Map(rooms.map((room) => [room._id.toString(), room.name]));
  return NextResponse.json(userBookings.map((booking) => ({
    ...booking, roomName: roomMap.get(booking.roomId) || "Deleted Room",
  })), { headers: { "Cache-Control": "private, no-store" } });
}

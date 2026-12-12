import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import Booking from "@/models/Booking";
import BookingMessage from "@/models/BookingMessage";
import AdminAuditLog from "@/models/AdminAuditLog";
import { rateLimit } from "@/lib/rateLimiter";

async function authorizedBooking(id: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { session: null, booking: null };
  if (!mongoose.isValidObjectId(id)) return { session, booking: null };
  await dbConnect();
  const filter = session.user.role === "admin" ? { _id: id } : { _id: id, userId: session.user.id };
  const booking = await Booking.findOne(filter).select("_id userId roomId").lean();
  return { session, booking };
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { session, booking } = await authorizedBooking(id);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  const messages = await BookingMessage.find({ bookingId: id }).sort({ createdAt: 1 }).limit(250).lean();
  await BookingMessage.updateMany(
    { bookingId: id, senderRole: session.user.role === "admin" ? "customer" : "admin", readAt: { $exists: false } },
    { $set: { readAt: new Date() } },
  );
  return NextResponse.json({ messages }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { session, booking } = await authorizedBooking(id);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  if (!(await rateLimit("booking-message:" + id + ":" + session.user.id, 30, 60_000)).ok) return NextResponse.json({ error: "You are sending messages too quickly." }, { status: 429 });
  let body: { message?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message || message.length > 2000) return NextResponse.json({ error: "Message must contain 1–2,000 characters." }, { status: 400 });
  const role = session.user.role === "admin" ? "admin" : "customer";
  const created = await BookingMessage.create({
    bookingId: id, roomId: booking.roomId, guestId: booking.userId,
    senderId: session.user.id, senderRole: role, message,
  });
  if (role === "admin") await AdminAuditLog.create({ actorId: session.user.id, action: "booking.message_sent", entityType: "booking", entityId: id, summary: "Staff sent a message in the booking conversation" });
  return NextResponse.json(created, { status: 201 });
}

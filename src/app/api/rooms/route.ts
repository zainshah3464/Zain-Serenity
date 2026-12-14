import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import Room from "@/models/Room";
import Booking from "@/models/Booking";
import HousekeepingTask from "@/models/HousekeepingTask";
import { parseBookingDate } from "@/lib/bookingValidation";
import { expireStalePendingBookings } from "@/lib/checkAvailability";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const checkInParam = searchParams.get("checkIn");
  const checkOutParam = searchParams.get("checkOut");
  const featured = searchParams.get("featured");
  const guestsParam = searchParams.get("guests");
  const guestsValue = guestsParam === null ? null : Number(guestsParam);
  if (guestsParam !== null && (!Number.isSafeInteger(guestsValue) || (guestsValue as number) < 1 || (guestsValue as number) > 12)) {
    return NextResponse.json({ error: "Guest count must be between 1 and 12." }, { status: 400 });
  }
  const pageValue = Number(searchParams.get("page") || 1);
  const limitValue = Number(searchParams.get("limit") || 10);
  const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const limit = Number.isSafeInteger(limitValue) && limitValue > 0 ? Math.min(limitValue, 50) : 10;

  let checkIn: Date | null = null;
  let checkOut: Date | null = null;
  if (checkInParam || checkOutParam) {
    checkIn = parseBookingDate(checkInParam);
    checkOut = parseBookingDate(checkOutParam);
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      return NextResponse.json({ error: "Provide valid check-in and check-out dates." }, { status: 400 });
    }
  }

  await dbConnect();
  await expireStalePendingBookings();
  const filter: Record<string, unknown> = { status: "active" };
  const housekeepingBlockedIds = await HousekeepingTask.distinct("roomId", { status: { $in: ["needs_cleaning", "in_progress", "maintenance"] } });
  const blockedIds = new Set(housekeepingBlockedIds.filter((id): id is string => typeof id === "string" && mongoose.isValidObjectId(id)));
  if (featured === "true") filter.isFeatured = true;
  if (guestsValue !== null) filter.capacity = { $gte: guestsValue };
  if (checkIn && checkOut) {
    const overlappingRoomIds = await Booking.find({
      status: { $in: ["pending", "confirmed", "checked_in"] },
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn },
    }).distinct("roomId");
    overlappingRoomIds.forEach((id) => { if (typeof id === "string" && mongoose.isValidObjectId(id)) blockedIds.add(id); });
  }

  filter._id = { $nin: [...blockedIds].map((id) => new mongoose.Types.ObjectId(id)) };
  const rooms = await Room.aggregate([
    { $match: filter },
    {
      $lookup: {
        from: "reviews",
        let: { roomId: { $toString: "$_id" } },
        pipeline: [
          { $match: { $and: [{ $expr: { $eq: ["$roomId", "$$roomId"] } }, { $or: [{ moderationStatus: "approved" }, { moderationStatus: { $exists: false } }] }] } },
          { $group: { _id: null, average: { $avg: "$rating" } } },
        ],
        as: "reviewStats",
      },
    },
    { $addFields: { rating: { $round: [{ $ifNull: [{ $arrayElemAt: ["$reviewStats.average", 0] }, 0] }, 1] } } },
    { $project: { reviewStats: 0, bookingLockToken: 0, bookingLockUntil: 0 } },
    { $sort: { status: 1, isFeatured: -1, isNewRoom: -1, rating: -1, createdAt: -1 } },
    { $skip: (page - 1) * limit },
    { $limit: limit },
  ]);
  return NextResponse.json(rooms);
}

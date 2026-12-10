import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import Room from "@/models/Room";
import Booking from "@/models/Booking";
import { parseBookingDate } from "@/lib/bookingValidation";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const checkInParam = searchParams.get("checkIn");
  const checkOutParam = searchParams.get("checkOut");
  const featured = searchParams.get("featured");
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
  const filter: Record<string, any> = { status: { $in: ["active", "maintenance"] } };
  if (featured === "true") filter.isFeatured = true;
  if (checkIn && checkOut) {
    const overlappingRoomIds = await Booking.find({
      status: { $ne: "cancelled" },
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn },
    }).distinct("roomId");
    filter._id = {
      $nin: overlappingRoomIds
        .filter((id): id is string => typeof id === "string" && mongoose.isValidObjectId(id))
        .map((id) => new mongoose.Types.ObjectId(id)),
    };
  }

  const rooms = await Room.aggregate([
    { $match: filter },
    {
      $lookup: {
        from: "reviews",
        let: { roomId: { $toString: "$_id" } },
        pipeline: [
          { $match: { $expr: { $eq: ["$roomId", "$$roomId"] } } },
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

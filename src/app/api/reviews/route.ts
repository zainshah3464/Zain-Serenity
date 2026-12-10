import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import Booking from "@/models/Booking";
import Review from "@/models/Review";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Login required" }, { status: 401 });

  let payload: Record<string, unknown>;
  try { payload = await req.json(); }
  catch { return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 }); }
  const { roomId, rating, comment } = payload;
  if (typeof roomId !== "string" || !mongoose.isValidObjectId(roomId) ||
      !Number.isInteger(rating) || (rating as number) < 1 || (rating as number) > 5 ||
      typeof comment !== "string" || !comment.trim() || comment.trim().length > 2000) {
    return NextResponse.json({ error: "Provide a valid room, a rating from 1 to 5, and a comment up to 2,000 characters." }, { status: 400 });
  }

  await dbConnect();
  const eligibleStay = await Booking.findOne({
    userId: session.user.id, roomId, status: "confirmed", checkOut: { $lte: new Date() },
  }).select("_id").lean();
  if (!eligibleStay) return NextResponse.json({ error: "A review can be submitted after a completed confirmed stay." }, { status: 403 });

  try {
    const review = await Review.create({ userId: session.user.id, roomId, rating: rating as number, comment: comment.trim() });
    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return NextResponse.json({ error: "You have already reviewed this room." }, { status: 409 });
    }
    console.error("Review creation failed:", error);
    return NextResponse.json({ error: "Unable to submit review right now." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import Review from "@/models/Review";
import User from "@/models/User";
import Room from "@/models/Room";
import AdminAuditLog from "@/models/AdminAuditLog";

function escapeSearch(value: string) {
  return value.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
}

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "pending";
  const pageValue = Number(searchParams.get("page") || 1);
  const limitValue = Number(searchParams.get("limit") || 30);
  const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const limit = Number.isSafeInteger(limitValue) && limitValue > 0 ? Math.min(limitValue, 100) : 30;
  const query = (searchParams.get("q") || "").trim().slice(0, 80);
  const filter: Record<string, unknown> = {};
  if (status === "pending" || status === "approved" || status === "rejected") {
    if (status === "approved") filter.$or = [{ moderationStatus: "approved" }, { moderationStatus: { $exists: false } }];
    else filter.moderationStatus = status;
  } else if (status !== "all") {
    return NextResponse.json({ error: "Invalid moderation filter." }, { status: 400 });
  }
  if (query) {
    const searchFilter = { $or: ["comment", "moderationStatus"].map((field) => ({ [field]: { $regex: escapeSearch(query), $options: "i" } })) };
    if (filter.$or) filter.$and = [{ $or: filter.$or }, searchFilter];
    else filter.$or = searchFilter.$or;
  }

  await dbConnect();
  const [reviews, total] = await Promise.all([
    Review.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Review.countDocuments(filter),
  ]);
  const userIds = [...new Set(reviews.map((review) => String(review.userId)))];
  const roomIds = [...new Set(reviews.map((review) => String(review.roomId)))];
  const [users, rooms] = await Promise.all([
    userIds.length ? User.find({ _id: { $in: userIds } }).select("name email").lean() : [],
    roomIds.length ? Room.find({ _id: { $in: roomIds } }).select("name").lean() : [],
  ]);
  const userMap = new Map(users.map((user) => [user._id.toString(), user]));
  const roomMap = new Map(rooms.map((room) => [room._id.toString(), room.name]));
  return NextResponse.json({
    reviews: reviews.map((review) => ({
      ...review,
      moderationStatus: review.moderationStatus || "approved",
      guest: userMap.get(String(review.userId)) || null,
      roomName: roomMap.get(String(review.roomId)) || "Deleted room",
    })),
    pagination: { page, limit, total, pages: Math.ceil(total / limit), hasNext: page * limit < total, hasPrevious: page > 1 },
  }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: { id?: unknown; status?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  if (typeof body.id !== "string" || !mongoose.isValidObjectId(body.id)) return NextResponse.json({ error: "Invalid review ID." }, { status: 400 });
  if (!["pending", "approved", "rejected"].includes(String(body.status))) return NextResponse.json({ error: "Choose a valid moderation status." }, { status: 400 });
  const moderationStatus = body.status as "pending" | "approved" | "rejected";
  await dbConnect();
  const review = await Review.findByIdAndUpdate(body.id, { $set: { moderationStatus } }, { new: true, runValidators: true });
  if (!review) return NextResponse.json({ error: "Review not found." }, { status: 404 });
  await AdminAuditLog.create({
    actorId: session.user.id,
    action: "review.moderated",
    entityType: "review",
    entityId: review._id.toString(),
    summary: "Guest review moderation status changed",
    metadata: { moderationStatus, rating: review.rating, roomId: review.roomId },
  });
  return NextResponse.json({ success: true, moderationStatus: review.moderationStatus }, { headers: { "Cache-Control": "private, no-store" } });
}

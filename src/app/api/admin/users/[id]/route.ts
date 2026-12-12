import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import Booking from "@/models/Booking";
import Review from "@/models/Review";
import AdminAuditLog from "@/models/AdminAuditLog";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
  let body: { role?: unknown; isVerified?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  if (body.role === undefined && body.isVerified === undefined) return NextResponse.json({ error: "No changes supplied." }, { status: 400 });
  if (body.role !== undefined && !["admin", "customer"].includes(String(body.role))) return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  if (body.isVerified !== undefined && typeof body.isVerified !== "boolean") return NextResponse.json({ error: "Verification state must be a boolean." }, { status: 400 });
  if (id === session.user.id && body.role === "customer") return NextResponse.json({ error: "You cannot remove your own administrator access." }, { status: 409 });
  if (id === session.user.id && body.isVerified === false) return NextResponse.json({ error: "You cannot revoke verification on your active administrator account." }, { status: 409 });
  await dbConnect();
  const existingUser = await User.findById(id).select("role").lean();
  if (!existingUser) return NextResponse.json({ error: "User not found." }, { status: 404 });
  if (existingUser.role === "admin" && body.role === "customer" && await User.countDocuments({ role: "admin" }) <= 1) return NextResponse.json({ error: "The last administrator cannot be demoted." }, { status: 409 });
  const update: Record<string, unknown> = {};
  if (body.role !== undefined) update.role = body.role;
  if (body.isVerified !== undefined) update.isVerified = body.isVerified;
  const user = await User.findByIdAndUpdate(id, { $set: update }, { new: true, runValidators: true })
    .select("_id name email role isVerified lastLogin createdAt updatedAt")
    .lean();
  if (!user) return NextResponse.json({ error: "User not found." }, { status: 404 });
  await AdminAuditLog.create({ actorId: session.user.id, action: "user.updated", entityType: "user", entityId: id, summary: "User account updated", metadata: update });
  return NextResponse.json(user, { headers: { "Cache-Control": "private, no-store" } });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
  if (id === session.user.id) return NextResponse.json({ error: "You cannot delete your own account." }, { status: 409 });
  await dbConnect();
  const existingUser = await User.findById(id).select("role").lean();
  if (!existingUser) return NextResponse.json({ error: "User not found." }, { status: 404 });
  if (existingUser.role === "admin" && await User.countDocuments({ role: "admin" }) <= 1) return NextResponse.json({ error: "The last administrator cannot be deleted." }, { status: 409 });
  const [hasBookings, hasReviews] = await Promise.all([
    Booking.exists({ userId: id }),
    Review.exists({ userId: id }),
  ]);
  if (hasBookings || hasReviews) return NextResponse.json({ error: "This account has reservation or review history. Keep the account to preserve guest records; you can change its role instead." }, { status: 409 });
  const user = await User.findByIdAndDelete(id).select("_id").lean();
  if (!user) return NextResponse.json({ error: "User not found." }, { status: 404 });
  await AdminAuditLog.create({ actorId: session.user.id, action: "user.deleted", entityType: "user", entityId: id, summary: "User account deleted" });
  return NextResponse.json({ success: true }, { headers: { "Cache-Control": "private, no-store" } });
}

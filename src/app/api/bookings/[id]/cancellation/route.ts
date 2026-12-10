import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import Booking from "@/models/Booking";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid booking reference." }, { status: 400 });
  let body: { reason?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  if (!reason || reason.length > 500) return NextResponse.json({ error: "Provide a cancellation reason of up to 500 characters." }, { status: 400 });
  await dbConnect();
  const booking = await Booking.findOneAndUpdate(
    { _id: id, userId: session.user.id, status: { $in: ["pending", "confirmed"] }, checkIn: { $gt: new Date() }, "cancellationRequest.status": { $ne: "pending" } },
    { $set: { cancellationRequest: { status: "pending", reason, requestedAt: new Date() } } },
    { new: true, runValidators: true },
  ).select("_id status cancellationRequest");
  if (!booking) return NextResponse.json({ error: "This booking cannot be cancelled online, or a request is already awaiting review." }, { status: 409 });
  return NextResponse.json(booking, { status: 202 });
}

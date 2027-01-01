import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import Booking from "@/models/Booking";
import Room from "@/models/Room";
import User from "@/models/User";
import { sendTrackedEmail } from "@/lib/sendTrackedEmail";
import { cancellationDecisionEmail } from "@/lib/emailTemplates";
import AdminAuditLog from "@/models/AdminAuditLog";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "admin" ? session : null;
}
export async function GET() {
  if (!await requireAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  const bookings = await Booking.find({ "cancellationRequest.status": "pending" }).sort({ "cancellationRequest.requestedAt": 1 }).limit(100).lean();
  const roomIds = [...new Set(bookings.map((item) => item.roomId))], userIds = [...new Set(bookings.map((item) => item.userId))];
  const [rooms, users] = await Promise.all([
    Room.find({ _id: { $in: roomIds } }).select("name").lean(),
    User.find({ _id: { $in: userIds } }).select("name email").lean(),
  ]);
  const roomMap = new Map(rooms.map((item) => [item._id.toString(), item.name]));
  const userMap = new Map(users.map((item) => [item._id.toString(), { name: item.name, email: item.email }]));
  return NextResponse.json(bookings.map((item) => ({ ...item, roomName: roomMap.get(item.roomId) || "Deleted room", guest: userMap.get(item.userId) || null })), { headers: { "Cache-Control": "private, no-store" } });
}
export async function PATCH(request: Request) {
  const session = await requireAdmin();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: { id?: unknown; decision?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  if (typeof body.id !== "string" || !mongoose.isValidObjectId(body.id) || !["approve", "reject"].includes(String(body.decision))) {
    return NextResponse.json({ error: "Choose a valid request and decision." }, { status: 400 });
  }
  await dbConnect();
  const approved = body.decision === "approve";
  const set: Record<string, unknown> = {
    "cancellationRequest.status": approved ? "approved" : "rejected",
    "cancellationRequest.reviewedAt": new Date(),
    "cancellationRequest.reviewedBy": session.user.id,
  };
  if (approved) set.status = "cancelled";
  const booking = await Booking.findOneAndUpdate(
    { _id: body.id, "cancellationRequest.status": "pending", status: { $in: ["pending", "confirmed"] } },
    { $set: set }, { new: true, runValidators: true },
  );
  if (!booking) return NextResponse.json({ error: "Request was already reviewed or booking no longer eligible." }, { status: 409 });
  await AdminAuditLog.create({ actorId: session.user.id, action: approved ? "booking.cancellation_approved" : "booking.cancellation_rejected", entityType: "booking", entityId: body.id, summary: approved ? "Guest cancellation request approved" : "Guest cancellation request rejected" });
  try {
    const user = await User.findById(booking.userId).select("name email").lean();
    if (user?.email) {
      const decisionText = approved ? "Your cancellation request has been approved and the booking is now cancelled." : "Your cancellation request was not approved. Please contact the property if you need help.";
      await sendTrackedEmail({
        to: user.email, subject: approved ? "Booking cancellation approved" : "Booking cancellation update",
        text: ["Hello " + (user.name || "Guest") + ",", decisionText, "Booking: " + booking._id.toString(), "This demo does not process payment refunds automatically. Contact the property for any payment-related follow-up."].join("\\n"),
        html: cancellationDecisionEmail({ bookingId: booking._id.toString(), guestName: user.name || "Guest", approved }),
        template: "cancellation_decision", bookingId: booking._id.toString(), actorId: session.user.id,
      });
    }
  } catch (error) { console.error("Cancellation decision email failed:", error); }
  return NextResponse.json({ success: true, booking }, { headers: { "Cache-Control": "private, no-store" } });
}

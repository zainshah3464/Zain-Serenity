import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import Booking from "@/models/Booking";
import User from "@/models/User";
import PropertySettings from "@/models/PropertySettings";
import { getPropertyDateBounds } from "@/lib/propertyTime";
import nodemailer from "nodemailer";
import { rateLimit } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/requestIp";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await rateLimit("cancellation:" + session.user.id + ":" + getClientIp(request), 3, 60 * 60_000)).ok) return NextResponse.json({ error: "Too many cancellation requests. Please try again later." }, { status: 429 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid booking reference." }, { status: 400 });
  let body: { reason?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  if (!reason || reason.length > 500) return NextResponse.json({ error: "Provide a cancellation reason of up to 500 characters." }, { status: 400 });
  await dbConnect();
  const settings = await PropertySettings.findOne({ key: "default" }).select("timezone").lean();
  const propertyToday = getPropertyDateBounds(new Date(), settings?.timezone || "Indian/Mauritius").start;
  const booking = await Booking.findOneAndUpdate(
    { _id: id, userId: session.user.id, status: { $in: ["pending", "confirmed"] }, checkIn: { $gt: propertyToday }, "cancellationRequest.status": { $ne: "pending" } },
    { $set: { cancellationRequest: { status: "pending", reason, requestedAt: new Date() } } },
    { new: true, runValidators: true },
  ).select("_id status cancellationRequest");
  if (!booking) return NextResponse.json({ error: "This booking cannot be cancelled online, or a request is already awaiting review." }, { status: 409 });
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    try {
      const [user, settings] = await Promise.all([User.findById(session.user.id).select("name email").lean(), PropertySettings.findOne({ key: "default" }).select("contactEmail propertyName").lean()]);
      const recipient = settings?.contactEmail || process.env.EMAIL_USER;
      if (recipient) {
        const transporter = nodemailer.createTransport({ service: "gmail", auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS } });
        await transporter.sendMail({ from: process.env.EMAIL_USER, to: recipient, subject: "Cancellation request received · " + (settings?.propertyName || "Property"), text: ["A guest has requested a booking cancellation.", "Booking: " + id, "Guest: " + (user?.name || "Guest") + " (" + (user?.email || "unknown") + ")", "Reason: " + reason].join("\n") });
      }
    } catch (error) { console.error("Cancellation request notification failed:", error); }
  }
  return NextResponse.json(booking, { status: 202 });
}

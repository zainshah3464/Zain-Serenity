import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import Booking from "@/models/Booking";
import Room from "@/models/Room";
import PaymentLedger from "@/models/PaymentLedger";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Booking not found." }, { status: 404 });

  await dbConnect();
  const booking = await Booking.findOne({ _id: id, userId: session.user.id })
    .select("_id roomId checkIn checkOut guests children specialRequests totalPrice subtotal taxAmount taxRate currency addOns status cancellationRequest createdAt")
    .lean();
  if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });

  const [room, payment] = await Promise.all([
    Room.findById(booking.roomId).select("name").lean(),
    PaymentLedger.findOne({ bookingId: id }).select("amountDue amountPaid refundedAmount currency status transactions.type transactions.amount transactions.method transactions.reference transactions.recordedAt").lean(),
  ]);

  return NextResponse.json({
    booking: {
      _id: booking._id.toString(),
      roomId: booking.roomId,
      roomName: room?.name || "Archived room",
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      guests: booking.guests,
      children: booking.children,
      specialRequests: booking.specialRequests || "",
      totalPrice: booking.totalPrice,
      subtotal: booking.subtotal,
      taxAmount: booking.taxAmount,
      taxRate: booking.taxRate,
      currency: booking.currency || "USD",
      addOns: booking.addOns || [],
      status: booking.status,
      cancellationRequest: booking.cancellationRequest || null,
      createdAt: booking.createdAt,
    },
    payment: payment || {
      amountDue: booking.totalPrice,
      amountPaid: 0,
      refundedAmount: 0,
      currency: booking.currency || "USD",
      status: "unpaid",
      transactions: [],
    },
  }, { headers: { "Cache-Control": "private, no-store" } });
}

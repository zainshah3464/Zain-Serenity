import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import Booking from "@/models/Booking";
import Room from "@/models/Room";
import User from "@/models/User";
import PropertySettings from "@/models/PropertySettings";
import PaymentLedger from "@/models/PaymentLedger";
import { createInvoicePdf } from "@/lib/createInvoicePdf";
import { formatStayDate } from "@/lib/formatStayDate";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid booking reference." }, { status: 400 });
  await dbConnect();
  const booking = await Booking.findById(id).lean();
  if (!booking || (session.user.role !== "admin" && booking.userId !== session.user.id)) return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  const [room, guest, settings, ledger] = await Promise.all([
    Room.findById(booking.roomId).select("name").lean(),
    User.findById(booking.userId).select("name email").lean(),
    PropertySettings.findOne({ key: "default" }).select("propertyName address currency").lean(),
    PaymentLedger.findOne({ bookingId: id }).lean(),
  ]);
  const currency = booking.currency || settings?.currency || "USD";
  const pdf = createInvoicePdf({
    invoiceNumber: "ZS-" + String(booking._id).slice(-10).toUpperCase(),
    property: settings?.propertyName || "Zain's Serenity",
    address: settings?.address || "",
    guest: guest?.name || "Guest",
    email: guest?.email || "",
    room: room?.name || "Archived room",
    checkIn: formatStayDate(booking.checkIn),
    checkOut: formatStayDate(booking.checkOut),
    guests: Number(booking.guests || 1) + Number(booking.children || 0),
    status: booking.status,
    currency,
    subtotal: Number(booking.subtotal ?? booking.totalPrice),
    tax: Number(booking.taxAmount || 0),
    total: Number(booking.totalPrice || 0),
    paid: Number(ledger?.amountPaid || 0),
    refunded: Number(ledger?.refundedAmount || 0),
    createdAt: new Date(booking.createdAt).toISOString().slice(0, 10),
    specialRequests: booking.specialRequests || "",
  });
  return new Response(pdf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="invoice-' + String(booking._id).slice(-10) + '.pdf"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

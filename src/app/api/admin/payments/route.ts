import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/dbConnect";
import Booking from "@/models/Booking";
import PaymentLedger, { type IPaymentLedger, type PaymentMethod } from "@/models/PaymentLedger";
import Room from "@/models/Room";
import User from "@/models/User";
import AdminAuditLog from "@/models/AdminAuditLog";
import { ensureAdminAuditLog } from "@/lib/ensureAdminAuditLog";

const methods: PaymentMethod[] = ["cash", "bank_transfer", "card_terminal", "other"];
async function requireAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "admin" ? session : null;
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  const bookings = await Booking.find({ status: { $nin: ["cancelled", "expired"] } }).sort({ createdAt: -1 }).limit(300).lean();
  const ids = bookings.map((booking) => String(booking._id));
  const roomIds = [...new Set(bookings.map((booking) => booking.roomId))];
  const userIds = [...new Set(bookings.map((booking) => booking.userId))];
  const [ledgers, rooms, users] = await Promise.all([
    PaymentLedger.find({ bookingId: { $in: ids } }).lean(),
    Room.find({ _id: { $in: roomIds } }).select("name").lean(),
    User.find({ _id: { $in: userIds } }).select("name email").lean(),
  ]);
  const ledgerMap = new Map(ledgers.map((ledger) => [ledger.bookingId, ledger]));
  const roomMap = new Map(rooms.map((room) => [room._id.toString(), room.name]));
  const userMap = new Map(users.map((user) => [user._id.toString(), { name: user.name, email: user.email }]));
  return NextResponse.json(bookings.map((booking) => ({
    booking,
    roomName: roomMap.get(String(booking.roomId)) || "Archived room",
    guest: userMap.get(String(booking.userId)) || null,
    payment: ledgerMap.get(String(booking._id)) || { amountDue: booking.totalPrice, amountPaid: 0, refundedAmount: 0, currency: booking.currency || "USD", status: "unpaid", transactions: [] },
  })), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const bookingId = body.bookingId;
  const amount = Math.round(Number(body.amount) * 100) / 100;
  const type = body.type === "refund" ? "refund" : body.type === "payment" ? "payment" : null;
  const method = typeof body.method === "string" ? body.method as PaymentMethod : "other";
  const reference = typeof body.reference === "string" ? body.reference.trim().slice(0, 120) : "";
  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 500) : "";
  const idempotencyKey = request.headers.get("Idempotency-Key")?.trim() || "";

  if (typeof bookingId !== "string" || !mongoose.isValidObjectId(bookingId) || !type ||
      !Number.isFinite(amount) || amount <= 0 || amount > 1_000_000 || !methods.includes(method)) {
    return NextResponse.json({ error: "Provide a valid booking, transaction type, amount and method." }, { status: 400 });
  }
  if (amount <= 0 || !/^[A-Za-z0-9_-]{16,100}$/.test(idempotencyKey)) {
    return NextResponse.json({ error: "A valid Idempotency-Key header is required for each logical transaction." }, { status: 400 });
  }

  const fingerprint = createHash("sha256")
    .update(JSON.stringify({ bookingId, type, amount, method, reference, notes }))
    .digest("hex");

  await dbConnect();

  // Check global key ownership before creating a ledger or changing a balance.
  // The unique multikey index is the final concurrency boundary.
  const previousLedger = await PaymentLedger.findOne({
    "transactions.idempotencyKey": idempotencyKey,
  });
  if (previousLedger) {
    const previous = previousLedger.transactions.find((transaction) => transaction.idempotencyKey === idempotencyKey);
    if (previous?.requestFingerprint !== fingerprint) {
      return NextResponse.json({ error: "This idempotency key was already used for a different transaction." }, { status: 409 });
    }
    await ensureAdminAuditLog(`payment:${idempotencyKey}`, {
      actorId: previous.recordedBy,
      action: "payment.transaction_recorded",
      entityType: "payment_ledger",
      entityId: previousLedger._id.toString(),
      summary: previous.type === "payment" ? "Offline payment recorded" : "External refund recorded",
      metadata: { bookingId: previousLedger.bookingId, amount: previous.amount, currency: previousLedger.currency, method: previous.method, type: previous.type },
    });
    return NextResponse.json(previousLedger, { headers: { "Cache-Control": "private, no-store" } });
  }

  const booking = await Booking.findById(bookingId).select("_id userId roomId totalPrice currency status").lean();
  if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  if (["cancelled", "expired", "no_show"].includes(booking.status)) {
    return NextResponse.json({ error: "This reservation is not eligible for a new payment entry." }, { status: 409 });
  }

  let ledger = await PaymentLedger.findOne({ bookingId });
  if (!ledger) {
    try {
      ledger = await PaymentLedger.create({
        bookingId,
        guestId: booking.userId,
        roomId: booking.roomId,
        amountDue: booking.totalPrice,
        amountPaid: 0,
        refundedAmount: 0,
        currency: booking.currency || "USD",
        status: "unpaid",
        transactions: [],
      });
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;
      ledger = await PaymentLedger.findOne({ bookingId });
    }
  }
  if (!ledger) return NextResponse.json({ error: "Unable to initialize payment ledger." }, { status: 500 });

  const currentPaid = Number(ledger.amountPaid || 0);
  const currentRefunded = Number(ledger.refundedAmount || 0);
  const nextPaid = type === "payment" ? Math.round((currentPaid + amount) * 100) / 100 : currentPaid;
  const nextRefunded = type === "refund" ? Math.round((currentRefunded + amount) * 100) / 100 : currentRefunded;
  if (nextPaid > Number(ledger.amountDue) + 0.001) {
    return NextResponse.json({ error: "The payment would exceed the booking balance." }, { status: 409 });
  }
  if (nextRefunded > currentPaid - currentRefunded + 0.001) {
    return NextResponse.json({ error: "Refund amount exceeds the amount recorded as paid." }, { status: 409 });
  }

  const status = nextRefunded >= nextPaid && nextPaid > 0
    ? "refunded"
    : nextRefunded > 0
      ? "partially_refunded"
      : nextPaid <= 0
        ? "unpaid"
        : nextPaid < Number(ledger.amountDue)
          ? "partial"
          : "paid";

  const transaction = {
    type,
    amount,
    method,
    reference,
    notes,
    recordedBy: session.user.id,
    recordedAt: new Date(),
    idempotencyKey,
    requestFingerprint: fingerprint,
  };
  let updated: IPaymentLedger | null = null;
  try {
    updated = await PaymentLedger.findOneAndUpdate(
      {
        _id: ledger._id,
        amountPaid: currentPaid,
        refundedAmount: currentRefunded,
        transactions: { $not: { $elemMatch: { idempotencyKey } } },
      },
      {
        $set: { amountPaid: nextPaid, refundedAmount: nextRefunded, status },
        $push: { transactions: transaction },
      },
      { new: true, runValidators: true },
    );
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error;
  }

  // A concurrent request with this same key may have committed first. Return
  // that original ledger result, or report a payload conflict, before treating
  // any other compare-and-set loss as a balance conflict.
  if (!updated) {
    const replayLedger = await PaymentLedger.findOne({ "transactions.idempotencyKey": idempotencyKey });
    if (replayLedger) {
      const replay = replayLedger.transactions.find((item) => item.idempotencyKey === idempotencyKey);
      if (replay?.requestFingerprint !== fingerprint) {
        return NextResponse.json({ error: "This idempotency key was already used for a different transaction." }, { status: 409 });
      }
      await ensureAdminAuditLog(`payment:${idempotencyKey}`, {
        actorId: replay.recordedBy,
        action: "payment.transaction_recorded",
        entityType: "payment_ledger",
        entityId: replayLedger._id.toString(),
        summary: replay.type === "payment" ? "Offline payment recorded" : "External refund recorded",
        metadata: { bookingId: replayLedger.bookingId, amount: replay.amount, currency: replayLedger.currency, method: replay.method, type: replay.type },
      });
      return NextResponse.json(replayLedger, { headers: { "Cache-Control": "private, no-store" } });
    }
    return NextResponse.json({ error: "This payment ledger was updated by another administrator. Refresh and try again." }, { status: 409 });
  }

  await ensureAdminAuditLog(`payment:${idempotencyKey}`, {
    actorId: session.user.id,
    action: "payment.transaction_recorded",
    entityType: "payment_ledger",
    entityId: updated._id.toString(),
    summary: type === "payment" ? "Offline payment recorded" : "External refund recorded",
    metadata: { bookingId, amount, currency: ledger.currency, method, type },
  });
  return NextResponse.json(updated, { headers: { "Cache-Control": "private, no-store" } });
}

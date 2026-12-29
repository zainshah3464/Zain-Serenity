import mongoose, { Schema, Document, Model } from "mongoose";

export type PaymentMethod = "cash" | "bank_transfer" | "card_terminal" | "other";
export interface IPaymentTransaction {
  type: "payment" | "refund";
  amount: number;
  method: PaymentMethod;
  reference?: string;
  notes?: string;
  recordedBy: string;
  recordedAt: Date;
  idempotencyKey?: string;
  requestFingerprint?: string;
}
export interface IPaymentLedger extends Document {
  bookingId: string;
  guestId: string;
  roomId: string;
  amountDue: number;
  amountPaid: number;
  refundedAmount: number;
  currency: string;
  status: "unpaid" | "partial" | "paid" | "partially_refunded" | "refunded";
  transactions: IPaymentTransaction[];
  updatedAt: Date;
}
const TransactionSchema = new Schema<IPaymentTransaction>({
  type: { type: String, enum: ["payment", "refund"], required: true },
  amount: { type: Number, required: true, min: 0.01 },
  method: { type: String, enum: ["cash", "bank_transfer", "card_terminal", "other"], required: true },
  reference: { type: String, maxlength: 120, default: "" },
  notes: { type: String, maxlength: 500, default: "" },
  recordedBy: { type: String, required: true, maxlength: 64 },
  recordedAt: { type: Date, default: Date.now },
  idempotencyKey: { type: String, maxlength: 100 },
  requestFingerprint: { type: String, match: /^[a-f0-9]{64}$/ },
}, { _id: true });
const PaymentLedgerSchema = new Schema<IPaymentLedger>({
  bookingId: { type: String, required: true, unique: true, index: true },
  guestId: { type: String, required: true, index: true },
  roomId: { type: String, required: true, index: true },
  amountDue: { type: Number, required: true, min: 0 },
  amountPaid: { type: Number, min: 0, default: 0 },
  refundedAmount: { type: Number, min: 0, default: 0 },
  currency: { type: String, required: true, maxlength: 3, uppercase: true },
  status: { type: String, enum: ["unpaid", "partial", "paid", "partially_refunded", "refunded"], default: "unpaid", index: true },
  transactions: { type: [TransactionSchema], default: [] },
}, { timestamps: true });
PaymentLedgerSchema.index({ status: 1, updatedAt: -1 });
PaymentLedgerSchema.index(
  { "transactions.idempotencyKey": 1 },
  { unique: true, sparse: true, name: "unique_payment_idempotency_key" },
);
const PaymentLedger: Model<IPaymentLedger> = mongoose.models.PaymentLedger || mongoose.model<IPaymentLedger>("PaymentLedger", PaymentLedgerSchema);
export default PaymentLedger;

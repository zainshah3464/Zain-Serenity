import mongoose, { Schema, Document, Model } from "mongoose";

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "expired" | "checked_in" | "checked_out" | "no_show";

export interface IBooking extends Document {
  userId: string;
  roomId: string;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  children: number;
  totalPrice: number;
  subtotal?: number;
  taxAmount?: number;
  taxRate?: number;
  currency?: string;
  addOns?: { id: string; name: string; price: number; pricingType: string; quantity: number; total: number }[];
  specialRequests?: string;
  cancellationRequest?: { status: "pending" | "approved" | "rejected"; reason: string; requestedAt: Date; reviewedAt?: Date; reviewedBy?: string };
  status: BookingStatus;
  expiresAt?: Date;
  expiredAt?: Date;
  checkedInAt?: Date;
  checkedOutAt?: Date;
  checkoutRoomWasActive?: boolean;
  checkoutRecoveryPending?: boolean;
  noShowAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>({
  userId: { type: String, required: true, index: true },
  roomId: { type: String, required: true, index: true },
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  guests: { type: Number, required: true, min: 1 },
  children: { type: Number, default: 0, min: 0 },
  totalPrice: { type: Number, required: true, min: 0 },
  subtotal: { type: Number, min: 0 },
  taxAmount: { type: Number, min: 0 },
  taxRate: { type: Number, min: 0, max: 100, default: 10 },
  currency: { type: String, default: "USD", uppercase: true, maxlength: 3 },
  addOns: [{ _id: false, id: String, name: String, price: Number, pricingType: String, quantity: Number, total: Number }],
  specialRequests: { type: String, default: "" },
  cancellationRequest: { status: { type: String, enum: ["pending", "approved", "rejected"] }, reason: { type: String, maxlength: 500 }, requestedAt: Date, reviewedAt: Date, reviewedBy: String },
  status: { type: String, enum: ["pending", "confirmed", "cancelled", "expired", "checked_in", "checked_out", "no_show"], default: "pending", index: true },
  expiresAt: { type: Date },
  expiredAt: { type: Date },
  checkedInAt: { type: Date },
  checkedOutAt: { type: Date },
  checkoutRoomWasActive: { type: Boolean },
  checkoutRecoveryPending: { type: Boolean },
  noShowAt: { type: Date },
}, { timestamps: true });

BookingSchema.index({ roomId: 1, status: 1, checkIn: 1, checkOut: 1 });
BookingSchema.index({ userId: 1, createdAt: -1 });
BookingSchema.index({ status: 1, expiresAt: 1, createdAt: 1 });

const Booking: Model<IBooking> =
  mongoose.models.Booking || mongoose.model<IBooking>("Booking", BookingSchema);

export default Booking;

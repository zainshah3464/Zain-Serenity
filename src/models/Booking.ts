import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBooking extends Document {
  userId: string;
  roomId: string;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  children: number;          // 🆕 children count
  totalPrice: number;
  subtotal?: number;
  taxAmount?: number;
  taxRate?: number;
  currency?: string;
  addOns?: { id: string; name: string; price: number; pricingType: string; quantity: number; total: number }[];
  specialRequests?: string;  // 🆕 optional text
  cancellationRequest?: { status: "pending" | "approved" | "rejected"; reason: string; requestedAt: Date; reviewedAt?: Date; reviewedBy?: string };
  status: "pending" | "confirmed" | "cancelled";
  createdAt: Date;
}

const BookingSchema = new Schema<IBooking>({
  userId: { type: String, required: true },
  roomId: { type: String, required: true },
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  guests: { type: Number, required: true, min: 1 },
  children: { type: Number, default: 0, min: 0 },        // added
  totalPrice: { type: Number, required: true },
  subtotal: { type: Number, min: 0 },
  taxAmount: { type: Number, min: 0 },
  taxRate: { type: Number, min: 0, max: 100, default: 10 },
  currency: { type: String, default: "USD", uppercase: true, maxlength: 3 },
  addOns: [{ _id: false, id: String, name: String, price: Number, pricingType: String, quantity: Number, total: Number }],
  specialRequests: { type: String, default: "" },        // added
  cancellationRequest: { status: { type: String, enum: ["pending", "approved", "rejected"] }, reason: { type: String, maxlength: 500 }, requestedAt: Date, reviewedAt: Date, reviewedBy: String },
  status: { type: String, enum: ["pending", "confirmed", "cancelled"], default: "pending" },
}, { timestamps: true });

const Booking: Model<IBooking> =
  mongoose.models.Booking || mongoose.model<IBooking>("Booking", BookingSchema);

export default Booking;
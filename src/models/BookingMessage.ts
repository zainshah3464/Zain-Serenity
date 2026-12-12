import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBookingMessage extends Document {
  bookingId: string;
  roomId: string;
  guestId: string;
  senderId: string;
  senderRole: "admin" | "customer";
  message: string;
  readAt?: Date;
  createdAt: Date;
}
const BookingMessageSchema = new Schema<IBookingMessage>({
  bookingId: { type: String, required: true, index: true },
  roomId: { type: String, required: true, index: true },
  guestId: { type: String, required: true, index: true },
  senderId: { type: String, required: true },
  senderRole: { type: String, enum: ["admin", "customer"], required: true },
  message: { type: String, required: true, maxlength: 2000 },
  readAt: { type: Date },
}, { timestamps: { createdAt: true, updatedAt: false } });
BookingMessageSchema.index({ bookingId: 1, createdAt: 1 });
BookingMessageSchema.index({ guestId: 1, senderRole: 1, readAt: 1 });
const BookingMessage: Model<IBookingMessage> = mongoose.models.BookingMessage || mongoose.model<IBookingMessage>("BookingMessage", BookingMessageSchema);
export default BookingMessage;

import mongoose, { Schema, Document, Model } from "mongoose";

export interface IReview extends Document {
  userId: mongoose.Types.ObjectId;
  roomId: string;
  rating: number;
  comment: string;
  moderationStatus: "pending" | "approved" | "rejected";
  createdAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    roomId: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, maxlength: 2000 },
    moderationStatus: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  },
  { timestamps: true }
);

ReviewSchema.index({ userId: 1, roomId: 1 }, { unique: true });
ReviewSchema.index({ roomId: 1, moderationStatus: 1, createdAt: -1 });
ReviewSchema.index({ moderationStatus: 1, createdAt: -1 });

const Review: Model<IReview> =
  mongoose.models.Review || mongoose.model<IReview>("Review", ReviewSchema);

export default Review;

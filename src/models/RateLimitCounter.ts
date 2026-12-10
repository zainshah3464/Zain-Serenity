import mongoose, { Schema, Model, Document } from "mongoose";

interface IRateLimitCounter extends Document {
  key: string;
  windowStart: Date;
  count: number;
  expiresAt: Date;
}
const RateLimitCounterSchema = new Schema<IRateLimitCounter>({
  key: { type: String, required: true },
  windowStart: { type: Date, required: true },
  count: { type: Number, required: true, default: 0, min: 0 },
  expiresAt: { type: Date, required: true },
}, { versionKey: false });
RateLimitCounterSchema.index({ key: 1, windowStart: 1 }, { unique: true });
RateLimitCounterSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const RateLimitCounter: Model<IRateLimitCounter> = mongoose.models.RateLimitCounter || mongoose.model<IRateLimitCounter>("RateLimitCounter", RateLimitCounterSchema);
export default RateLimitCounter;

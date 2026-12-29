import mongoose, { Schema, Document, Model } from "mongoose";

export type HousekeepingStatus = "needs_cleaning" | "in_progress" | "inspected" | "maintenance";

export interface IHousekeepingTask extends Document {
  roomId: string;
  bookingCheckoutId?: string;
  status: HousekeepingStatus;
  notes: string;
  dueAt?: Date;
  assignedToName?: string;
  assignedToEmail?: string;
  roomWasActive?: boolean;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const HousekeepingTaskSchema = new Schema<IHousekeepingTask>({
  roomId: { type: String, required: true, index: true },
  bookingCheckoutId: { type: String, maxlength: 64 },
  status: {
    type: String,
    enum: ["needs_cleaning", "in_progress", "inspected", "maintenance"],
    default: "needs_cleaning",
    index: true,
  },
  notes: { type: String, default: "", maxlength: 500 },
  dueAt: { type: Date },
  assignedToName: { type: String, default: "", maxlength: 100 },
  assignedToEmail: { type: String, default: "", maxlength: 254 },
  roomWasActive: { type: Boolean, default: false },
  updatedBy: { type: String, required: true },
}, { timestamps: true });

HousekeepingTaskSchema.index({ status: 1, updatedAt: -1 });
HousekeepingTaskSchema.index(
  { bookingCheckoutId: 1 },
  { unique: true, sparse: true, name: "unique_checkout_turnover_per_booking" },
);

const HousekeepingTask: Model<IHousekeepingTask> =
  mongoose.models.HousekeepingTask ||
  mongoose.model<IHousekeepingTask>("HousekeepingTask", HousekeepingTaskSchema);

export default HousekeepingTask;

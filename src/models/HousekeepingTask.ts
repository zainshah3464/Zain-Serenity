import mongoose, { Schema, Document, Model } from "mongoose";

export type HousekeepingStatus = "needs_cleaning" | "in_progress" | "inspected" | "maintenance";

export interface IHousekeepingTask extends Document {
  roomId: string;
  status: HousekeepingStatus;
  notes: string;
  dueAt?: Date;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const HousekeepingTaskSchema = new Schema<IHousekeepingTask>({
  roomId: { type: String, required: true, index: true },
  status: {
    type: String,
    enum: ["needs_cleaning", "in_progress", "inspected", "maintenance"],
    default: "needs_cleaning",
    index: true,
  },
  notes: { type: String, default: "", maxlength: 500 },
  dueAt: { type: Date },
  updatedBy: { type: String, required: true },
}, { timestamps: true });

HousekeepingTaskSchema.index({ status: 1, updatedAt: -1 });

const HousekeepingTask: Model<IHousekeepingTask> =
  mongoose.models.HousekeepingTask ||
  mongoose.model<IHousekeepingTask>("HousekeepingTask", HousekeepingTaskSchema);

export default HousekeepingTask;

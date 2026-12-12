import mongoose, { Schema, Document, Model } from "mongoose";

export interface IEmailLog extends Document {
  recipients: string[];
  subject: string;
  template: string;
  status: "sending" | "sent" | "failed";
  provider: "smtp";
  messageId?: string;
  errorCode?: string;
  errorSummary?: string;
  bookingId?: string;
  actorId?: string;
  sentAt?: Date;
  createdAt: Date;
}

const EmailLogSchema = new Schema<IEmailLog>({
  recipients: { type: [String], required: true },
  subject: { type: String, required: true, maxlength: 240 },
  template: { type: String, required: true, maxlength: 100, default: "transactional" },
  status: { type: String, enum: ["sending", "sent", "failed"], required: true, default: "sending", index: true },
  provider: { type: String, enum: ["smtp"], default: "smtp" },
  messageId: { type: String, maxlength: 240 },
  errorCode: { type: String, maxlength: 80 },
  errorSummary: { type: String, maxlength: 240 },
  bookingId: { type: String, maxlength: 64, index: true },
  actorId: { type: String, maxlength: 64 },
  sentAt: { type: Date },
}, { timestamps: { createdAt: true, updatedAt: false } });
EmailLogSchema.index({ createdAt: -1 });

const EmailLog: Model<IEmailLog> = mongoose.models.EmailLog || mongoose.model<IEmailLog>("EmailLog", EmailLogSchema);
export default EmailLog;

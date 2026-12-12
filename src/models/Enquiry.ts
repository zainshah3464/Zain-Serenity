import mongoose, { Schema, Model, Document } from "mongoose";
export type EnquiryStatus = "new" | "contacted" | "qualified" | "closed";
export interface IEnquiry extends Document { name: string; email: string; subject: string; message: string; status: EnquiryStatus; internalNotes: string; source: string; }
const EnquirySchema = new Schema<IEnquiry>({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  subject: { type: String, default: "", trim: true, maxlength: 160 },
  message: { type: String, required: true, maxlength: 5000 },
  status: { type: String, enum: ["new", "contacted", "qualified", "closed"], default: "new", index: true },
  internalNotes: { type: String, default: "", maxlength: 5000 },
  source: { type: String, default: "website", maxlength: 40 },
}, { timestamps: true });
EnquirySchema.index({ status: 1, createdAt: -1 });
const Enquiry: Model<IEnquiry> = mongoose.models.Enquiry || mongoose.model<IEnquiry>("Enquiry", EnquirySchema);
export default Enquiry;

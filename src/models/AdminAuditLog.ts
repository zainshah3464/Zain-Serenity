import mongoose, { Schema, Model, Document } from "mongoose";
export interface IAdminAuditLog extends Document {
  actorId: string; action: string; entityType: string; entityId: string;
  summary: string; metadata?: Record<string, unknown>; createdAt: Date;
}
const AdminAuditLogSchema = new Schema<IAdminAuditLog>({
  actorId: { type: String, required: true, index: true },
  action: { type: String, required: true, maxlength: 100 },
  entityType: { type: String, required: true, maxlength: 80 },
  entityId: { type: String, required: true, maxlength: 100 },
  summary: { type: String, required: true, maxlength: 300 },
  metadata: { type: Schema.Types.Mixed, default: {} },
}, { timestamps: { createdAt: true, updatedAt: false } });
AdminAuditLogSchema.index({ createdAt: -1 });
AdminAuditLogSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });
const AdminAuditLog: Model<IAdminAuditLog> = mongoose.models.AdminAuditLog || mongoose.model<IAdminAuditLog>("AdminAuditLog", AdminAuditLogSchema);
export default AdminAuditLog;

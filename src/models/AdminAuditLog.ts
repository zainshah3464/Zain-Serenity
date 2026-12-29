import mongoose, { Schema, Model, Document } from "mongoose";
export interface IAdminAuditLog extends Document {
  actorId: string; action: string; entityType: string; entityId: string;
  summary: string; metadata?: Record<string, unknown>; dedupeKey?: string; createdAt: Date;
}
const AdminAuditLogSchema = new Schema<IAdminAuditLog>({
  actorId: { type: String, required: true, index: true },
  action: { type: String, required: true, maxlength: 100 },
  entityType: { type: String, required: true, maxlength: 80 },
  entityId: { type: String, required: true, maxlength: 100 },
  summary: { type: String, required: true, maxlength: 300 },
  metadata: { type: Schema.Types.Mixed, default: {} },
  dedupeKey: { type: String, maxlength: 180 },
}, { timestamps: { createdAt: true, updatedAt: false } });
AdminAuditLogSchema.index({ createdAt: -1 });
AdminAuditLogSchema.index(
  { dedupeKey: 1 },
  { unique: true, sparse: true, name: "unique_admin_audit_dedupe_key" },
);
AdminAuditLogSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });
const AdminAuditLog: Model<IAdminAuditLog> = mongoose.models.AdminAuditLog || mongoose.model<IAdminAuditLog>("AdminAuditLog", AdminAuditLogSchema);
export default AdminAuditLog;

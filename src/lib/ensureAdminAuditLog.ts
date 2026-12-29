import AdminAuditLog from "@/models/AdminAuditLog";

type AuditEntry = {
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  metadata?: Record<string, unknown>;
};

export async function ensureAdminAuditLog(dedupeKey: string, entry: AuditEntry) {
  try {
    await AdminAuditLog.updateOne(
      { dedupeKey },
      { $setOnInsert: { ...entry, dedupeKey } },
      { upsert: true, runValidators: true },
    );
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error;
  }
  const record = await AdminAuditLog.findOne({ dedupeKey }).lean();
  if (!record) throw new Error("Unable to persist the idempotent audit record.");
  return record;
}

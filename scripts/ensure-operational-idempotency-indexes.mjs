import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("Please define MONGODB_URI before installing operational idempotency indexes.");

await mongoose.connect(uri);
try {
  const db = mongoose.connection.db;
  if (!db) throw new Error("MongoDB connection did not expose a database.");

  await Promise.all([
    db.collection("housekeepingtasks").createIndex(
      { bookingCheckoutId: 1 },
      { unique: true, sparse: true, name: "unique_checkout_turnover_per_booking" },
    ),
    db.collection("adminauditlogs").createIndex(
      { dedupeKey: 1 },
      { unique: true, sparse: true, name: "unique_admin_audit_dedupe_key" },
    ),
    db.collection("paymentledgers").createIndex(
      { "transactions.idempotencyKey": 1 },
      { unique: true, sparse: true, name: "unique_payment_idempotency_key" },
    ),
  ]);
  process.stdout.write("Operational idempotency indexes are ready.\n");
} finally {
  await mongoose.disconnect();
}

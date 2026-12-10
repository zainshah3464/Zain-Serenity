import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const uri = process.env.MONGODB_URI;
const email = process.env.E2E_ADMIN_EMAIL;
const password = process.env.E2E_ADMIN_PASSWORD;
if (!uri || !email || !password) throw new Error("Missing isolated E2E database or admin credentials.");

await mongoose.connect(uri);
try {
  const db = mongoose.connection.db;
  if (!db) throw new Error("MongoDB connection did not expose a database.");
  const now = new Date();
  const adminId = new mongoose.Types.ObjectId("650000000000000000000001");
  const roomId = new mongoose.Types.ObjectId("650000000000000000000002");
  const bookingId = new mongoose.Types.ObjectId("650000000000000000000003");
  const passwordHash = await bcrypt.hash(password, 10);
  await db.collection("users").updateOne({ _id: adminId }, { $set: { name: "E2E Admin", email, passwordHash, role: "admin", isVerified: true, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("rooms").updateOne({ _id: roomId }, { $set: { name: "E2E Test Room", description: "Isolated browser-test room.", price: 120, image: "https://example.com/e2e-room.jpg", images: [], capacity: 3, amenities: ["WiFi"], status: "active", isFeatured: false, isNewRoom: true, view: "", rating: 0, roomType: "suite", bedType: "queen", size: "300 sq ft", discount: 0, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("bookings").updateOne({ _id: bookingId }, { $set: { userId: adminId.toString(), roomId: roomId.toString(), checkIn: new Date(Date.now() + 30 * 86_400_000), checkOut: new Date(Date.now() + 31 * 86_400_000), guests: 2, children: 0, totalPrice: 240, subtotal: 240, taxAmount: 0, taxRate: 0, currency: "USD", addOns: [], specialRequests: "", status: "confirmed", cancellationRequest: { status: "pending", reason: "E2E cancellation workflow verification", requestedAt: now }, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
} finally {
  await mongoose.disconnect();
}

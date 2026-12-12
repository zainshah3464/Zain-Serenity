import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const uri = process.env.MONGODB_URI;
const email = process.env.E2E_ADMIN_EMAIL;
const password = process.env.E2E_ADMIN_PASSWORD;
const secondAdminEmail = process.env.E2E_ADMIN_EMAIL_2;
const secondAdminPassword = process.env.E2E_ADMIN_PASSWORD_2;
if (!uri || !email || !password || !secondAdminEmail || !secondAdminPassword) throw new Error("Missing isolated E2E database or admin credentials.");

await mongoose.connect(uri);
try {
  const db = mongoose.connection.db;
  if (!db) throw new Error("MongoDB connection did not expose a database.");
  const now = new Date();
  const adminId = new mongoose.Types.ObjectId("650000000000000000000001");
  const roomId = new mongoose.Types.ObjectId("650000000000000000000002");
  const bookingId = new mongoose.Types.ObjectId("650000000000000000000003");
  const readinessRoomId = new mongoose.Types.ObjectId("650000000000000000000005");
  const readinessBookingId = new mongoose.Types.ObjectId("650000000000000000000006");
  const moderationReviewId = new mongoose.Types.ObjectId("650000000000000000000007");
  const futureGuardBookingId = new mongoose.Types.ObjectId("650000000000000000000008");
  const secondAdminId = new mongoose.Types.ObjectId("650000000000000000000012");
  const historyGuestId = new mongoose.Types.ObjectId("650000000000000000000009");
  const historyBookingId = new mongoose.Types.ObjectId("650000000000000000000010");
  const propertySettings = await db.collection("propertysettings").findOne({ key: "default" });
  const propertyTimezone = propertySettings?.timezone || "Indian/Mauritius";
  const dateParts = new Intl.DateTimeFormat("en-CA", { timeZone: propertyTimezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const datePart = (type) => dateParts.find((part) => part.type === type)?.value || "";
  const propertyDateKey = datePart("year") + "-" + datePart("month") + "-" + datePart("day");
  const readinessCheckOut = new Date(propertyDateKey + "T00:00:00.000Z");
  readinessCheckOut.setUTCDate(readinessCheckOut.getUTCDate() - 1);
  const readinessCheckIn = new Date(readinessCheckOut);
  readinessCheckIn.setUTCDate(readinessCheckIn.getUTCDate() - 1);
  const passwordHash = await bcrypt.hash(password, 10);
  const secondPasswordHash = await bcrypt.hash(secondAdminPassword, 10);
  await db.collection("users").updateOne({ _id: historyGuestId }, { $set: { name: "E2E Guest With History", email: "e2e-history-guest@example.test", role: "customer", isVerified: true, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("users").updateOne({ _id: secondAdminId }, { $set: { name: "E2E Admin Two", email: secondAdminEmail, passwordHash: secondPasswordHash, role: "admin", isVerified: true, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("users").updateOne({ _id: adminId }, { $set: { name: "E2E Admin", email, passwordHash, role: "admin", isVerified: true, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("rooms").updateOne({ _id: roomId }, { $set: { name: "E2E Test Room", description: "Isolated browser-test room.", price: 120, image: "https://example.com/e2e-room.jpg", images: [], capacity: 3, amenities: ["WiFi"], status: "active", isFeatured: false, isNewRoom: true, view: "", rating: 0, roomType: "suite", bedType: "queen", size: "300 sq ft", discount: 0, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("bookings").updateOne({ _id: bookingId }, { $set: { userId: adminId.toString(), roomId: roomId.toString(), checkIn: new Date(Date.now() + 30 * 86_400_000), checkOut: new Date(Date.now() + 31 * 86_400_000), guests: 2, children: 0, totalPrice: 240, subtotal: 240, taxAmount: 0, taxRate: 0, currency: "USD", addOns: [], specialRequests: "", status: "confirmed", cancellationRequest: { status: "pending", reason: "E2E cancellation workflow verification", requestedAt: now }, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("rooms").updateOne({ _id: readinessRoomId }, { $set: { name: "E2E Readiness Room", description: "Room for check-in readiness workflow tests.", price: 140, image: "https://example.com/e2e-readiness-room.jpg", images: [], capacity: 2, amenities: ["WiFi"], status: "active", isFeatured: false, isNewRoom: false, view: "", rating: 0, roomType: "standard", bedType: "queen", size: "250 sq ft", discount: 0, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("bookings").updateOne({ _id: readinessBookingId }, { $set: { userId: adminId.toString(), roomId: readinessRoomId.toString(), checkIn: readinessCheckIn, checkOut: readinessCheckOut, guests: 1, children: 0, totalPrice: 140, subtotal: 140, taxAmount: 0, taxRate: 0, currency: "USD", addOns: [], specialRequests: "", status: "confirmed", updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("bookings").updateOne({ _id: historyBookingId }, { $set: { userId: historyGuestId.toString(), roomId: roomId.toString(), checkIn: new Date(Date.now() + 40 * 86_400_000), checkOut: new Date(Date.now() + 41 * 86_400_000), guests: 1, children: 0, totalPrice: 120, subtotal: 120, taxAmount: 0, taxRate: 0, currency: "USD", addOns: [], specialRequests: "", status: "confirmed", updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("reviews").updateOne({ _id: moderationReviewId }, { $set: { userId: adminId, roomId: readinessRoomId.toString(), rating: 5, comment: "E2E moderation verification", moderationStatus: "pending", updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  const futureGuardCheckIn = new Date(now); futureGuardCheckIn.setUTCDate(futureGuardCheckIn.getUTCDate() + 30);
  const futureGuardCheckOut = new Date(futureGuardCheckIn); futureGuardCheckOut.setUTCDate(futureGuardCheckOut.getUTCDate() + 1);
  await db.collection("bookings").updateOne({ _id: futureGuardBookingId }, { $set: { userId: adminId.toString(), roomId: readinessRoomId.toString(), checkIn: futureGuardCheckIn, checkOut: futureGuardCheckOut, guests: 1, children: 0, totalPrice: 140, subtotal: 140, taxAmount: 0, taxRate: 0, currency: "USD", addOns: [], specialRequests: "", status: "confirmed", updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
} finally {
  await mongoose.disconnect();
}

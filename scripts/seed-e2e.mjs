import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const uri = process.env.MONGODB_URI;
const email = process.env.E2E_ADMIN_EMAIL;
const password = process.env.E2E_ADMIN_PASSWORD;
const secondAdminEmail = process.env.E2E_ADMIN_EMAIL_2;
const secondAdminPassword = process.env.E2E_ADMIN_PASSWORD_2;
const thirdAdminEmail = process.env.E2E_ADMIN_EMAIL_3;
const thirdAdminPassword = process.env.E2E_ADMIN_PASSWORD_3;
const fourthAdminEmail = process.env.E2E_ADMIN_EMAIL_4;
const fourthAdminPassword = process.env.E2E_ADMIN_PASSWORD_4;
const fifthAdminEmail = process.env.E2E_ADMIN_EMAIL_5;
const fifthAdminPassword = process.env.E2E_ADMIN_PASSWORD_5;
const guestEmail = process.env.E2E_GUEST_EMAIL;
const guestPassword = process.env.E2E_GUEST_PASSWORD;
if (!uri || !email || !password || !secondAdminEmail || !secondAdminPassword || !thirdAdminEmail || !thirdAdminPassword || !fourthAdminEmail || !fourthAdminPassword || !fifthAdminEmail || !fifthAdminPassword || !guestEmail || !guestPassword) throw new Error("Missing isolated E2E database or admin credentials.");

await mongoose.connect(uri);
try {
  const db = mongoose.connection.db;
  if (!db) throw new Error("MongoDB connection did not expose a database.");
  const now = new Date();
  const adminId = new mongoose.Types.ObjectId("650000000000000000000001");
  const roomId = new mongoose.Types.ObjectId("650000000000000000000002");
  const bookingId = new mongoose.Types.ObjectId("650000000000000000000003");
  const voucherBookingId = new mongoose.Types.ObjectId("650000000000000000000018");
  const readinessRoomId = new mongoose.Types.ObjectId("650000000000000000000005");
  const readinessBookingId = new mongoose.Types.ObjectId("650000000000000000000006");
  const moderationReviewId = new mongoose.Types.ObjectId("650000000000000000000007");
  const futureGuardBookingId = new mongoose.Types.ObjectId("650000000000000000000008");
  const secondAdminId = new mongoose.Types.ObjectId("650000000000000000000012");
  const thirdAdminId = new mongoose.Types.ObjectId("650000000000000000000013");
  const fourthAdminId = new mongoose.Types.ObjectId("650000000000000000000014");
  const fifthAdminId = new mongoose.Types.ObjectId("650000000000000000000019");
  const archiveRoomId = new mongoose.Types.ObjectId("650000000000000000000015");
  const archiveBookingId = new mongoose.Types.ObjectId("650000000000000000000016");
  const lockedRoomId = new mongoose.Types.ObjectId("650000000000000000000017");
  const historyGuestId = new mongoose.Types.ObjectId("650000000000000000000009");
  const guestId = new mongoose.Types.ObjectId("650000000000000000000011");
  const guestBookingId = new mongoose.Types.ObjectId("650000000000000000000004");
  const guestMessageId = new mongoose.Types.ObjectId("650000000000000000000032");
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
  const thirdPasswordHash = await bcrypt.hash(thirdAdminPassword, 10);
  const fourthPasswordHash = await bcrypt.hash(fourthAdminPassword, 10);
  const fifthPasswordHash = await bcrypt.hash(fifthAdminPassword, 10);
  const guestPasswordHash = await bcrypt.hash(guestPassword, 10);
  await db.collection("users").updateOne({ _id: historyGuestId }, { $set: { name: "E2E Guest With History", email: "e2e-history-guest@example.test", role: "customer", isVerified: true, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("users").updateOne({ _id: secondAdminId }, { $set: { name: "E2E Admin Two", email: secondAdminEmail, passwordHash: secondPasswordHash, role: "admin", isVerified: true, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("users").updateOne({ _id: thirdAdminId }, { $set: { name: "E2E Admin Three", email: thirdAdminEmail, passwordHash: thirdPasswordHash, role: "admin", isVerified: true, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("users").updateOne({ _id: fourthAdminId }, { $set: { name: "E2E Admin Four", email: fourthAdminEmail, passwordHash: fourthPasswordHash, role: "admin", isVerified: true, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("users").updateOne({ _id: guestId }, { $set: { name: "E2E Guest", email: guestEmail, passwordHash: guestPasswordHash, role: "customer", isVerified: true, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("users").updateOne({ _id: fifthAdminId }, { $set: { name: "E2E Admin Five", email: fifthAdminEmail, passwordHash: fifthPasswordHash, role: "admin", isVerified: true, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("users").updateOne({ _id: adminId }, { $set: { name: "E2E Admin", email, passwordHash, role: "admin", isVerified: true, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("rooms").updateOne({ _id: roomId }, { $set: { name: "E2E Test Room", description: "Isolated browser-test room.", price: 120, image: "/images/gallery/gallery-1.jpg", images: [], capacity: 3, amenities: ["WiFi"], status: "active", isFeatured: false, isNewRoom: true, view: "", rating: 0, roomType: "suite", bedType: "queen", size: "300 sq ft", discount: 0, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("rooms").updateOne({ _id: archiveRoomId }, { $set: { name: "E2E Archive Room", description: "Room used to verify safe archival with reservation history.", price: 160, image: "/images/gallery/gallery-2.jpg", images: [], capacity: 2, amenities: ["WiFi"], status: "active", isFeatured: false, isNewRoom: false, view: "", rating: 0, roomType: "standard", bedType: "queen", size: "260 sq ft", discount: 0, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("rooms").updateOne({ _id: lockedRoomId }, { $set: { name: "E2E Locked Room", description: "Room used to verify booking lock protections.", price: 170, image: "/images/gallery/gallery-3.jpg", images: [], capacity: 2, amenities: ["WiFi"], status: "active", isFeatured: false, isNewRoom: false, view: "", rating: 0, roomType: "standard", bedType: "queen", size: "270 sq ft", discount: 0, bookingLockToken: "e2e-active-lock", bookingLockUntil: new Date(Date.now() + 60 * 60_000), updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("bookings").updateOne({ _id: archiveBookingId }, { $set: { userId: adminId.toString(), roomId: archiveRoomId.toString(), checkIn: new Date(Date.now() + 60 * 86_400_000), checkOut: new Date(Date.now() + 61 * 86_400_000), guests: 1, children: 0, totalPrice: 160, subtotal: 160, taxAmount: 0, taxRate: 0, currency: "USD", addOns: [], specialRequests: "", status: "confirmed", updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("bookings").updateOne({ _id: guestBookingId }, { $set: { userId: guestId.toString(), roomId: roomId.toString(), checkIn: new Date(Date.now() + 35 * 86_400_000), checkOut: new Date(Date.now() + 37 * 86_400_000), guests: 2, children: 0, totalPrice: 240, subtotal: 218.18, taxAmount: 21.82, taxRate: 10, currency: "USD", addOns: [], specialRequests: "E2E guest booking journey", status: "confirmed", updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("bookingmessages").updateOne({ _id: guestMessageId }, { $set: { bookingId: guestBookingId.toString(), roomId: roomId.toString(), guestId: guestId.toString(), senderId: adminId.toString(), senderRole: "admin", message: "E2E unread message status verification", updatedAt: now }, $unset: { readAt: "" }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("bookings").updateOne({ _id: bookingId }, { $set: { userId: adminId.toString(), roomId: roomId.toString(), checkIn: new Date(Date.now() + 30 * 86_400_000), checkOut: new Date(Date.now() + 31 * 86_400_000), guests: 2, children: 0, totalPrice: 240, subtotal: 240, taxAmount: 0, taxRate: 0, currency: "USD", addOns: [], specialRequests: "", status: "confirmed", cancellationRequest: { status: "pending", reason: "E2E cancellation workflow verification", requestedAt: now }, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("rooms").updateOne({ _id: readinessRoomId }, { $set: { name: "E2E Readiness Room", description: "Room for check-in readiness workflow tests.", price: 140, image: "/images/gallery/gallery-4.jpg", images: [], capacity: 2, amenities: ["WiFi"], status: "active", isFeatured: false, isNewRoom: false, view: "", rating: 0, roomType: "standard", bedType: "queen", size: "250 sq ft", discount: 0, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("bookings").updateOne({ _id: readinessBookingId }, { $set: { userId: adminId.toString(), roomId: readinessRoomId.toString(), checkIn: readinessCheckIn, checkOut: readinessCheckOut, guests: 1, children: 0, totalPrice: 140, subtotal: 140, taxAmount: 0, taxRate: 0, currency: "USD", addOns: [], specialRequests: "", status: "confirmed", updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("bookings").updateOne({ _id: voucherBookingId }, { $set: { userId: fifthAdminId.toString(), roomId: roomId.toString(), checkIn: new Date(Date.now() + 45 * 86_400_000), checkOut: new Date(Date.now() + 46 * 86_400_000), guests: 2, children: 0, totalPrice: 120, subtotal: 120, taxAmount: 0, taxRate: 0, currency: "USD", addOns: [], specialRequests: "Dedicated printable voucher E2E fixture", status: "confirmed", updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("bookings").updateOne({ _id: historyBookingId }, { $set: { userId: historyGuestId.toString(), roomId: roomId.toString(), checkIn: new Date(Date.now() + 40 * 86_400_000), checkOut: new Date(Date.now() + 41 * 86_400_000), guests: 1, children: 0, totalPrice: 120, subtotal: 120, taxAmount: 0, taxRate: 0, currency: "USD", addOns: [], specialRequests: "", status: "confirmed", updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection("reviews").updateOne({ _id: moderationReviewId }, { $set: { userId: adminId, roomId: readinessRoomId.toString(), rating: 5, comment: "E2E moderation verification", moderationStatus: "pending", updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  const futureGuardCheckIn = new Date(now); futureGuardCheckIn.setUTCDate(futureGuardCheckIn.getUTCDate() + 30);
  const futureGuardCheckOut = new Date(futureGuardCheckIn); futureGuardCheckOut.setUTCDate(futureGuardCheckOut.getUTCDate() + 1);
  await db.collection("bookings").updateOne({ _id: futureGuardBookingId }, { $set: { userId: adminId.toString(), roomId: readinessRoomId.toString(), checkIn: futureGuardCheckIn, checkOut: futureGuardCheckOut, guests: 1, children: 0, totalPrice: 140, subtotal: 140, taxAmount: 0, taxRate: 0, currency: "USD", addOns: [], specialRequests: "", status: "confirmed", updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });

  const featuredRoomFixtures = [
    { id: "650000000000000000000029", name: "Lagoon View Suite", description: "An airy suite with generous room to unwind.", price: 180, image: "/images/gallery/gallery-1.jpg", capacity: 2, roomType: "suite", bedType: "king", size: "380 sq ft", view: "Lagoon view" },
    { id: "650000000000000000000030", name: "Garden Residence", description: "A calm residence framed by tropical greenery.", price: 165, image: "/images/gallery/gallery-2.jpg", capacity: 3, roomType: "deluxe", bedType: "queen", size: "340 sq ft", view: "Garden view" },
    { id: "650000000000000000000031", name: "Coastal Villa", description: "An expansive villa for a slower coastal escape.", price: 240, image: "/images/gallery/gallery-3.jpg", capacity: 4, roomType: "villa", bedType: "king", size: "520 sq ft", view: "Ocean view" },
  ];
  for (const fixture of featuredRoomFixtures) {
    const { id, ...room } = fixture;
    await db.collection("rooms").updateOne(
      { _id: new mongoose.Types.ObjectId(id) },
      { $set: { ...room, images: [], amenities: ["WiFi", "Air conditioning"], status: "active", isFeatured: true, isNewRoom: false, rating: 0, discount: 0, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true }
    );
  }

  const galleryFixtures = [
    { id: "650000000000000000000020", url: "/images/gallery/gallery-1.jpg", caption: "Ocean-facing suite / E2E visual fixture", category: "featured" },
    { id: "650000000000000000000021", url: "/images/gallery/gallery-2.jpg", caption: "Quiet interior / E2E visual fixture", category: "featured" },
    { id: "650000000000000000000022", url: "/images/gallery/gallery-3.jpg", caption: "Garden residence / E2E visual fixture", category: "featured" },
    { id: "650000000000000000000023", url: "/images/gallery/gallery-4.jpg", caption: "Coastal detail / E2E visual fixture", category: "featured" },
    { id: "650000000000000000000024", url: "/images/gallery/gallery-5.jpg", caption: "Room collection / E2E visual fixture", category: "rooms" },
    { id: "650000000000000000000025", url: "/images/gallery/gallery-6.jpg", caption: "Bathroom detail / E2E visual fixture", category: "bathroom" },
    { id: "650000000000000000000026", url: "/images/gallery/gallery-7.jpg", caption: "Property exterior / E2E visual fixture", category: "exterior" },
    { id: "650000000000000000000027", url: "/images/gallery/gallery-8.jpg", caption: "Guest amenities / E2E visual fixture", category: "amenities" },
    { id: "650000000000000000000028", url: "/images/gallery/gallery-9.jpg", caption: "Pool / E2E visual fixture", category: "pool" },
  ];
  for (const fixture of galleryFixtures) {
    const { id, ...image } = fixture;
    await db.collection("galleryimages").updateOne(
      { _id: new mongoose.Types.ObjectId(id) },
      { $set: { ...image, uploadedBy: adminId.toString(), updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true }
    );
  }

} finally {
  await mongoose.disconnect();
}

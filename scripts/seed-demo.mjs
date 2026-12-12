import mongoose from "mongoose";
import { randomBytes } from "node:crypto";
if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI before seeding demo content.");
await mongoose.connect(process.env.MONGODB_URI);
try {
  const rooms = mongoose.connection.collection("rooms");
  const settings = mongoose.connection.collection("propertysettings");
  const now = new Date();
  if (await rooms.countDocuments() === 0) {
    await rooms.insertMany([
      { name: "Ocean View Suite", description: "A bright coastal suite with a private balcony and uninterrupted ocean views.", price: 245, image: "/images/gallery/gallery-1.jpg", images: ["/images/gallery/gallery-1.jpg", "/images/gallery/gallery-2.jpg"], capacity: 2, amenities: ["WiFi", "Air Conditioning", "Ocean View", "King Bed"], status: "active", isFeatured: true, isNewRoom: true, rating: 4.9, roomType: "suite", bedType: "king", size: "48 sqm", discount: 10, createdAt: now, updatedAt: now },
      { name: "Garden Residence", description: "A calm garden-facing residence with generous living space for a relaxed stay.", price: 185, image: "/images/gallery/gallery-3.jpg", images: ["/images/gallery/gallery-3.jpg", "/images/gallery/gallery-4.jpg"], capacity: 3, amenities: ["WiFi", "Air Conditioning", "Garden View", "Queen Bed"], status: "active", isFeatured: true, isNewRoom: false, rating: 4.8, roomType: "residence", bedType: "queen", size: "42 sqm", discount: 0, createdAt: now, updatedAt: now },
      { name: "Coastal Family Room", description: "A comfortable family room designed for easy shared moments close to the shore.", price: 295, image: "/images/gallery/gallery-5.jpg", images: ["/images/gallery/gallery-5.jpg", "/images/gallery/gallery-6.jpg"], capacity: 4, amenities: ["WiFi", "Air Conditioning", "Balcony", "Two Queen Beds"], status: "active", isFeatured: false, isNewRoom: true, rating: 4.7, roomType: "family", bedType: "two queen", size: "56 sqm", discount: 5, createdAt: now, updatedAt: now }
    ]);
    process.stdout.write("Inserted three fictional sample rooms.\n");
  } else process.stdout.write("Rooms already exist; left existing property data untouched.\n");
  if (!(await settings.findOne({ key: "default" }))) {
    await settings.insertOne({ key: "default", propertyName: "Zain’s Serenity", tagline: "Where the ocean meets timeless elegance.", description: "A fictional coastal property used for demonstration.", heroTitle: "Aerial Awakening", heroDescription: "A sample coastal escape.", address: "Coastal Road, Crystal Cove, Grand Gaube, Mauritius", contactPhone: "+230 5 204 9191", contactEmail: "reservations@example.test", taxRate: 10, currency: "USD", timezone: "Indian/Mauritius", checkInTime: "15:00", checkOutTime: "11:00", arrivalInstructions: "", cancellationPolicy: "Sample policy. Replace before production.", addOns: [], createdAt: now, updatedAt: now });
    process.stdout.write("Inserted sample property settings.\n");
  }

  const room = await rooms.findOne({ status: "active" });
  if (room) {
    const bookings = mongoose.connection.collection("bookings");
    const users = mongoose.connection.collection("users");
    if (await bookings.countDocuments() === 0) {
      const bcrypt = (await import("bcryptjs")).default;
      const demoEmail = "demo.guest@example.test";
      let guest = await users.findOne({ email: demoEmail });
      if (!guest) {
        const passwordHash = await bcrypt.hash(randomBytes(32).toString("hex"), 12);
        const result = await users.insertOne({ name: "Sample Guest", email: demoEmail, passwordHash, role: "customer", isVerified: true, sessionVersion: 0, createdAt: now, updatedAt: now });
        guest = { _id: result.insertedId, email: demoEmail };
      }
      const checkIn = new Date(now); checkIn.setUTCHours(0, 0, 0, 0); checkIn.setUTCDate(checkIn.getUTCDate() + 3);
      const checkOut = new Date(checkIn); checkOut.setUTCDate(checkOut.getUTCDate() + 2);
      const nightlyRate = Number(room.price) * (1 - Math.min(100, Math.max(0, Number(room.discount || 0))) / 100);
      const settingsDoc = await settings.findOne({ key: "default" });
      const taxRate = Number(settingsDoc?.taxRate ?? 10);
      const subtotal = Math.round(nightlyRate * 2 * 100) / 100;
      const taxAmount = Math.round(subtotal * taxRate) / 100;
      await bookings.insertOne({ userId: guest._id.toString(), roomId: room._id.toString(), checkIn, checkOut, guests: 2, children: 0, totalPrice: Math.round((subtotal + taxAmount) * 100) / 100, subtotal, taxAmount, taxRate, currency: String(settingsDoc?.currency || "USD").toUpperCase(), specialRequests: "Fictional seeded reservation for the portfolio demo.", status: "confirmed", cancellationRequest: { status: "pending", reason: "Sample cancellation request for the walkthrough.", requestedAt: now }, createdAt: now, updatedAt: now });
      process.stdout.write("Inserted a fictional confirmed booking with a sample cancellation request.\n");
    }
    const tasks = mongoose.connection.collection("housekeepingtasks");
    if (await tasks.countDocuments() === 0) {
      await tasks.insertOne({ roomId: room._id.toString(), status: "needs_cleaning", notes: "Sample turnover task seeded for the admin walkthrough.", dueAt: new Date(now.getTime() + 2 * 60 * 60 * 1000), assignedToName: "Demo Housekeeping Team", assignedToEmail: "housekeeping@example.test", roomWasActive: false, updatedBy: "demo-seed", createdAt: now, updatedAt: now });
      process.stdout.write("Inserted a fictional housekeeping task.\n");
    }
    const enquiries = mongoose.connection.collection("enquiries");
    if (await enquiries.countDocuments() === 0) {
      await enquiries.insertOne({ name: "Alex Morgan", email: "alex.morgan@example.test", subject: "Sample stay enquiry", message: "Hello, I would like to know more about the available room options for a future stay.", status: "new", internalNotes: "", source: "demo-seed", createdAt: now, updatedAt: now });
      process.stdout.write("Inserted a fictional contact enquiry.\n");
    }
  }
} finally { await mongoose.disconnect(); }

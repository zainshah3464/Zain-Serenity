import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const email = String(process.env.BOOTSTRAP_ADMIN_EMAIL || "").trim().toLowerCase();
const password = String(process.env.BOOTSTRAP_ADMIN_PASSWORD || "");
const name = String(process.env.BOOTSTRAP_ADMIN_NAME || "Property Administrator").trim();
if (!process.env.MONGODB_URI || !email || !password) {
  throw new Error("Set MONGODB_URI, BOOTSTRAP_ADMIN_EMAIL, BOOTSTRAP_ADMIN_PASSWORD and optionally BOOTSTRAP_ADMIN_NAME.");
}
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12 || password.length > 128 ||
    !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
  throw new Error("Use a valid email and a 12–128 character password containing uppercase, lowercase and a number.");
}
await mongoose.connect(process.env.MONGODB_URI);
try {
  const users = mongoose.connection.collection("users");
  const existingAdmin = await users.findOne({ role: "admin" });
  if (existingAdmin) throw new Error("An administrator already exists. Bootstrap is disabled to prevent privilege escalation.");
  const existingUser = await users.findOne({ email });
  if (existingUser) throw new Error("This email already belongs to an account. Promote it using the authenticated admin interface.");
  const passwordHash = await bcrypt.hash(password, 12);
  await users.insertOne({ name, email, passwordHash, role: "admin", isVerified: true, createdAt: new Date(), updatedAt: new Date() });
  process.stdout.write("Initial administrator created. Remove bootstrap credentials from your environment now.\n");
} finally {
  await mongoose.disconnect();
}

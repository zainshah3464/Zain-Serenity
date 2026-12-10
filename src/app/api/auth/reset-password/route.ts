import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { hashAuthToken } from "@/lib/authTokens";
import { rateLimit } from "@/lib/rateLimiter";

export async function POST(req: Request) {
  const ip = req.headers.get("x-real-ip")?.trim() || req.headers.get("cf-connecting-ip")?.trim() || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!(await rateLimit(`reset:${ip}`, 5, 60_000)).ok) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  let body: { email?: unknown; token?: unknown; newPassword?: unknown };
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const token = typeof body.token === "string" ? body.token : "";
  const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
  if (!email || !/^[a-f0-9]{64}$/i.test(token) || !newPassword) return NextResponse.json({ error: "Invalid or expired token." }, { status: 400 });
  if (newPassword.length < 10 || newPassword.length > 128 || !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
    return NextResponse.json({ error: "Password must be 10–128 characters and include uppercase, lowercase, and a number." }, { status: 400 });
  }
  await dbConnect();
  const passwordHash = await bcrypt.hash(newPassword, 12);
  const user = await User.findOneAndUpdate(
    { email, $or: [{ resetToken: hashAuthToken(token) }, { resetToken: token }], resetTokenExpiry: { $gt: Date.now() } },
    { $set: { passwordHash }, $unset: { resetToken: 1, resetTokenExpiry: 1 } },
    { new: true }
  ).select("_id");
  if (!user) return NextResponse.json({ error: "Invalid or expired token." }, { status: 400 });
  return NextResponse.json({ success: true, message: "Password reset successful. Please login." });
}

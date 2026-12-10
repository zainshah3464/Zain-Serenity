import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { rateLimit } from "@/lib/rateLimiter";
import { hashAuthToken } from "@/lib/authTokens";
import { getEmailWrapper, styledButton } from "@/lib/emailTemplates";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!(await rateLimit(`forgot:${ip}`, 3, 60_000)).ok) {
    return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  }
  let body: { email?: unknown };
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  const genericResponse = { success: true, message: "If an account exists for this email, a reset link has been sent." };
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return NextResponse.json(genericResponse);

  await dbConnect();
  const user = await User.findOne({ email }).select("_id email");
  if (!user) return NextResponse.json(genericResponse);

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashAuthToken(rawToken);
  await User.updateOne({ _id: user._id }, { $set: { resetToken: tokenHash, resetTokenExpiry: Date.now() + 3_600_000 } });
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXTAUTH_URL;
  if (!baseUrl) {
    await User.updateOne({ _id: user._id, resetToken: tokenHash }, { $unset: { resetToken: 1, resetTokenExpiry: 1 } });
    return NextResponse.json(genericResponse);
  }
  const resetUrl = new URL("/reset-password", baseUrl);
  resetUrl.searchParams.set("token", rawToken);
  resetUrl.searchParams.set("email", email);
  try {
    const transporter = nodemailer.createTransport({ service: "gmail", auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS } });
    await transporter.sendMail({
      from: `"Account Support" <${process.env.EMAIL_USER}>`, to: email, subject: "Password Reset Request",
      html: getEmailWrapper("Reset Your Password", `<p>We received a request to reset your account password. This link expires in one hour and can only be used once.</p>${styledButton(resetUrl.toString(), "Reset Password")}<p>If you did not request this, you can ignore this message.</p>`),
    });
  } catch (error) {
    await User.updateOne({ _id: user._id, resetToken: tokenHash }, { $unset: { resetToken: 1, resetTokenExpiry: 1 } });
    console.error("Password reset email failed:", error);
  }
  return NextResponse.json(genericResponse);
}

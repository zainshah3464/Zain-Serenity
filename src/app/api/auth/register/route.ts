import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { rateLimit } from "@/lib/rateLimiter";
import { hashAuthToken } from "@/lib/authTokens";
import { getEmailWrapper, styledButton, styledDivider } from "@/lib/emailTemplates";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] || character);
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-real-ip")?.trim() || req.headers.get("cf-connecting-ip")?.trim() || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!(await rateLimit(`register:${ip}`, 5, 60_000)).ok) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  let body: { name?: unknown; email?: unknown; password?: unknown };
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!name || name.length > 80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Enter a valid name and email address." }, { status: 400 });
  }
  if (password.length < 10 || password.length > 128 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
    return NextResponse.json({ error: "Password must be 10–128 characters and include uppercase, lowercase, and a number." }, { status: 400 });
  }
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXTAUTH_URL;
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !baseUrl) return NextResponse.json({ error: "Account email delivery is not configured." }, { status: 503 });

  await dbConnect();
  const passwordHash = await bcrypt.hash(password, 12);
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashAuthToken(rawToken);
  try {
    await User.create({ name, email, passwordHash, role: "customer", verificationToken: tokenHash, verificationTokenExpiry: Date.now() + 3_600_000, isVerified: false });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return NextResponse.json({ error: "Email already exists." }, { status: 409 });
    console.error("Registration failed:", error);
    return NextResponse.json({ error: "Unable to register right now." }, { status: 500 });
  }

  const verifyUrl = new URL("/api/auth/verify", baseUrl);
  verifyUrl.searchParams.set("token", rawToken);
  verifyUrl.searchParams.set("email", email);
  try {
    const transporter = nodemailer.createTransport({ service: "gmail", auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS } });
    await transporter.sendMail({
      from: `"Account Support" <${process.env.EMAIL_USER}>`, to: email, subject: "Verify your email address",
      html: getEmailWrapper("Welcome", `<p>Hi ${escapeHtml(name)},</p><p>Thanks for creating an account. Verify your email address to activate it.</p><p>This link expires in one hour.</p>${styledButton(verifyUrl.toString(), "Verify Email")}${styledDivider()}`),
    });
  } catch (error) {
    await User.deleteOne({ email, verificationToken: tokenHash });
    console.error("Verification email failed:", error);
    return NextResponse.json({ error: "Unable to send verification email. Please try again later." }, { status: 502 });
  }
  return NextResponse.json({ success: true, message: "Registration successful. Check your email." }, { status: 201 });
}

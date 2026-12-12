import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import NewsletterSubscriber from "@/models/NewsletterSubscriber";
import { rateLimit } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/requestIp";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (!(await rateLimit(`newsletter:${ip}`, 5, 60_000)).ok) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  let body: { email?: unknown; consent?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  if (body.consent !== true) return NextResponse.json({ error: "Please confirm that you agree to receive property updates." }, { status: 400 });
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  await dbConnect();
  try {
    await NewsletterSubscriber.updateOne({ email }, { $set: { status: "subscribed", source: "website", subscribedAt: new Date(), consentAt: new Date() }, $setOnInsert: { email } }, { upsert: true, runValidators: true });
  } catch (error) {
    if (!(error && typeof error === "object" && "code" in error && error.code === 11000)) throw error;
    await NewsletterSubscriber.updateOne({ email }, { $set: { status: "subscribed", source: "website", subscribedAt: new Date(), consentAt: new Date() } }, { runValidators: true });
  }
  return NextResponse.json({ success: true, message: "You are subscribed to property updates." });
}

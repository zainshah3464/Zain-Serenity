import { NextResponse } from "next/server";
import { sendTrackedEmail } from "@/lib/sendTrackedEmail";
import { getEmailWrapper, styledButton, styledDivider } from "@/lib/emailTemplates";
import { rateLimit } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/requestIp";
import dbConnect from "@/lib/dbConnect";
import Enquiry from "@/models/Enquiry";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] || character);
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (!(await rateLimit(`contact:${ip}`, 5, 60_000)).ok) {
    return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 }); }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!name || !email || !message) return NextResponse.json({ error: "All fields are required." }, { status: 400 });
  if (name.length > 100 || message.length > 5000 || email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please provide valid contact details and a message under 5,000 characters." }, { status: 400 });
  }
  await dbConnect();
  const enquiry = await Enquiry.create({ name, email, message, subject: typeof body.subject === "string" ? body.subject.trim().slice(0, 160) : "", source: "contact-form" });
  const delivery = await sendTrackedEmail({
    to: process.env.EMAIL_USER || "unconfigured@example.invalid",
    subject: `New enquiry from ${name.replace(/[\\r\\n]/g, " ")}`,
    text: ["Name: " + name, "Email: " + email, "Message:", message].join("\\n"),
    replyTo: email,
    template: "contact_enquiry",
  });
  return NextResponse.json({
    success: "Your enquiry was saved. The property team will follow up shortly.",
    enquiryId: enquiry._id.toString(),
    notificationSent: delivery.ok,
  }, { status: 202 });
}

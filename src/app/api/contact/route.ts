import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { getEmailWrapper, styledButton, styledDivider } from "@/lib/emailTemplates";
import { rateLimit } from "@/lib/rateLimiter";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] || character);
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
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
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return NextResponse.json({ error: "Contact email is not configured." }, { status: 503 });
  }

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail", auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
    await transporter.sendMail({
      from: `"Property Website" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      replyTo: email,
      subject: `New enquiry from ${name.replace(/[\r\n]/g, " ")}`,
      html: getEmailWrapper("New Contact Form Submission", `
        <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">
          <tr><td style="padding:10px 0;font-weight:600">Name</td><td>${safeName}</td></tr>
          <tr><td style="padding:10px 0;font-weight:600">Email</td><td><a href="mailto:${safeEmail}">${safeEmail}</a></td></tr>
          <tr><td style="padding:10px 0;font-weight:600;vertical-align:top">Message</td><td style="padding:10px 0">${safeMessage}</td></tr>
        </table>
        ${styledDivider()}
        ${styledButton(`mailto:${encodeURIComponent(email)}`, "Reply to enquiry")}
      `),
    });
    return NextResponse.json({ success: "Message sent successfully!" });
  } catch (error) {
    console.error("Contact form delivery failed:", error);
    return NextResponse.json({ error: "Failed to send message. Please try again later." }, { status: 500 });
  }
}

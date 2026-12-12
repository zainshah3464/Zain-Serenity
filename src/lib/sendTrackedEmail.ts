import nodemailer from "nodemailer";
import dbConnect from "@/lib/dbConnect";
import EmailLog from "@/models/EmailLog";

export interface TrackedEmailInput {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string;
  template?: string;
  bookingId?: string;
  actorId?: string;
}

export interface TrackedEmailResult {
  ok: boolean;
  messageId?: string;
  logId?: string;
  error?: string;
}

/** Sends an SMTP message and records the attempt without storing its message body. */
export async function sendTrackedEmail(input: TrackedEmailInput): Promise<TrackedEmailResult> {
  const recipients = (Array.isArray(input.to) ? input.to : [input.to])
    .map((value) => String(value).trim().toLowerCase())
    .filter((value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
    .slice(0, 10);
  let logId: string | undefined;

  try {
    await dbConnect();
    const log = await EmailLog.create({
      recipients,
      subject: input.subject.replace(/[\r\n]/g, " ").slice(0, 240) || "(no subject)",
      template: input.template || "transactional",
      status: "sending",
      bookingId: input.bookingId,
      actorId: input.actorId,
    });
    logId = log._id.toString();
  } catch (error) {
    console.error("Unable to create email audit record; SMTP send skipped:", error);
    return { ok: false, error: "Email was not sent because its audit record could not be created." };
  }

  const finish = async (status: "sent" | "failed", fields: Record<string, unknown> = {}) => {
    if (!logId) return;
    try { await EmailLog.updateOne({ _id: logId }, { $set: { status, ...fields } }); }
    catch (error) { console.error("Unable to update email audit record:", error); }
  };

  if (!recipients.length) {
    await finish("failed", { errorCode: "INVALID_RECIPIENT", errorSummary: "No valid recipient address was supplied." });
    return { ok: false, logId, error: "No valid recipient address was supplied." };
  }
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    await finish("failed", { errorCode: "SMTP_NOT_CONFIGURED", errorSummary: "SMTP credentials are not configured." });
    return { ok: false, logId, error: "Email delivery is not configured." };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
    const result = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: recipients.join(", "),
      subject: input.subject.replace(/[\r\n]/g, " ").slice(0, 240),
      html: input.html,
      text: input.text,
      replyTo: input.replyTo,
    });
    await finish("sent", { messageId: String(result.messageId || "").slice(0, 240), sentAt: new Date(), errorCode: null, errorSummary: null });
    return { ok: true, messageId: result.messageId, logId };
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? String((error as { code?: unknown }).code || "SMTP_ERROR") : "SMTP_ERROR";
    await finish("failed", { errorCode: code.slice(0, 80), errorSummary: "SMTP delivery failed. Review server configuration and retry." });
    console.error("Tracked email delivery failed:", code);
    return { ok: false, logId, error: "Email delivery failed." };
  }
}

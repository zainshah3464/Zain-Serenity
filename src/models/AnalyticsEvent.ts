import mongoose, { Schema, Document, Model } from "mongoose";

export const ANALYTICS_EVENT_NAMES = [
  "session_start", "page_view", "page_exit", "room_view", "booking_started",
  "booking_created", "booking_cancel_requested", "contact_submitted",
  "newsletter_subscribed", "login", "registration_completed", "site_search",
  "pwa_installed", "custom",
] as const;
export type AnalyticsEventName = typeof ANALYTICS_EVENT_NAMES[number];

export interface IAnalyticsEvent extends Document {
  visitorId: string;
  sessionId: string;
  eventName: AnalyticsEventName;
  path: string;
  title?: string;
  referrerOrigin?: string;
  device: "desktop" | "mobile" | "tablet" | "unknown";
  browser?: string;
  operatingSystem?: string;
  durationMs?: number;
  properties?: Record<string, string | number | boolean>;
  ipHash?: string;
  createdAt: Date;
  expiresAt: Date;
}

const AnalyticsEventSchema = new Schema<IAnalyticsEvent>({
  visitorId: { type: String, required: true, maxlength: 64 },
  sessionId: { type: String, required: true, maxlength: 64 },
  eventName: { type: String, enum: ANALYTICS_EVENT_NAMES, required: true, index: true },
  path: { type: String, required: true, maxlength: 240 },
  title: { type: String, maxlength: 160 },
  referrerOrigin: { type: String, maxlength: 200, default: "" },
  device: { type: String, enum: ["desktop", "mobile", "tablet", "unknown"], default: "unknown" },
  browser: { type: String, maxlength: 60, default: "unknown" },
  operatingSystem: { type: String, maxlength: 60, default: "unknown" },
  durationMs: { type: Number, min: 0, max: 3_600_000 },
  properties: { type: Schema.Types.Mixed, default: {} },
  ipHash: { type: String, maxlength: 64, select: false },
  createdAt: { type: Date, default: Date.now, index: true },
  expiresAt: { type: Date, required: true },
}, { versionKey: false });
AnalyticsEventSchema.index({ sessionId: 1, createdAt: 1 });
AnalyticsEventSchema.index({ visitorId: 1, createdAt: -1 });
AnalyticsEventSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const AnalyticsEvent: Model<IAnalyticsEvent> =
  mongoose.models.AnalyticsEvent || mongoose.model<IAnalyticsEvent>("AnalyticsEvent", AnalyticsEventSchema);
export default AnalyticsEvent;

import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import dbConnect from "@/lib/dbConnect";
import AnalyticsEvent, { ANALYTICS_EVENT_NAMES, type AnalyticsEventName } from "@/models/AnalyticsEvent";
import { isAnalyticsId, normalizeAnalyticsPath, sanitizeAnalyticsProperties } from "@/lib/analyticsProperties";
import { rateLimit } from "@/lib/rateLimiter";
import { getClientIp } from "@/lib/requestIp";

function identifyDevice(userAgent: string) {
  const ua = userAgent.toLowerCase();
  const device = /ipad|tablet/.test(ua) ? "tablet" : /mobile|android|iphone/.test(ua) ? "mobile" : userAgent ? "desktop" : "unknown";
  const browser = /edg\//.test(ua) ? "Edge" : /chrome\//.test(ua) ? "Chrome" : /firefox\//.test(ua) ? "Firefox" : /safari\//.test(ua) ? "Safari" : "unknown";
  const operatingSystem = /windows/.test(ua) ? "Windows" : /mac os|macintosh/.test(ua) ? "macOS" : /android/.test(ua) ? "Android" : /iphone|ipad|ios/.test(ua) ? "iOS" : /linux/.test(ua) ? "Linux" : "unknown";
  return { device, browser, operatingSystem } as const;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (!(await rateLimit("analytics:" + ip, 180, 60_000)).ok) return NextResponse.json({ error: "Analytics event limit reached." }, { status: 429 });
  const analyticsConsent = request.headers.get("cookie")?.split(";").some((item) => item.trim() === "analytics_consent=accepted");
  if (!analyticsConsent) return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid event payload." }, { status: 400 }); }

  const path = normalizeAnalyticsPath(body.path);
  const eventName = body.eventName;
  if (!path || !isAnalyticsId(body.visitorId) || !isAnalyticsId(body.sessionId) ||
      typeof eventName !== "string" || !(ANALYTICS_EVENT_NAMES as readonly string[]).includes(eventName)) {
    return NextResponse.json({ error: "Invalid analytics event." }, { status: 400 });
  }

  const userAgent = request.headers.get("user-agent") || "";
  const deviceInfo = identifyDevice(userAgent);
  let referrerOrigin = "";
  if (typeof body.referrer === "string") {
    try {
      const parsed = new URL(body.referrer);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") referrerOrigin = parsed.origin.slice(0, 200);
    } catch { /* Ignore malformed referrers. */ }
  }
  const durationMs = typeof body.durationMs === "number" && Number.isFinite(body.durationMs) ? Math.max(0, Math.min(3_600_000, body.durationMs)) : undefined;
  const secret = process.env.NEXTAUTH_SECRET;
  const ipHash = secret ? createHash("sha256").update(secret + ":" + ip).digest("hex") : undefined;

  await dbConnect();
  await AnalyticsEvent.create({
    visitorId: body.visitorId,
    sessionId: body.sessionId,
    eventName: eventName as AnalyticsEventName,
    path,
    title: typeof body.title === "string" ? body.title.slice(0, 160) : "",
    referrerOrigin,
    ...deviceInfo,
    durationMs,
    properties: sanitizeAnalyticsProperties(body.properties),
    ipHash,
    expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60_000),
  });
  return NextResponse.json({ accepted: true }, { status: 202, headers: { "Cache-Control": "no-store" } });
}

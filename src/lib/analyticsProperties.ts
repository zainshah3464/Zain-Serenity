const ALLOWED_PROPERTY_KEYS = new Set([
  "roomId", "bookingId", "currency", "value", "source", "resultCount",
  "durationMs", "installPlatform", "searchCategory", "success",
]);

export type SafeAnalyticsProperties = Record<string, string | number | boolean>;

export function sanitizeAnalyticsProperties(value: unknown): SafeAnalyticsProperties {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const safe: SafeAnalyticsProperties = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (!ALLOWED_PROPERTY_KEYS.has(key)) continue;
    if (typeof raw === "string" && raw.length <= 120) safe[key] = raw;
    else if (typeof raw === "number" && Number.isFinite(raw)) safe[key] = Math.max(-1_000_000, Math.min(1_000_000, raw));
    else if (typeof raw === "boolean") safe[key] = raw;
  }
  return safe;
}

export function isAnalyticsId(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9-]{16,64}$/i.test(value);
}

export function normalizeAnalyticsPath(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 500 || !value.startsWith("/") || value.startsWith("//")) return null;
  if (value.includes("?") || value.includes("#") || value.includes("\\") || /[\u0000-\u001f]/.test(value)) return null;
  if (value.startsWith("/admin") || value.startsWith("/api")) return null;
  return value.slice(0, 240);
}

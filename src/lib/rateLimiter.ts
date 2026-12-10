import { hashRateLimitKey, getRateLimitWindowStart } from "@/lib/rateLimitPrimitives";
export { hashRateLimitKey, getRateLimitWindowStart } from "@/lib/rateLimitPrimitives";
import dbConnect from "@/lib/dbConnect";
import RateLimitCounter from "@/models/RateLimitCounter";

/**
 * MongoDB-backed fixed-window limiter shared by every application instance.
 * The compound unique index serializes first-use races; TTL removes expired windows.
 * Fail closed when the shared store is unavailable instead of silently disabling protection.
 */
export async function rateLimit(key: string, limit = 5, windowMs = 60_000): Promise<{ ok: boolean; remaining: number }> {
  if (!key || !Number.isInteger(limit) || limit < 1 || !Number.isFinite(windowMs) || windowMs < 1) {
    return { ok: false, remaining: 0 };
  }
  const now = Date.now();
  const windowStart = getRateLimitWindowStart(now, windowMs);
  const expiresAt = new Date(windowStart.getTime() + windowMs * 2);
  const filter = { key: hashRateLimitKey(key), windowStart };
  try {
    await dbConnect();
    let counter;
    try {
      counter = await RateLimitCounter.findOneAndUpdate(
        filter,
        { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      ).lean();
    } catch (error) {
      if ((error as { code?: number })?.code !== 11000) throw error;
      counter = await RateLimitCounter.findOneAndUpdate(filter, { $inc: { count: 1 } }, { new: true }).lean();
    }
    if (!counter) return { ok: false, remaining: 0 };
    const remaining = Math.max(0, limit - counter.count);
    return { ok: counter.count <= limit, remaining };
  } catch (error) {
    console.error("Shared rate limiter unavailable:", error);
    return { ok: false, remaining: 0 };
  }
}

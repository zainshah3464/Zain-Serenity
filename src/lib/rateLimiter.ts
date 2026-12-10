type RateRecord = { count: number; start: number };
const rateMap = new Map<string, RateRecord>();
const MAX_KEYS = 10_000;

/**
 * Best-effort per-process limiter. It is not shared across serverless instances;
 * production deployments should also enforce limits at the edge or with a shared store.
 */
export function rateLimit(key: string, limit = 5, windowMs = 60_000): { ok: boolean; remaining: number } {
  const now = Date.now();
  const record = rateMap.get(key);
  if (!record || now - record.start >= windowMs) {
    if (rateMap.size >= MAX_KEYS) {
      for (const [storedKey, storedRecord] of rateMap) {
        if (now - storedRecord.start >= windowMs) rateMap.delete(storedKey);
      }
      if (rateMap.size >= MAX_KEYS) {
        const oldestKey = rateMap.keys().next().value;
        if (oldestKey) rateMap.delete(oldestKey);
      }
    }
    rateMap.set(key, { count: 1, start: now });
    return { ok: true, remaining: Math.max(0, limit - 1) };
  }
  if (record.count >= limit) return { ok: false, remaining: 0 };
  record.count += 1;
  return { ok: true, remaining: Math.max(0, limit - record.count) };
}

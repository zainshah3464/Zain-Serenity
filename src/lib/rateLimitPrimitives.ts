import { createHash } from "node:crypto";
export function hashRateLimitKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}
export function getRateLimitWindowStart(now: number, windowMs: number): Date {
  return new Date(Math.floor(now / windowMs) * windowMs);
}

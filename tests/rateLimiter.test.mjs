import test from "node:test";
import assert from "node:assert/strict";
import { getRateLimitWindowStart, hashRateLimitKey } from "../src/lib/rateLimitPrimitives.ts";

test("rate-limit windows align to fixed UTC epoch boundaries", () => {
  assert.equal(getRateLimitWindowStart(125_999, 60_000).getTime(), 120_000);
  assert.equal(getRateLimitWindowStart(180_000, 60_000).getTime(), 180_000);
});
test("rate-limit identifiers are consistently hashed and do not expose raw keys", () => {
  const first = hashRateLimitKey("contact:203.0.113.1");
  assert.equal(first, hashRateLimitKey("contact:203.0.113.1"));
  assert.notEqual(first, hashRateLimitKey("contact:203.0.113.2"));
  assert.match(first, /^[a-f0-9]{64}$/);
  assert.equal(first.includes("203.0.113.1"), false);
});

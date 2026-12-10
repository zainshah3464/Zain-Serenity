import test from "node:test";
import assert from "node:assert/strict";
import { getClientIp } from "../src/lib/requestIp.ts";

test("trusted real IP header takes precedence over forwarded values", () => {
  const request = new Request("https://example.test", { headers: { "x-real-ip": "203.0.113.9", "x-forwarded-for": "198.51.100.2" } });
  assert.equal(getClientIp(request), "203.0.113.9");
});

test("forwarded IP is a fallback and missing addresses are explicit", () => {
  assert.equal(getClientIp(new Request("https://example.test", { headers: { "x-forwarded-for": "203.0.113.5, 10.0.0.1" } })), "203.0.113.5");
  assert.equal(getClientIp(new Request("https://example.test")), "unknown");
});

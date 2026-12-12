import test from "node:test";
import assert from "node:assert/strict";
import { getClientIp } from "../src/lib/requestIp.ts";

test("trusted Vercel real IP header is used when valid", () => {
  const request = new Request("https://example.test", { headers: { "x-real-ip": "203.0.113.9", "x-forwarded-for": "198.51.100.2" } });
  assert.equal(getClientIp(request), "203.0.113.9");
});

test("untrusted forwarded values and malformed real IPs are ignored", () => {
  assert.equal(getClientIp(new Request("https://example.test", { headers: { "x-forwarded-for": "203.0.113.5, 10.0.0.1" } })), "unknown");
  assert.equal(getClientIp(new Request("https://example.test", { headers: { "x-real-ip": "not-an-ip" } })), "unknown");
  assert.equal(getClientIp(new Request("https://example.test")), "unknown");
});

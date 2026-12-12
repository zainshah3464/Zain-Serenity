import test from "node:test";
import assert from "node:assert/strict";
import { normalizeAnalyticsPath, sanitizeAnalyticsProperties, isAnalyticsId } from "../src/lib/analyticsProperties.ts";
test("analytics paths exclude query strings, fragments and private areas", () => {
  assert.equal(normalizeAnalyticsPath("/rooms/suite"), "/rooms/suite");
  assert.equal(normalizeAnalyticsPath("/rooms/suite?email=guest@example.com"), null);
  assert.equal(normalizeAnalyticsPath("/admin/reports"), null);
  assert.equal(normalizeAnalyticsPath("/api/bookings"), null);
  assert.equal(normalizeAnalyticsPath("//attacker.example"), null);
});
test("event properties are allow-listed and bounded", () => {
  assert.deepEqual(sanitizeAnalyticsProperties({ roomId:"room-1", value:120.5, email:"guest@example.com", password:"secret", currency:"USD" }), { roomId:"room-1", value:120.5, currency:"USD" });
  assert.deepEqual(sanitizeAnalyticsProperties({ value:Infinity, roomId:{ id:1 } }), {});
});
test("visitor/session IDs require bounded hex identifiers", () => {
  assert.equal(isAnalyticsId("abcdef0123456789-abcdef0123456789"), true);
  assert.equal(isAnalyticsId("guest@example.com"), false);
});

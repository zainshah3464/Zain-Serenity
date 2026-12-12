import test from "node:test";
import assert from "node:assert/strict";
import { formatStayDate } from "../src/lib/formatStayDate.ts";

test("formats canonical date-only bookings without browser timezone shifts", () => {
  assert.equal(formatStayDate("2026-12-12T00:00:00.000Z", "en-US"), "Dec 12, 2026");
  assert.equal(formatStayDate(new Date("2026-01-03T00:00:00.000Z"), "en-US"), "Jan 3, 2026");
});

test("returns a safe placeholder for invalid dates", () => {
  assert.equal(formatStayDate("not-a-date", "en-US"), "—");
});

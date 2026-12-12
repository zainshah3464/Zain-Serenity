import test from "node:test";
import assert from "node:assert/strict";
import { getPropertyInstantBounds, getPropertyLocalDateTime } from "../src/lib/propertyTime.ts";

test("converts property-local midnight to UTC for positive offsets", () => {
  const bounds = getPropertyInstantBounds("2026-12-12", "Asia/Karachi");
  assert.equal(bounds.start.toISOString(), "2026-12-11T19:00:00.000Z");
  assert.equal(bounds.end.toISOString(), "2026-12-12T19:00:00.000Z");
});

test("uses 23-hour and 25-hour local days across daylight-saving changes", () => {
  const spring = getPropertyInstantBounds("2026-03-08", "America/New_York");
  const autumn = getPropertyInstantBounds("2026-11-01", "America/New_York");
  assert.equal((spring.end.getTime() - spring.start.getTime()) / 3_600_000, 23);
  assert.equal((autumn.end.getTime() - autumn.start.getTime()) / 3_600_000, 25);
});

test("rejects invalid property date keys", () => {
  assert.throws(() => getPropertyInstantBounds("2026-02-30", "UTC"), RangeError);
});


test("converts configured property check-in and check-out times to UTC instants", () => {
  assert.equal(getPropertyLocalDateTime("2026-12-13", "15:00", "Indian/Mauritius").toISOString(), "2026-12-13T11:00:00.000Z");
  assert.equal(getPropertyLocalDateTime("2026-12-13", "11:00", "Indian/Mauritius").toISOString(), "2026-12-13T07:00:00.000Z");
});

test("rejects invalid local clock values and nonexistent DST wall-clock times", () => {
  assert.throws(() => getPropertyLocalDateTime("2026-12-13", "25:00", "UTC"), RangeError);
  assert.throws(() => getPropertyLocalDateTime("2026-03-08", "02:30", "America/New_York"), RangeError);
});

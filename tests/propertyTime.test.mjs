import test from "node:test";
import assert from "node:assert/strict";
import { getPropertyDateBounds, getPropertyDateKey } from "../src/lib/propertyTime.ts";

test("property date key follows the configured local time zone", () => {
  const instant = new Date("2026-12-12T21:00:00.000Z");
  assert.equal(getPropertyDateKey(instant, "Indian/Mauritius"), "2026-12-13");
  assert.equal(getPropertyDateKey(instant, "UTC"), "2026-12-12");
});

test("property date bounds represent a canonical date-only stay day", () => {
  const bounds = getPropertyDateBounds(new Date("2026-12-12T21:00:00.000Z"), "Indian/Mauritius");
  assert.equal(bounds.start.toISOString(), "2026-12-13T00:00:00.000Z");
  assert.equal(bounds.end.toISOString(), "2026-12-14T00:00:00.000Z");
});

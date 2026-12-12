import test from "node:test";
import assert from "node:assert/strict";
import { parseBookingDate, validateBookingInput } from "../src/lib/bookingValidation.ts";
import { hashAuthToken } from "../src/lib/authTokens.ts";

const today = new Date();
const todayString = today.toISOString().slice(0, 10);
const tomorrow = new Date(today.getTime() + 86_400_000).toISOString().slice(0, 10);
const dayAfter = new Date(today.getTime() + 2 * 86_400_000).toISOString().slice(0, 10);

test("parses valid date-only input without timezone drift", () => {
  assert.equal(parseBookingDate("2027-03-09")?.toISOString(), "2027-03-09T00:00:00.000Z");
});

test("rejects impossible and non-date-only values", () => {
  assert.equal(parseBookingDate("2027-02-29"), null);
  assert.equal(parseBookingDate("09/03/2027"), null);
  assert.equal(parseBookingDate("2027-03-09T00:00:00.000Z"), null);
  assert.equal(parseBookingDate(null), null);
});

test("accepts a valid future stay and normalized guest counts", () => {
  assert.deepEqual(validateBookingInput({
    checkIn: tomorrow, checkOut: dayAfter, guests: 2, children: 1,
  }), []);
});

test("rejects past dates and checkout dates that are not after check-in", () => {
  const yesterday = new Date(today.getTime() - 86_400_000).toISOString().slice(0, 10);
  assert.ok(validateBookingInput({ checkIn: yesterday, checkOut: tomorrow, guests: 1 }).some(x => x.includes("past")));
  assert.ok(validateBookingInput({ checkIn: tomorrow, checkOut: tomorrow, guests: 1 }).some(x => x.includes("after")));
});

test("rejects fractional, missing, and out-of-range guest values", () => {
  for (const guests of [0, -1, 1.5, 21, "2", undefined]) {
    assert.ok(validateBookingInput({ checkIn: tomorrow, checkOut: dayAfter, guests }).some(x => x.includes("Guests")));
  }
});

test("rejects invalid child counts", () => {
  for (const children of [-1, 1.5, 21, "1"]) {
    assert.ok(validateBookingInput({ checkIn: tomorrow, checkOut: dayAfter, guests: 1, children }).some(x => x.includes("Children")));
  }
});

test("hashes auth tokens deterministically to SHA-256 hex", () => {
  const hash = hashAuthToken("example-one-time-token");
  assert.match(hash, /^[a-f0-9]{64}$/);
  assert.equal(hash, hashAuthToken("example-one-time-token"));
  assert.notEqual(hash, hashAuthToken("different-token"));
});


test("booking past-date validation follows the property's local calendar day", () => {
  const propertyToday = new Date("2026-12-13T00:00:00.000Z");
  assert.deepEqual(validateBookingInput({ checkIn: "2026-12-12", checkOut: "2026-12-14", guests: 1 }, propertyToday), ["Check-in date cannot be in the past."]);
  assert.deepEqual(validateBookingInput({ checkIn: "2026-12-13", checkOut: "2026-12-14", guests: 1 }, propertyToday), []);
});

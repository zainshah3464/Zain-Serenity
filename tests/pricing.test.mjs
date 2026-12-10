import test from "node:test";
import assert from "node:assert/strict";
import { calculateBookingPrice } from "../src/lib/pricing.ts";

test("calculates configurable tax from room subtotal", () => {
  const result = calculateBookingPrice({ nightlyRate: 100, nights: 2, taxRate: 7.5, guests: 2 });
  assert.equal(result.roomSubtotal, 200);
  assert.equal(result.subtotal, 200);
  assert.equal(result.taxAmount, 15);
  assert.equal(result.total, 215);
});
test("prices add-ons per stay, night, and guest-night", () => {
  const result = calculateBookingPrice({ nightlyRate: 100, nights: 2, taxRate: 10, guests: 3, addOns: [
    { id: "breakfast", name: "Breakfast", price: 20, pricingType: "per_guest_per_night" },
    { id: "transfer", name: "Transfer", price: 35, pricingType: "per_booking" },
    { id: "parking", name: "Parking", price: 5, pricingType: "per_night" },
  ] });
  assert.equal(result.subtotal, 365);
  assert.deepEqual(result.addOns.map((item) => item.total), [120, 35, 10]);
  assert.equal(result.taxAmount, 36.5);
  assert.equal(result.total, 401.5);
});
test("rejects invalid booking price inputs and negative add-on prices", () => {
  assert.throws(() => calculateBookingPrice({ nightlyRate: 0, nights: 1, taxRate: 10, guests: 1 }));
  assert.throws(() => calculateBookingPrice({ nightlyRate: 10, nights: 1, taxRate: 101, guests: 1 }));
  assert.throws(() => calculateBookingPrice({ nightlyRate: 10, nights: 1, taxRate: 10, guests: 1, addOns: [{ id: "x", name: "x", price: -1, pricingType: "per_booking" }] }));
});

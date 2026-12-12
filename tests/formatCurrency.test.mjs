import test from "node:test";
import assert from "node:assert/strict";
import { formatCurrency } from "../src/lib/formatCurrency.ts";

test("formats common currencies using their locale-specific minor units", () => {
  assert.equal(formatCurrency(1234.5, "USD", "en-US"), "$1,234.50");
  assert.equal(formatCurrency(1234, "JPY", "en-US"), "¥1,234");
});

test("falls back safely for malformed currency codes and non-finite amounts", () => {
  assert.equal(formatCurrency(Number.NaN, "not-a-code", "en-US"), "$0.00");
});

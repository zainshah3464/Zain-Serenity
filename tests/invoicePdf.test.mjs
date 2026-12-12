import test from "node:test";
import assert from "node:assert/strict";
import { createInvoicePdf } from "../src/lib/createInvoicePdf.ts";
test("invoice PDF has a PDF envelope and external settlement disclaimer", () => {
  const pdf = new TextDecoder().decode(createInvoicePdf({
    invoiceNumber:"ZS-1234567890",property:"Demo Property",address:"Main Street",guest:"Test Guest",
    email:"guest@example.com",room:"Ocean Suite",checkIn:"2026-12-20",checkOut:"2026-12-22",
    guests:2,status:"confirmed",currency:"USD",subtotal:200,tax:20,total:220,paid:50,refunded:0,createdAt:"2026-12-12",
  }));
  assert.match(pdf,/^%PDF-1\.4/);
  assert.match(pdf,/xref/);
  assert.match(pdf,/ZS-1234567890/);
  assert.match(pdf,/does not initiate card charges/);
  assert.match(pdf,/%%EOF$/);
});

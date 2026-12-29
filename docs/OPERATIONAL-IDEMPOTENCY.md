# Operational idempotency indexes

This release adds three unique sparse MongoDB indexes:

- `housekeepingtasks.bookingCheckoutId`: one turnover task per checked-out booking.
- `adminauditlogs.dedupeKey`: one audit row per logical checkout/payment event.
- `paymentledgers.transactions.idempotencyKey`: one ledger transaction per logical payment/refund request.

Sparse indexes leave pre-existing documents without these fields unchanged. Existing payment transactions are not backfilled.

## Deployment

Run the repeatable index step against the same application database before deploying the code:

```powershell
$env:MONGODB_URI = "<application MongoDB URI>"
npm run ensure:operational-indexes
```

Keep the URI out of source control and chat. The index build intentionally fails if existing non-empty keys collide; investigate instead of dropping or bypassing the uniqueness requirement.

Checkout uses an idempotent recovery sequence rather than multi-document transactions: the CI MongoDB service is a standalone `mongo:7` instance, not a replica set. The booking stores a recovery-pending marker before side effects. Availability remains blocked while that marker is true; retries safely create/find one turnover task and deduplicated audit entries before clearing it.

No destructive backfill is required. A legacy checked-out record without a room-state marker is treated conservatively; the recovery path will not reactivate a room based on an unverified assumption.

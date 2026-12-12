# Database Guide

The application uses MongoDB with Mongoose. A single application installation is configured for one property and one database. Reuse the shared connection helper in `src/lib/dbConnect.ts`; do not create a new Mongoose connection in individual components or route handlers.

## Domain collections

| Model | Responsibility | Important relationships |
| --- | --- | --- |
| `User` | Guest/admin account, verification and password-reset metadata | Referenced by bookings, reviews, messages and audit records |
| `Room` | Room catalogue, capacity, pricing, amenities, images and availability status | Referenced by bookings, reviews, gallery/housekeeping workflows |
| `Booking` | Stay dates, guests, special requests, price snapshot, lifecycle and cancellation request | References user and room IDs |
| `PropertySettings` | Property branding, contact, currency, tax, time zone, check-in/out, cancellation policy and add-ons | Singleton-style `default` settings record |
| `Review` | Guest rating and moderated public comment | References guest and room |
| `GalleryImage` | Managed gallery content and media metadata | Independent content collection |
| `HousekeepingTask` | Task status, assignee, due date and room-maintenance transition state | References room and updating admin |
| `Enquiry` | Persistent website contact submission, subject and follow-up workflow | Independent lead record |
| `NewsletterSubscriber` | Email opt-in, consent and subscription state | Independent consent record |
| `AdminAuditLog` | Actor, action, entity, timestamp, summary and bounded metadata | References actor/entity identifiers |
| `RateLimitCounter` | Shared fixed-window throttles and expiry | Key/window unique index |
| `AnalyticsEvent` | Pseudonymous visitor/session event and safe page/device metadata | Session and visitor IDs are pseudonymous |
| `EmailLog` | Recipient, subject, template, SMTP status and safe error summary | Optional booking/actor IDs |
| `PaymentLedger` | One per-booking ledger, totals and transaction entries | Unique bookingId |
| `BookingMessage` | Private conversation message, sender role and read timestamp | Booking, room and guest IDs |

## Important indexes and retention

- User email uniqueness is enforced by the user schema.
- Rate-limit counters use a compound unique key/window index and TTL cleanup.
- Reviews enforce the user/room uniqueness rule.
- Analytics events index session chronology and visitor chronology. A TTL index deletes events after the event's `expiresAt` value, currently 365 days after creation.
- Payment ledger has a unique `bookingId` index and status/update indexes.
- Booking messages index booking chronology and guest/unread lookups.
- Email logs index status, booking and creation time for admin filtering.

MongoDB TTL deletion is asynchronous; retention is a cleanup policy, not an exact-to-the-second deletion guarantee.

## Booking integrity

Reservation pricing is derived server-side from the selected room, stay dates, guest count, configured tax and allowed add-ons. The stored booking holds the transaction-time price snapshot so a later room-rate change does not silently rewrite a past reservation.

Booking creation uses an atomic per-room lease and overlap checks to reduce concurrent double-booking races. The lease is short-lived and recovers after expiry. It is not a complete distributed inventory ledger or substitute for a transactional reservation system at high throughput.

## Payment ledger

A ledger starts with the booking's amount due and zero recorded paid/refunded amount. Each entry stores `type`, `amount`, `method`, optional reference/notes, actor and timestamp. The update uses a compare-and-set condition on the previous totals so two concurrent administrators cannot silently overwrite each other's balance update.

A recorded refund is constrained to the net recorded paid amount. It is a staff statement that a refund happened externally; the system does not send money, talk to a bank or reconcile a processor.

## Analytics data minimization

Analytics documents intentionally do not include guest name, email, phone number, account ID, message body, raw query string or raw IP. The browser-generated visitor and session identifiers are pseudonymous and should still be treated as personal data under applicable privacy rules.

## Schema change workflow

1. Update the relevant Mongoose model and indexes.
2. Add input validation and authorization at the route boundary.
3. Plan for old documents missing newly added optional fields.
4. Add unit/integration coverage for migrations, unique-index conflicts and concurrent writes.
5. Document data retention, export and deletion implications before collecting a new field.
6. Never store secrets, SMTP credentials, OAuth tokens, plaintext reset tokens or payment-card data in application models.

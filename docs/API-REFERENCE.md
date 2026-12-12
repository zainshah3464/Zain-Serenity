# API Reference

All endpoints are Next.js App Router route handlers under `src/app/api`. Use same-origin HTTP requests and the application's NextAuth session. Responses that include personal, financial or operational data are private and must not be cached publicly.

## Guest and public endpoints

| Method | Route | Purpose | Access |
| --- | --- | --- | --- |
| GET | `/api/health` | Readiness probe | Public, non-sensitive |
| GET | `/api/rooms` | Public room catalogue/search | Public |
| GET | `/api/rooms/:id` | Active room details | Public |
| GET / POST | `/api/bookings` | List own reservations / create a reservation | Signed-in guest |
| GET | `/api/bookings/:id` | Read a minimal detail DTO for one reservation | Reservation owner |
| POST | `/api/bookings/:id/cancellation` | Request cancellation | Reservation owner |
| GET | `/api/bookings/:id/invoice` | Download invoice PDF | Reservation owner or admin |
| GET / POST | `/api/bookings/:id/messages` | Read/send booking conversation messages | Reservation owner or admin |
| POST | `/api/contact` | Save enquiry and attempt an SMTP notification | Public, rate-limited |
| POST | `/api/newsletter` | Store newsletter opt-in | Public |
| POST | `/api/analytics/events` | Ingest consented first-party events | Public, consent cookie required, rate-limited |
| GET | `/api/property-settings` | Public-safe property configuration | Public |
| GET | `/api/gallery` | Public gallery items | Public |
| GET / POST | `/api/reviews` | Approved reviews / authenticated review submission | Public read; guest create |

### Analytics event example

```http
POST /api/analytics/events
Content-Type: application/json
Cookie: analytics_consent=accepted
```

```json
{
  "visitorId": "6e26b3cfd4e34d1896ffb3dc2cf3df88",
  "sessionId": "a71ce94087e84eeb9e5bcd2ec7a4d892",
  "eventName": "booking_started",
  "path": "/booking",
  "title": "Make a reservation",
  "referrer": "https://example.test/rooms/ocean-suite",
  "properties": { "roomId": "room-identifier", "currency": "USD" }
}
```

The client must accept optional analytics before an event is persisted. The server enforces the same consent cookie. Event names are allow-listed by `src/models/AnalyticsEvent.ts`; query strings, fragments, API routes and admin routes are rejected. Custom properties are allow-listed by `src/lib/analyticsProperties.ts`. Never include names, emails, phone numbers, passwords, special requests or message bodies.

## Admin endpoints

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/admin/analytics?range=7d` | Event/session metrics, trends, top pages, referrers and device mix |
| GET | `/api/admin/visitors?range=30d&limit=50` | Recent pseudonymous session summaries |
| GET | `/api/admin/reports` | 30-day booking, recorded-payment, enquiry and traffic summary |
| GET | `/api/admin/reports?format=csv` | Download the current report as CSV |
| GET | `/api/admin/emails?page=1&limit=25&status=failed&q=` | Paginated SMTP activity log |
| GET / POST | `/api/admin/payments` | View ledgers / record offline payment or externally arranged refund |
| GET | `/api/admin/bookings/:id` | Detailed booking, guest, room and payment-ledger data |
| PATCH | `/api/admin/bookings/:id` | Apply an allowed booking lifecycle transition |
| GET | `/api/admin/audit-logs` | View administrative activity |
| GET / POST / PATCH | `/api/admin/enquiries` | Manage contact enquiries and follow-up |
| GET / POST / PATCH | `/api/admin/housekeeping` | Manage tasks and maintenance status |
| GET / POST / PATCH / DELETE | `/api/admin/rooms` and `/api/admin/rooms/:id` | Room administration |
| GET / POST / PATCH | `/api/admin/settings` | Property settings administration |

Admin routes require an active NextAuth session with the admin role. Navigation visibility is not an authorization check; each API route must enforce its own access.

### Record an offline payment

```http
POST /api/admin/payments
Content-Type: application/json
```

```json
{
  "bookingId": "mongo-booking-id",
  "type": "payment",
  "amount": 125.00,
  "method": "bank_transfer",
  "reference": "BANK-REFERENCE",
  "notes": "Recorded by front desk"
}
```

Allowed methods: `cash`, `bank_transfer`, `card_terminal`, `other`. A refund entry must not exceed the net recorded paid amount. It records an external transaction only; no card charge or transfer is initiated.

### Send a booking message

```http
POST /api/bookings/:id/messages
Content-Type: application/json
```

```json
{ "message": "Could you confirm the arrival time?" }
```

Messages are scoped to the booking owner or admin, bounded in length and rate-limited. The complete message remains in the conversation collection; email is a notification only.

## Authentication endpoints

NextAuth manages sessions through `/api/auth/[...nextauth]`. Registration, verification, forgot-password and reset-password handlers live under `/api/auth`. Use the existing UI for these flows so session/CSRF handling and generic user-facing responses remain consistent.

## Operational response guidance

- Use `Cache-Control: no-store` or private caching for authenticated/financial responses.
- Treat MongoDB ObjectIds as opaque identifiers and validate them at route boundaries.
- Validate role, ownership, status transition, amount and page size on the server.
- A 202 contact response means the enquiry was accepted; its email notification may independently fail.
- Never expose exception internals, SMTP secrets, analytics digests or token hashes in an API response.

# API Reference

All endpoints are Next.js App Router route handlers under `src/app/api`. They use same-origin HTTP requests and the application's NextAuth session. JSON responses should be treated as private unless an endpoint explicitly returns a public resource. The examples below are representative; verify required fields and response shapes in the route implementation before integrating a client.

## Public and guest endpoints

| Method | Route | Purpose | Access |
| --- | --- | --- | --- |
| GET | `/api/health` | Readiness probe with a database ping | Public, non-sensitive response |
| GET | `/api/rooms` | Public room catalogue/search | Public |
| GET | `/api/rooms/:id` | Active room details | Public |
| GET / POST | `/api/bookings` | List own reservations / create a reservation | Signed-in guest for personal operations |
| POST | `/api/bookings/:id/cancellation` | Request a reservation cancellation | Reservation owner |
| GET | `/api/bookings/:id/invoice` | Download a reservation invoice PDF | Reservation owner or admin |
| GET / POST | `/api/bookings/:id/messages` | Read or send a booking conversation message | Reservation owner or admin |
| POST | `/api/contact` | Persist a contact enquiry and attempt notification | Public, rate-limited |
| POST | `/api/newsletter` | Store a newsletter opt-in | Public, consent required |
| POST | `/api/analytics/events` | Ingest a pseudonymous analytics event | Public, consented client, rate-limited |
| GET | `/api/property-settings` | Public-safe property settings | Public |
| GET | `/api/gallery` | Public gallery content | Public |
| GET / POST | `/api/reviews` | Read approved reviews / submit a review | Read public; create authenticated guest |

### Analytics event example

```http
POST /api/analytics/events
Content-Type: application/json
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

The client must first have analytics consent. Event names are allow-listed by `src/models/AnalyticsEvent.ts`; path query strings, fragments, API routes and admin routes are rejected. Custom properties are allow-listed and bounded by `src/lib/analyticsProperties.ts`. Do not send names, email addresses, phone numbers, passwords, special requests or message bodies as event properties.

## Admin endpoints

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/admin/analytics?range=7d` | Event/session summary, trends, top pages, referrers and device mix |
| GET | `/api/admin/visitors?range=30d&limit=50` | Recent pseudonymous session summaries |
| GET | `/api/admin/reports` | Booking, recorded-payment, enquiry and traffic summary |
| GET | `/api/admin/reports?format=csv` | Download the current report as CSV |
| GET | `/api/admin/emails?page=1&limit=25&status=failed&q=` | Paginated email delivery log |
| GET / POST | `/api/admin/payments` | View ledgers / record an offline payment or externally issued refund |
| GET | `/api/admin/bookings/:id` | Detailed booking, guest, room and ledger data |
| PATCH | `/api/admin/bookings/:id` | Apply an allowed booking lifecycle transition |
| GET | `/api/admin/audit-logs` | Review administrative activity history |
| GET / POST / PATCH | `/api/admin/enquiries` | Manage enquiry inbox and follow-up state |
| GET / POST / PATCH | `/api/admin/housekeeping` | Manage housekeeping tasks and room maintenance state |
| GET / POST / PATCH / DELETE | `/api/admin/rooms` and `/api/admin/rooms/:id` | Room administration |
| GET / POST / PATCH | `/api/admin/settings` | Property settings management |

Admin APIs require a valid NextAuth session with the admin role. Do not use frontend navigation visibility as an authorization control; the route handler must enforce access itself.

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

Allowed methods: `cash`, `bank_transfer`, `card_terminal`, `other`. A refund entry must reference an amount already recorded as paid and is a record of an external refund only. The endpoint does not charge a card or transfer funds.

### Booking conversation message

```http
POST /api/bookings/:id/messages
Content-Type: application/json
```

```json
{ "message": "Could you confirm the arrival time?" }
```

Messages are scoped to the booking owner and authorized admin. The endpoint limits message length and request frequency. Email is a notification channel; the full conversation remains in the application.

## Authentication endpoints

NextAuth handles session creation at `/api/auth/[...nextauth]`. The application also includes registration, email verification, forgotten-password and reset-password handlers under `/api/auth`. Use the UI for these flows so CSRF/session handling and user-facing generic responses remain consistent.

## Operational guidance

- Use `Cache-Control: no-store` or private caching for authenticated and financial responses.
- Treat MongoDB ObjectIds as opaque identifiers.
- Validate status transitions and ownership server-side.
- Do not infer a successful SMTP delivery from a successfully saved enquiry or booking.
- A 202 response from a contact submission means the enquiry was accepted; the notification attempt may independently fail.
- Never expose internal exception messages, SMTP secrets, analytics IP hashes or authentication token hashes in API responses.

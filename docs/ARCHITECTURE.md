# Architecture

## System overview

Zain's Serenity is a single-property hospitality application. It is not a multi-tenant SaaS control plane. One installation represents one property, one configuration workspace and one MongoDB database.

![Zain's Serenity system architecture](./system-architecture.svg)

[Open the SVG source](./system-architecture.svg)

## Runtime layers

1. **Guest presentation:** Next.js App Router pages and React components render the public property website, room catalogue, booking journey, account area, vouchers and private booking conversations.
2. **Property administration:** Protected admin routes provide reservation lifecycle operations, room and content management, housekeeping, enquiries, audit history, analytics, reports, payments and email visibility.
3. **Route handlers:** `src/app/api` provides server-side validation, session authorization, database operations, uploads, email notifications and export responses. The browser never sets an authoritative reservation total.
4. **Domain services:** `src/lib` holds database connection reuse, authentication and token helpers, booking validation, pricing, availability, property-local time handling, rate limits, analytics sanitization, email templates and PDF invoice generation.
5. **Persistence:** Mongoose models map the operational entities and indexes to MongoDB. Booking updates, admin actions, conversations, analytics events, payment records and email delivery attempts are persisted.
6. **Existing providers:** Cloudinary supports image uploads, Nodemailer sends transactional SMTP messages, and optional GA4 is loaded only when consent allows it. No new provider is required for the first-party analytics or PDF invoice engine.

## Request flow

A guest page makes a same-origin request to a route handler. The handler validates input, resolves the current session when necessary, connects through the shared Mongoose helper, performs a bounded database operation and returns a deliberately shaped response. Sensitive data is only returned after the relevant owner/admin check.

Reservation creation uses server-side room pricing, property tax/add-on rules, stay-date validation and an atomic per-room booking lease. The booking record stores its price snapshot. The booking lifecycle endpoint uses allowed prior states to avoid invalid status transitions.

## Analytics flow

The analytics component does not persist visitor events until the browser's optional analytics preference is accepted. It creates a pseudonymous browser visitor ID and a tab session ID, sends only allow-listed event properties, and the API stores a keyed hash of the client IP rather than the raw address. Admin aggregates derive traffic and conversion summaries from the event collection. See [Analytics](./ANALYTICS.md).

## Messaging and notification flow

The conversation is stored in `BookingMessage` and authorized by booking owner/admin. A message notification may be sent over SMTP through `sendTrackedEmail`. SMTP status is stored in `EmailLog`; the message content is not stored in that log. The conversation itself remains the source of truth.

## Deployment topology

The application runs on Node.js through Vercel's standard Next.js integration. MongoDB is external persistence; Cloudinary, SMTP and optional GA4 remain the existing configured services. No Cloudflare Worker adapter or edge database runtime is required.

## Design constraints

- Single property per installation; no tenant resolver or tenant billing.
- Keep business rules on the server and treat client input as untrusted.
- Keep admin-only pages out of analytics and offline caches.
- Use short, explicit DTOs rather than serializing populated Mongoose documents.
- Use a new Mongoose model/index when a workflow requires durable state.
- External payment settlement is out of scope; the new ledger only records staff-entered transactions.

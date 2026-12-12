# First-Party Analytics Guide

## Overview

The application includes a first-party analytics event engine backed by MongoDB. It measures aggregate public website sessions and selected booking-funnel events. Analytics are optional and are not required for login, reservations or property operations.

## Consent lifecycle

The browser reads the `analytics_consent=accepted` preference. Until that cookie is present:
- it does not create or persist visitor/session IDs in browser storage;
- the analytics component does not submit first-party events;
- the event API returns HTTP 204 without writing an event;
- optional GA4 analytics storage remains denied.

When consent is accepted, the browser creates a random visitor ID in localStorage and a tab-scoped session ID in sessionStorage. A session expires after approximately 30 minutes of inactivity. On withdrawal, IDs are cleared from those browser storage keys and further events are not sent.

Consent must be changed through the existing Cookie Preferences interface. The UI should emit `analytics-consent-change` after saving the cookie so the analytics component can start/stop immediately without a full reload.

## Event catalogue

| Event | Trigger |
| --- | --- |
| `session_start` | First accepted page view in a new tab session |
| `page_view` | Public route navigation after analytics consent |
| `page_exit` | Browser page is hidden/unloaded; includes bounded engagement duration |
| `room_view` | Public room detail is viewed |
| `booking_started` | Guest begins submitting a reservation |
| `booking_created` | Reservation API returns success |
| `booking_cancel_requested` | Guest cancellation journey is accepted, where wired |
| `contact_submitted` | Contact enquiry is accepted |
| `newsletter_subscribed` | Newsletter opt-in succeeds |
| `login` | Successful sign-in (when wired by the auth UI) |
| `registration_completed` | Successful registration |
| `site_search` | Public room/search interaction (when wired) |
| `pwa_installed` | Browser reports app installation |
| `custom` | A bounded, explicitly named UI business action |

## Event payload and data minimization

The event API accepts visitor/session IDs, an allow-listed event name, a normalized path, an optional page title/referrer origin, device/browser/OS hints, a bounded engagement duration and a small allow-list of custom properties.

Allowed custom property keys are defined in `src/lib/analyticsProperties.ts`: `roomId`, `bookingId`, `currency`, `value`, `source`, `resultCount`, `durationMs`, `installPlatform`, `searchCategory` and `success`.

The API rejects:
- /admin and /api paths;
- query strings, fragments, protocol-relative paths, backslashes and control characters;
- invalid visitor/session IDs and event names;
- unknown property keys, non-finite numbers and long string values.

Do not send a guest name, email address, phone number, account ID, special request, contact message, booking message or authentication token as an analytics property. Room/booking identifiers are operational IDs and should be included only when needed to evaluate a particular conversion path.

Raw IP addresses are not stored in AnalyticsEvent documents. The application may compute a keyed SHA-256 digest using NEXTAUTH_SECRET for rate-limit/abuse analysis; if the secret is absent, no IP digest is stored. Protect the secret and never expose the digest to guest endpoints.

## Persistence and retention

Events are stored in `AnalyticsEvent` with:
- `visitorId`, `sessionId`, `eventName`, `path`, `createdAt`, `expiresAt`;
- title/referrer origin, device/browser/OS and duration;
- allow-listed custom properties;
- optional non-selected IP hash.

The TTL index expires records approximately 365 days after their `expiresAt` timestamp. MongoDB TTL deletion is asynchronous. The admin visitors view is pseudonymous; it is not an identified-user CRM.

## Admin dashboards

- **Analytics:** visitors, sessions, page views, booking starts/creates, traffic trend, pages, sources, devices and event mix.
- **Visitors:** recent pseudonymous sessions, entry page, device/browser/OS, page count and last-seen time.
- **Reports:** aggregate booking statuses, confirmed reservation value by currency, recorded payment ledger status, traffic and contact enquiries.

All three endpoints require an admin session and return no-store data.

## Development and validation

Use `trackAnalyticsEvent` from `src/lib/analyticsClient.ts` for client interactions. Event names must match the model's allow-list. Avoid dispatching events with free-form input values.

Validate:
1. No browser IDs are persisted before consent.
2. No event is stored without the server-side consent cookie.
3. Accepting/revoking consent takes effect immediately.
4. Query parameters and private paths are rejected.
5. Unsafe properties and invalid IDs are rejected.
6. New installation analytics endpoints return stable empty summaries.
7. Admin endpoints reject non-admin requests.

See [Security](./SECURITY.md), [API Reference](./API-REFERENCE.md) and [Testing](./TESTING.md).

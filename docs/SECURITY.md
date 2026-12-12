# Security Guide

Security controls are part of the application boundary. A hidden button, an unguessable ID or a client-side route redirect is not an authorization mechanism.

## Authentication and authorization

- NextAuth.js v4 manages sessions for supported sign-in providers.
- Administrative route handlers must validate the active session role on the server.
- Guest operations must bind the queried booking to the session user's ID.
- Invoice and conversation routes return 404 for a booking not owned by the authenticated guest, reducing information disclosure.
- Admin detail routes disclose guest data only after admin authorization.
- Destructive actions must validate identifiers, allowed fields, lifecycle transitions and the actor's privileges.

Review role changes and token/session invalidation whenever the user model or auth callback changes. Do not trust a role value submitted by the browser.

## Input and output handling

- Treat JSON, query strings, route parameters, uploaded files and cookies as untrusted.
- Bound string length, numeric ranges, pagination and array size.
- Whitelist update fields rather than spreading request bodies into MongoDB updates.
- Escape HTML inserted into email templates.
- Do not expose raw exception messages, Mongo errors, token hashes or internal environment details to visitors.
- Use explicit projections and DTOs; never serialize populated documents containing private fields to public client components.

## Booking and money-related integrity

- Calculate prices server-side from current room and property settings.
- Preserve the price snapshot on each booking.
- Use atomic availability leases and conditional state changes to reduce concurrent overlap and lifecycle races.
- Payment ledger updates use a compare-and-set condition and enforce the recorded due/paid/refunded bounds.
- A ledger entry is not a payment gateway receipt. This application contains no payment-card data or processor credentials.

## First-party analytics privacy

- The browser only persists analytics events after the visitor accepts optional analytics.
- Visitor/session IDs are random pseudonymous values, not account IDs.
- Admin/API path values, query strings, fragments and unsafe properties are rejected.
- The API stores a secret-keyed hash of the client IP, not its raw value.
- Event documents use a 365-day TTL policy; MongoDB TTL cleanup is asynchronous.
- Do not add names, email addresses, phone numbers, special requests, messages or full URLs with query parameters to analytics payloads.
- Provide an operational path for privacy requests and deletion consistent with the actual property's jurisdiction.

## Email and conversations

- Email logs contain recipients, subject, template, status, timestamps and a safe error summary; they do not store the message body or authentication link.
- Booking conversation bodies are persisted separately and should only be returned to the booking owner or admin.
- SMTP credentials must remain server-side.
- Do not log plaintext passwords, reset links, verification tokens or the complete body of a guest's contact message in application logs.

## PWA and caching

The service worker is restricted to safe public content and static assets. It excludes API, admin, login, registration, account, booking and reset routes. Never cache private booking data or administrative responses in a service-worker cache.

## Deployment controls

- Set strong, unique production secrets.
- Keep preview and production databases separate.
- Use MongoDB network controls and least-privilege credentials.
- Configure backups, retention and restoration tests.
- Put edge/WAF abuse protection in front of public endpoints.
- Review dependency audit results and update the committed lockfile through normal pull requests.
- Confirm HTTPS, cookie attributes and canonical host values in production.
- Restrict Cloudinary credentials and validate uploaded file type/size.
- Review privacy/terms documents with the actual property owner and relevant legal counsel before live use.

## Incident response

1. Revoke compromised provider secrets and sessions where supported.
2. Restrict the affected admin account or deployment.
3. Preserve relevant audit logs and request identifiers without copying secrets or private message bodies.
4. Determine affected data subjects and systems from verified records.
5. Notify the property owner and follow applicable legal notification duties.
6. Restore from a verified backup only after the compromised path is closed.
7. Document impact, corrective changes and verification evidence.

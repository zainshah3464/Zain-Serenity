# Changelog

Notable project changes are listed here. The repository's Git history and pull requests remain the authoritative source for exact commit-level attribution.

## Unreleased — Hospitality Command Center Suite

### Added
- First-party, consent-based analytics with pseudonymous visitor/session IDs, allow-listed event properties, rate-limited collection, hashed IP metadata, session summaries and 365-day TTL retention.
- Admin analytics, visitors and operating-report pages with a CSV export.
- Transactional email audit model and admin email activity page, with tracking integrated into account, reservation, cancellation, housekeeping, contact and booking-message notification flows.
- Booking-specific guest/admin conversation storage, read receipts and optional notification emails.
- Separate guest and admin reservation detail pages.
- Authorized PDF invoice download for the booking owner and admin.
- Offline payment ledger for cash, bank transfer, externally recorded card-terminal payments and external refund records.
- Installable web app manifest, service-worker registration and public-page offline fallback.
- Expanded API, architecture, data, product, testing, security, deployment, contributor and support documentation, diagrams and PDF handbook.
- Developer attribution in the public footer.

### Security and privacy
- Analytics payloads are allow-listed and exclude query strings, fragments, admin/API paths and user-provided free-form PII.
- Raw client IP addresses are not persisted in the analytics event record.
- Booking message, invoice and admin detail endpoints check booking ownership or admin role server-side.
- Service worker avoids API, admin, authentication, booking and account routes.
- Email audit records store metadata and safe error summaries, not message bodies or reset tokens.

### Explicit boundaries
- The payment ledger does not connect to a processor, charge cards, settle funds or initiate refunds.
- The application continues to use Next.js Node.js deployment on Vercel; existing integrations remain unchanged.

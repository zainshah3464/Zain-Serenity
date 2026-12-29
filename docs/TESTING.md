# Testing Guide

The repository uses Node's built-in test runner, TypeScript checks, ESLint and Playwright browser tests in GitHub Actions. CI provisions MongoDB 7 and Node.js 22 so database-backed flows can run against an isolated fixture database.

## Local validation

```bash
npm ci
npm test
npm run typecheck
npm run lint
npm run build
```

The lint command is available as a local quality tool. The existing quality workflow treats its legacy ESLint audit step as non-blocking; a green workflow therefore does not mean every legacy lint warning has been resolved.

## Test layers

### Unit tests

Current unit coverage includes:
- Booking date/guest input validation.
- Email template escaping and generated branded markup.
- Pricing and configurable add-on calculations.
- Rate-limit primitives, key/window handling and IP extraction.
- Currency formatting and other small domain helpers.
- First-party analytics path filtering, safe-property allow-listing and ID validation.
- Invoice PDF envelope and the explicit external-settlement disclaimer.

Unit tests should avoid depending on external SMTP, Cloudinary or Google OAuth accounts.

### Type and production-build checks

The workflow runs `tsc --noEmit` and creates a production Next.js build. New route handlers must use the repository's existing Next.js route-context signatures and avoid importing client-only APIs into server modules.

### Browser tests

Playwright coverage exercises public routes and important end-to-end admin/guest journeys such as protected booking creation, property-setting changes, housekeeping maintenance transitions, cancellation approval, check-in/check-out guards, review moderation, newsletter consent and safe room archival. New workflows should be added to E2E tests where database state and session roles matter.

## Test cases to add/maintain for new work

### Analytics
- Anonymous visitor has no persisted event before analytics consent.
- Accepting consent starts a session and records public page events.
- Admin/API/private paths and query strings are rejected.
- Invalid IDs, event names and unsafe property keys are rejected.
- Rate limits and TTL timestamps are applied.
- Aggregations return an empty, stable response for a new installation.

### Email delivery
- Successful SMTP delivery is recorded as sent with a message ID.
- Missing SMTP settings and provider errors become failed logs.
- Email bodies and reset tokens are never stored.
- Contact email retains reply-to behaviour.
- A notification delivery failure does not roll back a persisted enquiry or reservation lifecycle action.

### Booking conversations
- Guest A cannot read or send messages on Guest B's booking.
- Admin can read and reply to an authorized booking.
- Empty/oversized messages and request floods are rejected.
- Read timestamps update only for the counterpart's unread messages.
- Notification failure does not erase the stored conversation message.

### Invoice and payment ledger
- Guest can download only their own invoice; admin can download any valid booking invoice.
- Invalid/nonexistent booking IDs return safe errors.
- PDF uses the saved booking price snapshot and configured currency.
- Payment amount cannot exceed the outstanding due amount.
- Refund record cannot exceed net recorded paid balance.
- Concurrent compare-and-set updates return a conflict rather than overwrite another transaction.
- Invoice clearly distinguishes recorded entries from processor settlement.

### PWA
- Manifest route returns valid metadata and existing icons.
- Service worker installs without a missing static asset.
- Public pages may be cached.
- Auth, account, booking, admin, payment, messaging and API responses are not cached.

## CI workflow

The authoritative workflow is `.github/workflows/quality.yml`. It runs on pushes and pull requests targeting main, with npm install, unit tests, TypeScript, dependency audit, production build and Playwright checks. Inspect the specific run's job summaries and logs rather than assuming that a green aggregate status validates an external service that CI cannot access.

## Release evidence

Record the commit SHA, CI run link, test suite result, known environment-only checks and any external SMTP/Cloudinary/OAuth test results in the pull request. Do not claim a production environment has been verified unless it was actually deployed and exercised.


## Engineering regression additions

The suite now includes checkout retry/deduplication, offline payment request idempotency and concurrent balance conflicts, gallery delete failure-state retention, verify-user input validation, lazy room-viewer initialization, and a mocked database reconnect/reuse test.

Operational idempotency index installation is run in CI before E2E fixture seeding. Deployments must run `npm run ensure:operational-indexes` against the target database before serving the updated routes; see `docs/OPERATIONAL-IDEMPOTENCY.md`.

The repository still installs Playwright transiently in CI and does not yet declare a locked local Playwright development dependency. Local `npm ci` reproducibility for E2E therefore remains an explicit follow-up until a genuine npm-generated lockfile update is available.

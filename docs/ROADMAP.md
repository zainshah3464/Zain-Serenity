# Product Roadmap

This roadmap separates implementation already present on the current command-center branch from work that remains a deliberate product boundary or needs deployment-specific validation.

## Implemented in the current change set

- First-party analytics event collection with opt-in consent, visitor/session summaries, event filtering and admin overview.
- Analytics, visitor and report workspaces, including CSV report export.
- Transactional email status auditing and an email activity page.
- Booking-specific messaging, role-scoped read/send endpoints and notifications.
- Guest and admin booking detail views.
- Authenticated PDF invoice downloads.
- Admin offline payment ledger with optimistic concurrency checks.
- PWA manifest, service worker, public-page offline fallback and private-route exclusions.
- Expanded technical docs, system diagrams, handbook PDF and attribution updates.

These items are implemented in the pull-request branch. They still require the normal type/build/browser test gates and environment-specific SMTP/PWA acceptance before a production release claim.

## Next priorities

### P0 — release assurance
- Finish typecheck/build/E2E fixes identified by CI.
- Add end-to-end authorization tests for cross-guest message and invoice access.
- Add analytics consent accept/revoke E2E tests and verify no event persistence without consent.
- Validate email failure and success states using an isolated SMTP test account.
- Verify invoice PDF with a PDF reader and test zero-decimal/two-decimal currencies.
- Confirm service-worker cache excludes private routes after a login/booking session.

### P1 — operations maturity
- Add an explicit message unread-count badge to the admin sidebar and guest booking cards.
- Add paginated message history and an efficient conversation list for high-volume installations.
- Add booking-level payment ledger filters and CSV export by date range.
- Add a safe email retry action with idempotency and attempt limits.
- Add a consent audit/retention review workflow and visitor-data deletion tool.
- Add property-specific notification preferences and email template preview.

### P2 — product polish
- Audit keyboard navigation, focus handling and reduced-motion support across all admin pages.
- Improve analytics comparisons and conversion funnel visualizations.
- Add richer PDF styling, line-item breakdowns and optional property logo when verified asset dimensions are available.
- Improve accessibility and install-prompt guidance for mobile devices.
- Add performance budgets for hero video, image delivery, JavaScript and font loading.

## Out of scope unless approved

- A payment gateway, card capture, payment vault or automated refund provider.
- Multi-tenant SaaS, subscription billing, organization/workspace provisioning.
- A Cloudflare Worker migration or replacement deployment target.
- New paid analytics, CRM, channel manager, OTA or booking engine integrations.

## Release definition of done

A change is complete only when its route handlers validate ownership and roles, durable data has a model/index plan, sensitive responses are shaped intentionally, tests cover failure and concurrency paths, docs reflect actual behaviour and the Vercel Node.js preview has been exercised. A green unit suite alone is not a complete production release.

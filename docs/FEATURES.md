# Feature Catalogue

## Guest experience

- Responsive hospitality homepage, property story, gallery, contact and room discovery.
- Room detail, amenities, gallery, availability dates and configurable add-on services.
- Authentication through credentials and optional Google OAuth, email verification and password-reset flows.
- Reservation creation using server-side rates and price snapshots.
- Guest booking history with lifecycle status and cancellation request status.
- Dedicated booking details view with stay information, totals and PDF invoice.
- Printable reservation voucher for eligible confirmed/checked-in/out reservations.
- Booking-specific private conversation with the property team.
- Room review submission with admin moderation.
- Contact form with persisted enquiry and an SMTP notification attempt.
- Newsletter sign-up with explicit opt-in and consent timestamp.
- Privacy, terms and cookie preference pages.

## Property operations

- Admin dashboard and reservation lifecycle workflow.
- Room, room media, property gallery and property-setting administration.
- Property-local timezone and configured check-in/check-out boundaries.
- Housekeeping tasks, assignees, due dates, inspections and maintenance availability blocks.
- Cancellation request approval and rejection.
- Enquiry inbox with status/follow-up management.
- User administration and review moderation.
- Administrative activity history.
- Booking detail workspace with guest and room record, price snapshot, ledger and conversation.
- Booking inbox grouped by reservation.
- Invoice PDF download from the guest and admin interfaces.
- Offline payment ledger for manual payments and external refunds.
- Email Activity page for SMTP delivery status and failures.

## Analytics and reporting

- Pseudonymous visitor ID and tab session ID.
- 30-minute session inactivity boundary.
- Page views, page-exit engagement duration and custom business events.
- Safe, allow-listed event properties and path sanitization.
- Device/browser/OS classification and referral-origin summary.
- Admin traffic trend, top pages, traffic sources, devices and event mix.
- Recent pseudonymous visitor/session explorer.
- Booking and payment-ledger operational reports with CSV output.

## Progressive web app

- Web app manifest, app icons, service-worker registration and installability metadata.
- Safe static asset cache and a generic offline fallback explanation.
- Rendered HTML is not cached, avoiding personalized navigation/session content.
- No private route/API response caching.

## Developer showcase

- MIT license.
- TypeScript codebase and modern App Router structure.
- Reusable Mongoose domain models and route handlers.
- API reference, architecture diagrams, handbook PDF and contributor guides.
- Automated unit, type, build and Playwright checks.

## Important capability boundaries

- There is no external payment gateway, card tokenization, capture, reconciliation or automated refund processor.
- The first-party analytics engine is pseudonymous and consent-based, not user-level identity surveillance.
- PWA offline mode does not support offline reservation creation or offline admin work.
- The product represents one property per installation. It is not a multi-tenant SaaS workspace.
- The default property content is fictional and must not be presented as real-world claims.

# Zain's Serenity — Hospitality Website & Operations Template

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16.5.1-black)](https://nextjs.org/)
[![Node.js](https://img.shields.io/badge/Runtime-Node.js-339933)](https://nodejs.org/)

> **Single-property hospitality demo and MIT template.** Zain's Serenity is a fictional property used to demonstrate a polished guest website and a practical hotel/guesthouse operations workspace. It is not an operating hotel, resort or guesthouse. Property history, awards, facilities, reviews, prices, location, policies and contact details are illustrative placeholders and must be replaced with verified client information before real-world use.

## Project ownership and repositories

- **Project author / developer:** [Zain Shah](https://github.com/zainshah3464)
- **Maintained by:** [Ceylivo Studio](https://github.com/ceylivo)
- **Development repository:** [ceylivo/Zain-Serenity-single-vendor](https://github.com/ceylivo/Zain-Serenity-single-vendor)
- **Personal portfolio mirror:** [zainshah3464/Zain-Serenity](https://github.com/zainshah3464/Zain-Serenity)
- **License:** MIT — see [LICENSE](./LICENSE)

Clone the personal portfolio showcase:

```bash
git clone https://github.com/zainshah3464/Zain-Serenity.git
cd Zain-Serenity
npm ci
```

This is a **single-property client showcase/template**, not a multi-tenant SaaS platform. Each installation is designed for one property, one set of branding/settings, and its own database.

## Documentation

The `docs/` directory contains a complete engineering and product guide, including a detailed API reference, architecture diagrams, database model notes, security guidance, deployment instructions, tests, contributors' guide, roadmap and PDF handbook.

Start here: **[Documentation index](./docs/README.md)**

| Guide | Description |
| --- | --- |
| [Product](./docs/PRODUCT.md) | Product intent, users and scope |
| [Features](./docs/FEATURES.md) | Guest, admin, analytics, email and PWA capabilities |
| [Architecture](./docs/ARCHITECTURE.md) | App layers and request/data flow |
| [API reference](./docs/API-REFERENCE.md) | Route handlers and access boundaries |
| [Database](./docs/DATABASE.md) | Mongoose entities, indexes and retention |
| [Deployment](./docs/DEPLOYMENT.md) | Vercel / Node.js setup |
| [Security](./docs/SECURITY.md) | Authentication, data protection and operational practices |
| [Analytics](./docs/ANALYTICS.md) | First-party consent, sessions and events |
| [Testing](./docs/TESTING.md) | Unit, type, build and browser tests |
| [Developer guide](./docs/DEVELOPER-GUIDE.md) | Repository and implementation conventions |
| [Contributing](./docs/CONTRIBUTING.md) / [Code of Conduct](./docs/CODE-OF-CONDUCT.md) | Community standards |
| [Troubleshooting](./docs/TROUBLESHOOTING.md) / [FAQ](./docs/FAQ.md) | Support and common questions |
| [Changelog](./docs/CHANGELOG.md) / [Roadmap](./docs/ROADMAP.md) | Release history and priorities |

Visual references: [System architecture SVG](./docs/system-architecture.svg) · [Booking lifecycle SVG](./docs/booking-lifecycle.svg) · [Analytics flow SVG](./docs/analytics-data-flow.svg) · [Project handbook PDF](./docs/PROJECT-HANDBOOK.pdf)

## STILL / SOLA design system

The public and admin interfaces use the approved STILL identity and SOLA palette. See [the application design system](./docs/STILL-SOLA-DESIGN-SYSTEM.md) for brand tokens, typography, theme behavior, motion rules and asset paths.

## Product capabilities

### Guest experience
- Responsive landing page, property story, room catalogue, galleries and room detail pages.
- Date-based reservation requests with server-side room pricing, configurable tax and optional services.
- Account registration, email verification, sign-in and password reset.
- Guest booking history, cancellation requests, status updates and reservation vouchers.
- Dedicated reservation detail page, downloadable PDF invoice and booking-scoped conversation.
- Contact enquiry form, reviews with property moderation and explicit newsletter opt-in.
- Privacy, terms and browser cookie-preference pages.

### Property administration
- Reservation dashboard, lifecycle actions and detailed booking workspace.
- Room, gallery and property settings management.
- Property time-zone aware stay dates and configured check-in/check-out rules.
- Housekeeping assignments, due dates, inspections and maintenance availability blocking.
- Cancellation requests, review moderation, enquiry inbox and staff activity history.
- Booking Inbox with per-reservation conversations.
- Payment ledger for staff-recorded offline transactions.
- Email Activity page for sent/failed transactional SMTP attempts.
- Analytics, Visitors and Reports pages with CSV export.
- Demo walkthrough and optional read-only administrative mode.

### First-party analytics
- Optional analytics consent before first-party events are stored.
- Pseudonymous browser visitor and tab session IDs.
- Page views, page exits, booking funnel and custom business events.
- Device/browser/OS classification, referral origin and aggregate session summaries.
- Admin dashboards for visitors, top pages, traffic trends, event mix and booking signals.
- Query strings, admin/API paths and unsafe custom properties are excluded; raw IP addresses are not stored in analytics event records.

### Messaging, invoices and payments
- Messages are stored against a reservation and readable by its guest or an admin.
- Guest and admin can download an authorized PDF invoice.
- Admin can record cash, bank-transfer, externally recorded terminal payments and externally issued refunds.
- Email delivery attempts have their own audit record; message bodies and reset tokens are not stored in the email log.

**Payment limitation:** There is no payment gateway, card tokenization, automatic refund, payout or reconciliation integration. The ledger is an operational record of transactions performed elsewhere. It must not be represented as proof of processor settlement.

### Progressive web app
- Web manifest, application icon metadata and service-worker registration.
- Safe static assets and a generic offline fallback page are cached; rendered HTML is not cached to avoid retaining personalized session UI.
- Offline fallback page when a page cannot be reached.
- Auth, account, booking, payment, messaging, admin and API routes are intentionally excluded from offline caching.

## Technology

- Next.js 16.5.1 App Router, React 19, TypeScript
- Tailwind CSS 4, Framer Motion, Lucide React, Recharts
- MongoDB + Mongoose, NextAuth.js 4
- Node.js runtime and Vercel deployment
- Existing Cloudinary media uploads and Nodemailer SMTP
- Optional Google OAuth and GA4 after consent
- Local PDF generation; no added PDF service/provider

## Requirements and local setup

- Node.js 20.9+ (CI uses Node.js 22)
- npm
- MongoDB connection string
- Optional SMTP, OAuth, Cloudinary and GA4 credentials depending on enabled features

Copy `.env.example` to `.env.local` and configure server-only secrets:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<database>
NEXTAUTH_SECRET=<long-random-secret>
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Optional Google sign-in
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Optional Gmail-compatible SMTP
EMAIL_USER=
EMAIL_PASS=

# Optional Cloudinary uploads
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Optional GA4 (analytics consent is still required)
NEXT_PUBLIC_GA_ID=

# One-time administrator bootstrap
BOOTSTRAP_ADMIN_NAME=
BOOTSTRAP_ADMIN_EMAIL=
BOOTSTRAP_ADMIN_PASSWORD=

# Optional read-only showcase mode
DEMO_READ_ONLY=false
NEXT_PUBLIC_DEMO_READ_ONLY=false

# Optional initial administrator bootstrap
BOOTSTRAP_ADMIN_NAME=
BOOTSTRAP_ADMIN_EMAIL=
BOOTSTRAP_ADMIN_PASSWORD=

# Optional read-only client demonstration mode
DEMO_READ_ONLY=false
```

Generate a strong secret using `openssl rand -base64 32`. Never commit credentials or put private credentials in a `NEXT_PUBLIC_*` variable.

For a fresh disposable demo database:

```bash
npm run seed:demo
npm run create-admin
npm run dev
```

The demo seed inserts fictional content into empty collections only. The admin bootstrap script refuses to create a second admin. Remove bootstrap credentials after setup.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript without emit |
| `npm test` | Run Node.js unit tests |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run seed:demo` | Seed fictional starter data into empty collections |
| `npm run create-admin` | One-time administrator bootstrap |

## Deployment

The supported hosting setup remains standard **Vercel + Node.js**. Keep the Next.js build/runtime settings; do not add Cloudflare Workers or a custom server. Configure a dedicated MongoDB database, strong NextAuth secrets, production origin, and any optional provider credentials in the Vercel environment. See [Deployment Guide](./docs/DEPLOYMENT.md).

## CI and quality

The GitHub Actions workflow runs Node.js 22, locked dependency installation, unit tests, TypeScript checks, production dependency audit, production build and Playwright browser workflows with isolated MongoDB fixtures. The existing legacy ESLint audit step is non-blocking; inspect its output separately. External OAuth, SMTP, Cloudinary and final Vercel deployment still require environment-specific acceptance tests.

```bash
npm ci
npm test
npm run typecheck
npm run lint
npm run build
```

## Adapting this template for a real property

1. Replace fictional property name, hero/story, reviews, awards, images, rooms, prices, coordinates, amenities, facilities and contact details with verified client-owned content.
2. Configure the property's currency, local timezone, tax, cancellation policy and check-in/check-out rules.
3. Use a dedicated production database and administrator; keep preview and production secrets separate.
4. Configure email sender authentication and test every booking/account notification.
5. Configure Cloudinary and verify access controls on uploads.
6. Review analytics consent, privacy and data-retention requirements for the property's actual jurisdiction.
7. Establish real operational procedures for cancellations, housekeeping, payments and external refunds.
8. Set up backups, restore tests, monitoring and incident handling.
9. Run the full test suite and validate the production Vercel preview.

## Important engineering notes

- Browser-supplied totals are ignored; server-side pricing is authoritative.
- Booking creation uses an atomic per-room lease and overlap validation. This reduces simultaneous double-booking races but does not replace a durable inventory transaction design for high-volume use.
- Application rate limiting should complement network-layer abuse protection.
- The first-party analytics engine is pseudonymous, consent-based measurement, not identity surveillance.
- Email logs store delivery metadata and safe error summaries, not email contents or authentication links.
- PWA caching intentionally excludes private business data.
- Payment ledger entries describe manually recorded offline/external transactions only.

## Credits

Created by **Zain Shah** and maintained by **Ceylivo Studio** as an independent software development portfolio and hospitality template project.

## License

MIT. See [LICENSE](./LICENSE).

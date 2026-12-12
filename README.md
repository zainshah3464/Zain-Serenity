# Zain's Serenity — Hospitality Website Demo

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

> **Portfolio project / demonstration template.** Zain's Serenity is a fictional sample property used to demonstrate a single-property hospitality website and booking-management experience. It is not an operating hotel, resort, or guesthouse. Property history, awards, facilities, reviews, prices, location details, and guest-facing claims are illustrative placeholders and must be replaced with verified client information before real-world use.

## Repository

- **Maintained by:** Ceylivo Studio (single-property hospitality showcase)
- **Showcase repository:** [zainshah3464/Zain-Serenity](https://github.com/zainshah3464/Zain-Serenity)
- **License:** MIT

Clone the showcase repository to work with the portfolio-ready single-property version:

```bash
git clone https://github.com/zainshah3464/Zain-Serenity.git
cd Zain-Serenity
```

This is a **single-property client-demo / portfolio template**, not a multi-tenant SaaS product. Each client deployment is intended for one property with its own branding, content, environment, and database.

## Features

### Guest experience
- Responsive landing page, property story, gallery, and contact form.
- Room catalogue and detail pages with galleries, amenities, ratings, and optional 3D room viewer.
- Date-based room search and reservation requests, with server-priced optional services such as breakfast, parking, and airport transfers.
- Guest cancellation requests with admin review, atomic approval/decline, and optional guest/property email notifications.
- Email/password authentication, email verification, Google OAuth, and password reset.
- Guest booking history, verified-stay room reviews with admin moderation before public display, and printable booking vouchers for confirmed reservations.

### Property administration
- Admin dashboard with booking and room insights.
- Room and gallery management, including Cloudinary-backed image uploads.
- Property settings for contact details, configurable social profiles, tax rate, currency, property time zone, configured check-in/check-out times, arrival instructions, cancellation policy, and optional paid add-on services. Check-in and check-out transitions enforce the configured local property times.
- Booking lifecycle management (pending expiry, confirmation, check-in, check-out and no-show), property-local stay-time validation, CSV exports, guest/user administration with reservation-history protection, and housekeeping with due dates, assignees, overdue visibility and maintenance availability blocking.
- Enquiry inbox with follow-up statuses and internal notes, persistent contact submissions, newsletter registration with explicit opt-in and consent timestamps, and an administrative activity history.
- Editable homepage hero and About introduction/timeline, property-local time-zone settings, and a guided demo workspace with an optional read-only switch.
- Optional Google Analytics 4 integration with opt-in consent, browser preference controls, consent revocation, and client-side route tracking when configured.
- Public `/api/health` readiness endpoint with a MongoDB ping, response timing, no-cache headers, and a generic degraded response that does not expose internal error details.

## Technology

- Next.js 16, React 19, TypeScript 5
- Tailwind CSS 4, Framer Motion, Lucide React
- MongoDB + Mongoose, NextAuth.js 4
- Nodemailer with a branded image-backed email header (`public/images/email-header.png`), Cloudinary, Google Analytics 4
- Three.js / React Three Fiber for the optional 3D room experience

## Requirements

- Node.js 20.9 or newer (CI uses Node.js 22)
- npm
- MongoDB connection string
- Optional: Google OAuth credentials, Gmail SMTP/app password, Cloudinary account, Google Analytics measurement ID

## Vercel deployment

This repository remains a standard Next.js application for deployment on **Vercel with the Node.js runtime**. No Cloudflare adapter, Worker runtime, or alternate hosting platform is required.

1. Import this GitHub repository into Vercel and keep the detected Next.js framework settings.
2. Use the repository's Node.js-compatible Next.js build: `npm run build`. Do not override the output directory or add a custom server.
3. Configure the production environment variables listed below in Vercel Project Settings. At minimum, configure `MONGODB_URI`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, and `NEXT_PUBLIC_BASE_URL`; configure Google OAuth, SMTP, Cloudinary, and analytics values only when those integrations are enabled.
4. Set `NEXTAUTH_URL` and `NEXT_PUBLIC_BASE_URL` to the final HTTPS deployment domain, and add the matching Google OAuth callback URL if Google sign-in is enabled.
5. Deploy through Vercel's normal Git integration. Preview deployments can use separate preview environment variables and a non-production database.

The application uses MongoDB through Mongoose. Ensure the MongoDB provider allows connections from the deployed application and use a dedicated production database. Never commit credentials or copy production secrets into preview environments.

## Local setup

Install the locked dependency versions:

```bash
npm ci
```

Copy `.env.example` to `.env.local` in the project root and fill in the required values:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<database>
NEXTAUTH_SECRET=<long-random-secret>
NEXTAUTH_URL=http://localhost:3000

# Optional Google sign-in
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Optional Gmail SMTP
EMAIL_USER=
EMAIL_PASS=

# Optional Cloudinary uploads
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Optional Google Analytics 4
NEXT_PUBLIC_GA_ID=

# Public origin used in email links
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Optional initial administrator bootstrap
BOOTSTRAP_ADMIN_NAME=
BOOTSTRAP_ADMIN_EMAIL=
BOOTSTRAP_ADMIN_PASSWORD=

# Optional read-only client demonstration mode
DEMO_READ_ONLY=false
```

Generate a strong secret with `openssl rand -base64 32`. Never commit real credentials.

For a fresh demo database, run `npm run seed:demo`. This seeds fictional sample rooms, property settings, a confirmed booking with a sample cancellation request, a housekeeping task and a contact enquiry only when the corresponding collections are empty. No reusable demo password is created. Create the first administrator once with `npm run create-admin`; the script refuses to run if an administrator already exists. Remove the bootstrap credentials from your environment after setup.

Set both `DEMO_READ_ONLY=true` and `NEXT_PUBLIC_DEMO_READ_ONLY=true` in the deployment environment to block all mutating `/api/admin/*` requests and show a read-only banner while presenting the demo. This does not disable guest reservation requests.

**Payment limitation:** This template does not include a payment gateway, automatic refunds or payment reconciliation. Do not represent a reservation as paid or accept real payments until a property-specific payment workflow is implemented and verified.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript without emitting files |
| `npm test` | Run the Node.js unit tests |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run seed:demo` | Insert fictional starter rooms, a sample reservation, housekeeping task and enquiry into empty collections |
| `npm run create-admin` | Create the first administrator once using bootstrap environment values |

## CI checks

The GitHub Actions workflow in `.github/workflows/quality.yml` runs on pushes and pull requests targeting this repository's `main` branch. It installs locked dependencies, runs unit tests and TypeScript checks, performs a non-blocking legacy ESLint audit, audits production dependencies, creates a production build, seeds isolated MongoDB 7 fixtures, and runs Playwright browser smoke and admin/guest workflow tests using Node.js 22.

The automated suite covers booking-input/date validation, authentication-token hashing, configurable booking-price calculations, shared rate-limit key/window behavior, trusted proxy IP parsing, and branded email rendering/escaping. Playwright browser tests cover public routes and health/robots responses, anonymous booking protection, property settings and social links, housekeeping maintenance/audit events, cancellation approval, check-in/check-out guards, review moderation, newsletter and cookie consent, safe room archival, room validation, and active-booking lock conflicts. OAuth, SMTP delivery, Cloudinary uploads, and the final Vercel deployment still require environment-specific acceptance tests.

## Before adapting this for a real property

1. Replace the fictional name, story, imagery, room descriptions, amenities, prices, location, map coordinates, policies, and contact details.
2. Replace sample testimonials only with reviews collected with the property's consent.
3. Configure a dedicated production MongoDB database, NextAuth secret, OAuth application, email sender, Cloudinary account, and canonical public URL.
4. Configure an administrator account securely; never expose admin credentials or seed passwords in source control.
5. Review booking, cancellation, tax, currency, occupancy, and local consumer-protection requirements. Tax rate and currency are configurable in Property Settings; configure them to the property's actual tax and fee rules. The unique review index may require deduplicating existing duplicate user/room reviews before first deployment.
6. Configure edge/WAF protection for volumetric abuse. Application-level rate limits are shared through MongoDB, but should complement rather than replace network-layer controls.
7. Configure housekeeping assignees and SMTP delivery, and establish a real staff process for task updates and inspections. Cancellation requests are reviewed by an administrator; this demo has no payment processor or refund ledger, so approval changes booking status but does not move money. Do not accept prepaid bookings until a payment/refund provider and reconciliation process are integrated.
8. Run lint, typecheck, unit tests, production build, and end-to-end booking/authentication tests in the target environment.
9. Configure automated database backups, external uptime checks against `/api/health`, production error reporting, data-retention rules and an incident process. Have the sample privacy and terms content reviewed for the property's actual jurisdiction before launch.

## Important implementation notes

- Booking totals are calculated from the room's server-side rate; browser-supplied totals are ignored.
- Booking creation takes a short-lived, atomic per-room MongoDB lease before checking overlaps and inserting a reservation. The lease is released after the request and expires automatically after two minutes if the process stops unexpectedly. This reduces ordinary simultaneous booking races, but it is not a substitute for a durable inventory/transaction design under high concurrency.
- Authentication, booking, registration, password-reset, and contact throttles use hashed MongoDB fixed-window counters shared across application instances. Keep edge/WAF protection in front of the application for volumetric abuse; database-backed application limits do not replace network-layer controls.
- `.npmrc` enables legacy peer resolution because NextAuth v4 advertises Nodemailer 7 as an optional peer for its unused Email provider; this app uses Credentials/Google providers and calls Nodemailer 10 directly for SMTP.
- Optional integrations require their corresponding environment variables.
- Never present demo content as real property marketing or imply that this fictional property exists.

## License

MIT. See [LICENSE](./LICENSE).

## Credits

Created as a software development portfolio project. The property and all operational details shown in the demo are illustrative content only.

# Deployment Guide — Vercel / Node.js

The supported deployment model remains a standard Next.js application running on Node.js through Vercel. Do not add a Cloudflare Worker adapter, edge database runtime or alternate custom server for this template.

## Requirements

- Node.js 20.9+; CI currently uses Node.js 22.
- npm and the committed lockfile.
- MongoDB database and connection string.
- A strong NextAuth secret and canonical HTTPS origin for production.
- Optional existing services: Gmail-compatible SMTP, Google OAuth, Cloudinary, optional GA4.

## Local setup

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Fill required variables before starting. Generate a high-entropy secret with `openssl rand -base64 32`. Never place real credentials in source control or expose server secrets through `NEXT_PUBLIC_*` variables.

## Environment configuration

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `NEXTAUTH_SECRET` | Yes | Session/JWT signing and keyed analytics IP hashing |
| `NEXTAUTH_URL` | Production | Canonical NextAuth URL |
| `NEXT_PUBLIC_BASE_URL` | Recommended | Absolute URLs in transactional email templates |
| `EMAIL_USER`, `EMAIL_PASS` | For SMTP | Existing Nodemailer sender credentials |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional | Google sign-in |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | For uploads | Existing Cloudinary media uploads |
| `NEXT_PUBLIC_GA_ID` | Optional | GA4 measurement ID; analytics consent still applies |
| `BOOTSTRAP_ADMIN_NAME`, `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD` | Bootstrap only | One-time admin setup values |
| `DEMO_READ_ONLY` | Optional | Server-side read-only demo mode |
| `NEXT_PUBLIC_DEMO_READ_ONLY` | Optional | Matching public demo banner state |

Use the repository's `.env.example` as the source of exact names and comments.

## First administrator

For a new isolated database, set one-time bootstrap values and run:

```bash
npm run create-admin
```

The script refuses to create a second administrator. Remove the bootstrap password from local/Vercel environment after successful setup. Do not publish credentials in README, demo guides or GitHub issues.

## Optional demo seed

```bash
npm run seed:demo
```

The seed inserts fictional records into empty collections only. It does not create a public reusable admin password. Use a disposable preview database for demo data.

To present a read-only showcase, configure both `DEMO_READ_ONLY=true` and `NEXT_PUBLIC_DEMO_READ_ONLY=true`. Confirm the middleware/API write guard in the deployed version before sharing a client demo.

## Vercel deployment checklist

1. Import `ceylivo/Zain-Serenity-single-vendor` into Vercel.
2. Keep the detected Next.js framework and Node.js runtime.
3. Use `npm ci` for install and `npm run build` for the build.
4. Set environment variables separately for Development, Preview and Production.
5. Use a dedicated production MongoDB database and restrict network access appropriately.
6. Set `NEXTAUTH_URL` and `NEXT_PUBLIC_BASE_URL` to the final HTTPS domain.
7. Register Google OAuth callback URLs for the exact deployed domain if Google login is enabled.
8. Verify SMTP sender authentication and delivery; a database record is not proof that the guest received an email.
9. Verify Cloudinary upload credentials only if image uploads are enabled.
10. Confirm `/api/health`, sign-in, room discovery, booking flow, admin status changes, invoice download and email audit.
11. Configure database backups, uptime monitoring, Vercel logs, retention and incident contacts.
12. Confirm legal/privacy text and the fictional sample property's replacement content before a live client launch.

## PWA requirements

Install prompts and service workers require a secure context in production (HTTPS). The worker is same-origin. It caches static assets and a generic offline explanation page only; rendered HTML is deliberately not cached because public layouts can contain session-personalized navigation. It must not cache auth, account, booking, payment, messaging, admin or API responses.

## Operational release gate

Run unit tests, TypeScript, lint review, production build and browser tests using the target Node version. Review dependency audit findings, verify MongoDB indexes and check a preview deployment using preview credentials before promoting to production.

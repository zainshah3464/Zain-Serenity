# Troubleshooting

## MongoDB connection errors

1. Confirm `MONGODB_URI` exists in the runtime environment.
2. Verify credentials, database name, DNS and network allow-list.
3. Confirm the target MongoDB version is compatible with the installed Mongoose version.
4. Check connection limits and avoid starting a second connection in a route handler.
5. Inspect `/api/health` for its generic readiness result; internal provider details are intentionally not exposed.

Do not paste a production connection string into an issue or pull request.

## NextAuth session or callback failures

- Confirm `NEXTAUTH_SECRET` is stable between requests and strong enough for production.
- Set `NEXTAUTH_URL` to the canonical host and HTTPS scheme in production.
- Ensure Google OAuth callback URLs match the deployed host exactly.
- Check session role on the server and verify the target account's role in MongoDB.
- After changing auth providers, remove stale local cookies and sign in again.

## Email shows as failed

Open Admin → Email Activity and inspect the status, template, recipient and safe error code. Then check:
- `EMAIL_USER` and `EMAIL_PASS` are present in the server environment.
- Gmail or SMTP credentials permit the configured sender.
- Account security settings or app passwords allow SMTP.
- The deployment has access to the SMTP provider.
- Recipient addresses are valid and not blocked by the recipient domain.

Email activity records an application send attempt; it cannot prove inbox placement, read status or delivery by the recipient's mail server. Message bodies are not stored in the email audit collection.

## Analytics page has no data

- Open Cookie Preferences and explicitly accept optional analytics.
- Confirm the consent cookie is saved on the same host.
- Navigate a public page after acceptance; admin/API paths are intentionally excluded.
- Inspect browser Network requests to `POST /api/analytics/events` and check for 202, 400 or 429.
- Confirm MongoDB is reachable and the AnalyticsEvent collection can be written.
- Remember that a new visitor's event count starts at zero; no historical GA4 data is automatically imported.

Do not disable the consent check to make a dashboard appear populated.

## Visitor IDs or session counts look different

Visitor IDs are browser-local pseudonyms. Clearing local storage, changing browser/device or using private browsing creates a new visitor. Sessions use a tab-scoped ID and expire after roughly 30 minutes of inactivity. The counts are not authenticated user totals or cross-device identities.

## Booking cannot be created

- Confirm the guest is signed in.
- Confirm selected room is active and capacity is sufficient.
- Check date order, property-local cutoff and configured check-in/out rules.
- Confirm room availability and absence of an active booking lease conflict.
- Read the API validation response and check the admin room status.
- Never adjust the client total to bypass a server-side validation error.

## Concurrent booking / room locked response

A short-lived atomic lease prevents two requests from simultaneously taking the same room. Retry after the in-flight request finishes. If a lease was abandoned after a process interruption, it expires automatically. Do not manually remove lock fields in production without verifying no booking request is still running.

## Invoice PDF does not open

- Confirm the session belongs to the booking owner or admin.
- Confirm the booking exists and has a valid MongoDB ObjectId.
- Check response content type is `application/pdf`, not a JSON error.
- Use a current PDF reader; re-download after correcting a permissions or browser-extension issue.
- The invoice is a generated record of pricing/payment ledger data, not proof of processor settlement.

## Admin Payments page does not show recorded amount

- Ensure the payment request returned success and refresh.
- Check Admin Audit History for the matching `payment.transaction_recorded` event.
- The booking must still be eligible for manual ledger entries.
- Refund entries cannot exceed the net amount recorded paid.
- A record is not synchronized to a bank account or payment provider.

## PWA offline page appears

The worker uses network-first public navigation. A public page is cached after it has been visited successfully without query strings. Booking/account/admin/API paths intentionally remain online-only. Use a connection to return to protected operations. In DevTools → Application → Service Workers, unregister the worker only when troubleshooting stale local cache behaviour.

## Build or dependency installation fails

- Use Node.js 22 to match CI.
- Run `npm ci`, not an unconstrained `npm install`, to respect the lockfile.
- Remove a stale local `.next` build folder before retrying.
- Check the failing workflow job log rather than relying only on the overall run status.
- Avoid upgrading Next.js, React, Mongoose or NextAuth independently without reviewing compatibility and regression tests.

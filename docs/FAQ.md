# Frequently Asked Questions

## Is this a SaaS product?

No. It is a single-property hospitality website and operations demo intended for developer portfolio presentation, client demonstrations and MIT-licensed adaptation. Each deployment belongs to one property and its own database.

## Which stack does it use?

Next.js 16.5.1, React 19, TypeScript, Tailwind CSS 4, MongoDB/Mongoose, NextAuth.js 4, Node.js and Vercel. Existing media and email integrations use Cloudinary and Nodemailer.

## Has hosting been changed?

No. It remains a standard Next.js Node.js application for Vercel. There is no Cloudflare Worker conversion.

## Does the new payment page charge a card?

No. It records offline payment information entered by an administrator, such as cash or a bank transfer. No card is charged.

## Does the payment page issue refunds?

No. A refund ledger entry records an external refund that staff have already arranged. It does not send money or contact a payment provider.

## Are invoices generated on a third-party service?

No. A small server-side PDF generator creates a PDF response inside the app. The invoice is available only to the booking owner or an admin.

## Does it collect visitor analytics without consent?

The first-party event collector is designed to store browser analytics only after the visitor accepts optional analytics cookies. Essential sign-in/security cookies are separate. Optional GA4 is also consent-gated. Validate the deployed cookie UX and applicable jurisdiction before using it with real guests.

## Can administrators view visitors by their real identity or IP?

No. The visitor workspace displays pseudonymous visitor/session identifiers and aggregate behaviour. Raw IP addresses are not included in the analytics event documents. The tool is not a cross-device identity or person-tracking system.

## Are booking messages private?

Messages are scoped to a booking. A signed-in customer can access only their booking; admins can access bookings through protected admin routes. Do not share reservation links or screenshots containing personal information.

## Are message bodies stored in email logs?

No. Email logs record delivery metadata and safe error summaries. The booking conversation stores the message body in its own collection.

## What if SMTP is not configured?

The application can still save the enquiry or reservation action where that workflow permits it. An attempted tracked SMTP delivery is marked failed with a safe configuration error. Check the Email Activity page and deployment environment variables.

## Does the service worker cache my booking information?

No. Private account, booking, admin and API routes are excluded. Offline mode is intended for public pages that were previously viewed and an offline fallback explanation.

## Can I replace the sample property name and content?

Yes. Update Property Settings, room/gallery records, public marketing content, images, metadata, policies, mail branding and domain settings. Review all fictional history, awards, testimonials, map coordinates and contact details before showing it as a real property.

## Is the project MIT licensed?

Yes. Preserve the MIT license file when adapting or distributing the template. See the repository root `LICENSE`.

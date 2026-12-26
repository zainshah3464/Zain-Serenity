import "@/app/shared/legal.global.css";
import type { Metadata } from "next";
import styles from "./legal.module.css";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy information for the Zain's Serenity single-property hospitality website demonstration.",
};

export default function PrivacyPage() {
  return (
    <article
      className={`${styles.page} legal-page legal-copy page-shell still-legal-page`}
      data-sola-screen="privacy"
    >
      <header className="still-legal-heading">
        <p className="eyebrow">LEGAL / GUEST INFORMATION</p>
        <h1>
          Privacy
          <br />
          <em>policy.</em>
        </h1>
        <p className="legal-intro">
          This page is a privacy-policy template for a software demonstration.
          Before a live launch, the property operator must replace illustrative
          details with its verified legal identity, contact information,
          applicable jurisdiction and actual processing practices.
        </p>
      </header>

      <div className="legal-note" role="note">
        <strong>Demonstration notice.</strong> Zain&apos;s Serenity is a
        single-property showcase. Sample property details and content are
        illustrative. This page does not claim that a real hotel operator has
        adopted these practices.
      </div>

      <div className="legal-sections">
        <section id="who-operates-this-website">
          <h2>Who operates this website</h2>
          <p>
            Before launch, identify the person or organization responsible for
            the property, website and guest information. Add its legal name,
            business address, privacy contact and the effective date of this
            notice. Ceylivo Studio is credited as the software studio; that
            credit does not by itself identify the property operator or data
            controller.
          </p>
        </section>

        <section id="information-that-may-be-collected">
          <h2>Information that may be collected</h2>
          <p>
            Depending on the features enabled, the application can process
            account name and email, authentication and verification records,
            reservation dates and guest counts, room and price snapshots,
            special requests, booking conversations, contact enquiries,
            newsletter email addresses, manually recorded payment information
            and technical security logs. Do not enter real personal information
            into a public demonstration environment.
          </p>
        </section>

        <section id="how-information-is-used">
          <h2>How information is used</h2>
          <p>
            Information may be used to create and secure guest accounts,
            respond to enquiries, receive and manage reservation requests,
            communicate about a reservation, record property operations, send
            requested transactional messages, prevent abuse and maintain the
            application. The live operator must document the actual purposes
            and lawful basis for each processing activity.
          </p>
        </section>

        <section id="essential-cookies-and-analytics">
          <h2>Essential cookies and analytics</h2>
          <p>
            Essential application storage supports sign-in, security and core
            functionality. Optional analytics measurement is separate and is
            controlled through Cookie Preferences. The deployed operator must
            verify the actual analytics configuration, cookie names and
            lifetimes, consent defaults and applicable requirements for its
            visitors.
          </p>
          <p>
            Visitors can revisit Cookie Preferences to update their optional
            analytics choice. A deployment should not load optional measurement
            before the required consent is recorded.
          </p>
        </section>

        <section id="hosting-and-service-providers">
          <h2>Hosting and service providers</h2>
          <p>
            A deployment of this codebase may use Vercel hosting, MongoDB
            database hosting, Cloudinary media storage, an SMTP email provider
            and optional Google Analytics. The operator must list only the
            providers actually configured, describe their roles, review their
            terms and document any relevant international transfers or
            subprocessors.
          </p>
        </section>

        <section id="retention-and-security">
          <h2>Retention and security</h2>
          <p>
            The live operator should retain personal information only for
            periods genuinely required for property operations, legal
            obligations and security. Define deletion and retention schedules
            for accounts, reservations, messages, enquiries, logs and
            newsletter subscriptions. The application includes access controls
            and security measures, but no website can promise absolute
            security; deployment configuration, backups, access reviews and
            incident handling remain the operator&apos;s responsibility.
          </p>
        </section>

        <section id="your-choices-and-requests">
          <h2>Your choices and requests</h2>
          <p>
            Depending on applicable law, a person may be able to request access
            to, correction of or deletion of personal information, object to
            certain processing, withdraw consent or unsubscribe from optional
            communications. Add a monitored privacy contact and a clear request
            process before launch. Some records may need to be retained where a
            legal obligation applies.
          </p>
        </section>

        <section id="contact-and-policy-updates">
          <h2>Contact and policy updates</h2>
          <p>
            Replace this paragraph with the verified privacy contact for the
            property operator. Publish the effective date and explain how
            visitors will be informed of material changes. Obtain
            jurisdiction-specific legal review before using this template for
            real guests.
          </p>
        </section>
      </div>

      <a className="still-legal-cookie-link" href="/cookie-preferences">
        MANAGE COOKIE PREFERENCES
        <span aria-hidden="true"> ↗</span>
      </a>
    </article>
  );
}
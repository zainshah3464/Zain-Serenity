import "@/app/shared/legal.global.css";
import type { Metadata } from "next";
import styles from "./legal.module.css";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Template terms for the Zain's Serenity single-property hospitality website demonstration.",
};

export default function TermsPage() {
  return (
    <article
      className={`${styles.page} legal-page legal-copy page-shell still-legal-page`}
      data-sola-screen="terms"
    >
      <header className="still-legal-heading">
        <p className="eyebrow">LEGAL / GUEST INFORMATION</p>
        <h1>
          Terms of
          <br />
          <em>use.</em>
        </h1>
        <p className="legal-intro">
          These demonstration terms explain the intended website experience.
          They are not ready-made legal terms for a real property: the operator
          must add its verified legal identity, jurisdiction, confirmed guest
          policies and support details before launch.
        </p>
      </header>

      <div className="legal-note" role="note">
        <strong>Template boundary.</strong> This repository demonstrates a
        single-property booking website. Property names, example records,
        images and sample content are illustrative until replaced and verified
        by the operator.
      </div>

      <div className="legal-sections">
        <section id="about-this-website">
          <h2>About this website</h2>
          <p>
            The website presents property information, room listings, gallery
            content, contact details and guest account features. The operator
            is responsible for ensuring that descriptions, images, amenities,
            prices, availability information and policies are accurate and
            current.
          </p>
        </section>

        <section id="reservation-requests">
          <h2>Reservation requests</h2>
          <p>
            Submitting a reservation form sends a request for the selected room
            and dates. A request is not a confirmed reservation until the
            property communicates confirmation through its stated process.
            Availability can change while a guest completes a request; the
            server checks current availability when processing it.
          </p>
        </section>

        <section id="pricing-taxes-and-payment">
          <h2>Pricing, taxes and payment</h2>
          <p>
            The website displays the configured room rate, applicable
            configured taxes and selected optional services. This template does
            not process card payments through an online payment gateway. Any
            deposit, payment deadline, offline payment arrangement, refund
            process or additional charge must be stated by the property
            operator before booking.
          </p>
        </section>

        <section id="changes-and-cancellations">
          <h2>Changes and cancellations</h2>
          <p>
            Guests should use the account and contact features provided by the
            property to ask about changes or cancellation. Deadlines, charges
            and refund arrangements are determined by the verified property
            policy shown at the time of reservation. Approval of a cancellation
            request in the software does not itself move money or issue a
            payment refund.
          </p>
        </section>

        <section id="guest-accounts-and-information">
          <h2>Guest accounts and information</h2>
          <p>
            Guests should submit accurate details, keep account credentials
            private and notify the property if they believe an account has been
            accessed without permission. Administrative workspaces are
            restricted to authorized staff and must not be used by guests.
          </p>
        </section>

        <section id="acceptable-use">
          <h2>Acceptable use</h2>
          <p>
            Do not attempt to disrupt the service, bypass access controls,
            submit malicious content, misuse reservation or contact forms,
            interfere with another guest&apos;s account or access administrative
            endpoints without authorization. The operator may take
            proportionate steps to protect the service and other users.
          </p>
        </section>

        <section id="third-party-services-and-availability">
          <h2>Third-party services and availability</h2>
          <p>
            Some deployments rely on hosting, email and media services operated
            by third parties. Those services may be subject to their own terms
            and availability. The operator should identify relevant third-party
            services and explain their role in the privacy notice.
          </p>
        </section>

        <section id="operator-details-and-applicable-law">
          <h2>Operator details and applicable law</h2>
          <p>
            Before real-world use, insert the property&apos;s legal entity,
            business address, customer support contact, governing law, dispute
            process and any required consumer notices. Obtain legal review for
            the jurisdiction in which the property operates.
          </p>
        </section>
      </div>
    </article>
  );
}
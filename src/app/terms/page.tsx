import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Template terms for the Zain's Serenity single-property hospitality website demonstration.",
};

export default function TermsPage() {
  return (
    <article
      className={`page min-w-0 isolate legal-page legal-copy page-shell still-legal-page`}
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

      <nav className="legal-contents" aria-label="On this page">
        <p className="legal-contents-label">ON THIS PAGE</p>
        <div className="legal-contents-links">
            <a href="#about-this-website">About this website</a>
            <a href="#reservation-requests">Reservation requests</a>
            <a href="#pricing-taxes-and-payment">Pricing & payment</a>
            <a href="#changes-and-cancellations">Changes & cancellations</a>
            <a href="#guest-accounts-and-information">Guest accounts</a>
            <a href="#acceptable-use">Acceptable use</a>
            <a href="#third-party-services-and-availability">Third-party services</a>
            <a href="#operator-details-and-applicable-law">Operator & applicable law</a>
        </div>
      </nav>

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
      <style jsx global>{`
.still-legal-page[data-sola-screen="terms"]{
  width:min(100% - 36px,1020px);
  max-width:1020px;
  min-height:0;
  height:auto;
  margin-inline:auto;
  padding:calc(var(--header,86px) + clamp(28px,4vw,46px)) clamp(18px,4vw,54px) clamp(54px,7vw,84px)!important;
  overflow:visible;
  border:1px solid var(--st-line);
  border-radius:18px;
  background:var(--st-soft-surface);
  color:var(--st-forest-ink);
  box-shadow:var(--st-shadow-sm);
}
.still-legal-page[data-sola-screen="terms"] .still-legal-heading{
  display:grid;
  justify-items:start;
  gap:14px;
  margin:0 0 26px;
  padding:0 0 28px;
  border-bottom:1px solid var(--st-line);
}
.still-legal-page[data-sola-screen="terms"] .still-legal-heading .eyebrow{margin:0;color:var(--st-clay-coral)}
.still-legal-page[data-sola-screen="terms"] .still-legal-heading h1{
  max-width:100%;
  margin:0;
  color:var(--st-forest-ink);
  font:400 clamp(44px,6vw,72px)/.94 var(--st-serif);
  letter-spacing:-.06em;
}
.still-legal-page[data-sola-screen="terms"] .still-legal-heading h1 em{color:var(--st-clay-coral);font-weight:400}
.still-legal-page[data-sola-screen="terms"] .legal-intro{
  max-width:68ch;
  margin:0;
  color:var(--st-muted-ink);
  font-size:13px;
  line-height:1.85;
  overflow-wrap:break-word;
}
.still-legal-page[data-sola-screen="terms"] .legal-note{
  margin:0 0 22px;
  padding:15px 17px;
  border:1px solid var(--st-line);
  border-left:3px solid var(--st-clay-coral);
  border-radius:10px;
  background:var(--st-paper-muted);
  color:var(--st-muted-ink);
  font-size:11px;
  line-height:1.8;
  overflow-wrap:break-word;
}
.still-legal-page[data-sola-screen="terms"] .legal-note strong{color:var(--st-forest-ink);font-weight:600}
.still-legal-page[data-sola-screen="terms"] .legal-contents{
  display:grid;
  grid-template-columns:minmax(120px,.32fr) minmax(0,1fr);
  gap:16px 22px;
  margin:0 0 25px;
  padding:18px 0;
  border-top:1px solid var(--st-line);
  border-bottom:1px solid var(--st-line);
}
.still-legal-page[data-sola-screen="terms"] .legal-contents-label{
  margin:0;
  color:var(--st-clay-coral);
  font:8px/1.6 var(--st-mono);
  letter-spacing:.14em;
}
.still-legal-page[data-sola-screen="terms"] .legal-contents-links{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:7px 18px;
}
.still-legal-page[data-sola-screen="terms"] .legal-contents-links a{
  display:block;
  min-width:0;
  color:var(--st-muted-ink);
  font-size:11px;
  line-height:1.55;
  overflow-wrap:break-word;
  text-decoration:underline;
  text-decoration-color:transparent;
  text-underline-offset:3px;
  transition:color .18s ease,text-decoration-color .18s ease;
}
.still-legal-page[data-sola-screen="terms"] .legal-contents-links a:hover,
.still-legal-page[data-sola-screen="terms"] .legal-contents-links a:focus-visible{
  color:var(--st-clay-coral);
  text-decoration-color:currentColor;
}
.still-legal-page[data-sola-screen="terms"] .legal-sections{display:grid;gap:0;min-width:0}
.still-legal-page[data-sola-screen="terms"] .legal-sections section{
  min-width:0;
  padding:25px 0;
  border-bottom:1px solid var(--st-line);
  scroll-margin-top:calc(var(--header,86px) + 24px);
}
.still-legal-page[data-sola-screen="terms"] .legal-sections section:first-child{padding-top:8px}
.still-legal-page[data-sola-screen="terms"] .legal-sections h2{
  margin:0 0 12px;
  color:var(--st-forest-ink);
  font:400 clamp(22px,2.6vw,29px)/1.18 var(--st-serif);
  letter-spacing:-.035em;
}
.still-legal-page[data-sola-screen="terms"] .legal-sections p{
  max-width:72ch;
  margin:0 0 12px;
  color:var(--st-muted-ink);
  font-size:13px;
  line-height:1.9;
  overflow-wrap:break-word;
}
.still-legal-page[data-sola-screen="terms"] .legal-sections p:last-child{margin-bottom:0}
.still-legal-page[data-sola-screen="terms"] .legal-sections a{
  color:var(--st-clay-coral);
  text-decoration:underline;
  text-underline-offset:3px;
}
.still-legal-page[data-sola-screen="terms"] :where(a:focus-visible){
  outline:2px solid var(--st-clay-coral);
  outline-offset:3px;
}
.still-legal-page[data-sola-screen="terms"] .still-legal-cookie-link{
  display:inline-flex;
  align-items:center;
  gap:8px;
  min-height:44px;
  margin-top:24px;
  color:var(--st-forest-ink);
  font:8px var(--st-mono);
  letter-spacing:.1em;
  text-decoration:underline;
  text-decoration-color:var(--st-line);
  text-underline-offset:4px;
}
@media(max-width:767px){
  .still-legal-page[data-sola-screen="terms"]{
    width:calc(100% - 28px);
    padding:calc(var(--header,80px) + 25px) 19px 46px!important;
    border-radius:14px;
  }
  .still-legal-page[data-sola-screen="terms"] .legal-contents{grid-template-columns:1fr;gap:10px}
  .still-legal-page[data-sola-screen="terms"] .legal-contents-links{grid-template-columns:1fr 1fr;gap:8px 12px}
  .still-legal-page[data-sola-screen="terms"] .legal-sections section{padding:22px 0}
}
@media(max-width:420px){
  .still-legal-page[data-sola-screen="terms"] .legal-contents-links{grid-template-columns:1fr}
  .still-legal-page[data-sola-screen="terms"] .legal-sections p{font-size:12px;line-height:1.85}
}
`}</style>
    </article>
  );
}
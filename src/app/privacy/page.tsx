import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy information for the Zain's Serenity single-property hospitality website demonstration.",
};

export default function PrivacyPage() {
  return (
    <article
      className={`page min-w-0 isolate legal-page legal-copy page-shell still-legal-page`}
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

      <nav className="legal-contents" aria-label="On this page">
        <p className="legal-contents-label">ON THIS PAGE</p>
        <div className="legal-contents-links">
            <a href="#who-operates-this-website">Who operates this website</a>
            <a href="#information-that-may-be-collected">Information collected</a>
            <a href="#how-information-is-used">How information is used</a>
            <a href="#essential-cookies-and-analytics">Cookies & analytics</a>
            <a href="#hosting-and-service-providers">Service providers</a>
            <a href="#retention-and-security">Retention & security</a>
            <a href="#your-choices-and-requests">Your choices</a>
            <a href="#contact-and-policy-updates">Policy updates</a>
        </div>
      </nav>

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
      <style jsx global>{`
.still-legal-page[data-sola-screen="privacy"]{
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
.still-legal-page[data-sola-screen="privacy"] .still-legal-heading{
  display:grid;
  justify-items:start;
  gap:14px;
  margin:0 0 26px;
  padding:0 0 28px;
  border-bottom:1px solid var(--st-line);
}
.still-legal-page[data-sola-screen="privacy"] .still-legal-heading .eyebrow{margin:0;color:var(--st-clay-coral)}
.still-legal-page[data-sola-screen="privacy"] .still-legal-heading h1{
  max-width:100%;
  margin:0;
  color:var(--st-forest-ink);
  font:400 clamp(44px,6vw,72px)/.94 var(--st-serif);
  letter-spacing:-.06em;
}
.still-legal-page[data-sola-screen="privacy"] .still-legal-heading h1 em{color:var(--st-clay-coral);font-weight:400}
.still-legal-page[data-sola-screen="privacy"] .legal-intro{
  max-width:68ch;
  margin:0;
  color:var(--st-muted-ink);
  font-size:13px;
  line-height:1.85;
  overflow-wrap:break-word;
}
.still-legal-page[data-sola-screen="privacy"] .legal-note{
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
.still-legal-page[data-sola-screen="privacy"] .legal-note strong{color:var(--st-forest-ink);font-weight:600}
.still-legal-page[data-sola-screen="privacy"] .legal-contents{
  display:grid;
  grid-template-columns:minmax(120px,.32fr) minmax(0,1fr);
  gap:16px 22px;
  margin:0 0 25px;
  padding:18px 0;
  border-top:1px solid var(--st-line);
  border-bottom:1px solid var(--st-line);
}
.still-legal-page[data-sola-screen="privacy"] .legal-contents-label{
  margin:0;
  color:var(--st-clay-coral);
  font:8px/1.6 var(--st-mono);
  letter-spacing:.14em;
}
.still-legal-page[data-sola-screen="privacy"] .legal-contents-links{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:7px 18px;
}
.still-legal-page[data-sola-screen="privacy"] .legal-contents-links a{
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
.still-legal-page[data-sola-screen="privacy"] .legal-contents-links a:hover,
.still-legal-page[data-sola-screen="privacy"] .legal-contents-links a:focus-visible{
  color:var(--st-clay-coral);
  text-decoration-color:currentColor;
}
.still-legal-page[data-sola-screen="privacy"] .legal-sections{display:grid;gap:0;min-width:0}
.still-legal-page[data-sola-screen="privacy"] .legal-sections section{
  min-width:0;
  padding:25px 0;
  border-bottom:1px solid var(--st-line);
  scroll-margin-top:calc(var(--header,86px) + 24px);
}
.still-legal-page[data-sola-screen="privacy"] .legal-sections section:first-child{padding-top:8px}
.still-legal-page[data-sola-screen="privacy"] .legal-sections h2{
  margin:0 0 12px;
  color:var(--st-forest-ink);
  font:400 clamp(22px,2.6vw,29px)/1.18 var(--st-serif);
  letter-spacing:-.035em;
}
.still-legal-page[data-sola-screen="privacy"] .legal-sections p{
  max-width:72ch;
  margin:0 0 12px;
  color:var(--st-muted-ink);
  font-size:13px;
  line-height:1.9;
  overflow-wrap:break-word;
}
.still-legal-page[data-sola-screen="privacy"] .legal-sections p:last-child{margin-bottom:0}
.still-legal-page[data-sola-screen="privacy"] .legal-sections a{
  color:var(--st-clay-coral);
  text-decoration:underline;
  text-underline-offset:3px;
}
.still-legal-page[data-sola-screen="privacy"] :where(a:focus-visible){
  outline:2px solid var(--st-clay-coral);
  outline-offset:3px;
}
.still-legal-page[data-sola-screen="privacy"] .still-legal-cookie-link{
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
  .still-legal-page[data-sola-screen="privacy"]{
    width:calc(100% - 28px);
    padding:calc(var(--header,80px) + 25px) 19px 46px!important;
    border-radius:14px;
  }
  .still-legal-page[data-sola-screen="privacy"] .legal-contents{grid-template-columns:1fr;gap:10px}
  .still-legal-page[data-sola-screen="privacy"] .legal-contents-links{grid-template-columns:1fr 1fr;gap:8px 12px}
  .still-legal-page[data-sola-screen="privacy"] .legal-sections section{padding:22px 0}
}
@media(max-width:420px){
  .still-legal-page[data-sola-screen="privacy"] .legal-contents-links{grid-template-columns:1fr}
  .still-legal-page[data-sola-screen="privacy"] .legal-sections p{font-size:12px;line-height:1.85}
}
`}</style>
    </article>
  );
}
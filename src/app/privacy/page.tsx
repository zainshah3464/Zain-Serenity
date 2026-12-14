import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How this hospitality website demo handles account, reservation and enquiry information.",
};

export default function PrivacyPage() {
  return (
    <article className="legal-page legal-copy page-shell still-legal-page">
      <header className="still-legal-heading">
        <p className="eyebrow">LEGAL / GUEST INFORMATION</p>
        <h1>Privacy<br /><em>policy.</em></h1>
      <p className="legal-intro">Template policy — customize the actual operator, service providers and data-retention practices before launch.</p>
      </header>
      <div className="legal-sections">
      <div className="legal-sections">
        <section><h2>Information collected</h2><p>Depending on the features enabled by the property, the website may process account details, reservation details, contact enquiries, newsletter email addresses and basic security logs.</p></section>
        <section><h2>How information is used</h2><p>Information is used to operate guest accounts, respond to enquiries, manage reservations, provide requested communications, protect the service and improve the guest experience.</p></section>
        <section><h2>Service providers and retention</h2><p>A deployment may use MongoDB hosting, Vercel hosting, Cloudinary media storage, SMTP email and optional Google Analytics. The property operator must document its actual providers, retention periods and transfer arrangements.</p></section>
        <section><h2>Your choices</h2><p>Guests should be able to contact the property to request access, correction or deletion where applicable. Newsletter recipients can request to unsubscribe using the property contact address.</p></section>
        <section><h2>Contact</h2><p>Replace this section with the real property operator&apos;s legal name and privacy contact before production use.</p></section>
      </div>
      <a className="still-legal-cookie-link" href="/cookie-preferences">MANAGE COOKIE PREFERENCES ↗</a>
    </article>
  );
}

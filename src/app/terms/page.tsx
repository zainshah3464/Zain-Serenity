import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Template terms for a single-property hospitality website.",
};

export default function TermsPage() {
  return (
    <article className="legal-page legal-copy page-shell still-legal-page">
      <header className="still-legal-heading">
        <p className="eyebrow">LEGAL / GUEST INFORMATION</p>
        <h1>Terms of<br /><em>use.</em></h1>
      <p className="legal-intro">Template terms — replace with verified property-specific booking rules and obtain legal review before launch.</p>
      </header>
      <div className="legal-sections">
      <div className="legal-sections">
        <section><h2>Website information</h2><p>Property descriptions, amenities, images, rates and availability must be kept accurate by the property operator. This showcase repository contains illustrative sample content and does not represent a real hotel.</p></section>
        <section><h2>Reservations</h2><p>A reservation request is subject to availability and confirmation by the property. The operator must publish its applicable payment, deposit, cancellation, check-in and no-show terms.</p></section>
        <section><h2>Acceptable use</h2><p>Users must provide accurate information, protect their account credentials and not misuse the website, booking forms or administrative features.</p></section>
        <section><h2>Operator details</h2><p>Insert the real legal entity, governing law, dispute process and contact details before enabling real reservations.</p></section>
      </div>
    </article>
  );
}

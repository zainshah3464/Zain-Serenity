"use client";


import Image from "next/image";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Mail,
  User,
  MessageSquare,
  Send,
  MapPin,
  Phone,
  Loader2,
  CheckCircle,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";
import { trackGenerateLead } from "@/lib/ga4";
import { trackAnalyticsEvent } from "@/lib/analyticsClient";
/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [propertyInfo, setPropertyInfo] = useState({
    propertyName: "Zain's Serenity",
    address: "Coastal Road, Crystal Cove, Grand Gaube, Mauritius",
    contactPhone: "+230 5 204 9191",
    contactEmail: "reservations@zainsserenity.com",
  });
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const statusTimeoutRef = useRef<number | null>(null);

  /* ---------- Clear pending status reset on unmount ---------- */
  useEffect(() => {
    return () => {
      if (statusTimeoutRef.current !== null) {
        window.clearTimeout(statusTimeoutRef.current);
      }
    };
  }, []);

  /* ---------- Property profile fetch ---------- */
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/property-settings", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Property profile unavailable");
        return response.json();
      })
      .then((settings) =>
        setPropertyInfo((current) => ({
          propertyName:
            typeof settings.propertyName === "string" &&
            settings.propertyName.trim()
              ? settings.propertyName
              : current.propertyName,
          address:
            typeof settings.address === "string" && settings.address.trim()
              ? settings.address
              : current.address,
          contactPhone:
            typeof settings.contactPhone === "string" &&
            settings.contactPhone.trim()
              ? settings.contactPhone
              : current.contactPhone,
          contactEmail:
            typeof settings.contactEmail === "string" &&
            settings.contactEmail.trim()
              ? settings.contactEmail
              : current.contactEmail,
        }))
      )
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  /* ---------- Status reset scheduler ---------- */
  const scheduleStatusReset = useCallback(() => {
    if (statusTimeoutRef.current !== null) {
      window.clearTimeout(statusTimeoutRef.current);
    }
    statusTimeoutRef.current = window.setTimeout(() => {
      setStatus("idle");
      statusTimeoutRef.current = null;
    }, 5000);
  }, []);

  /* ---------- Submit handler ---------- */
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "loading") return;

    setStatus("loading");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (response.ok) {
        setStatus("success");
        trackAnalyticsEvent("contact_submitted", {
          source: "contact_page",
          success: true,
        });
        trackGenerateLead({
          form_id: "contact_form",
          form_name: "Contact Page Form",
          page_path: "/contact",
        });
        setForm({ name: "", email: "", message: "" });
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    } finally {
      scheduleStatusReset();
    }
  };

  /* ---------- Derived contact links ---------- */
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    propertyInfo.address
  )}`;
  const phoneHref = `tel:${propertyInfo.contactPhone.replace(
    /[^0-9+]/g,
    ""
  )}`;
  const emailHref = `mailto:${propertyInfo.contactEmail}`;

  const isLoading = status === "loading";

  return (
    <>
      {(
    <div className={`page min-w-0 isolate contact-page page-shell`} data-sola-screen="contact">
      <div className="contact-page-inner">
        <header className="still-contact-page-heading">
          <p className="eyebrow">CONNECT / PROPERTY CONTACT</p>
          <h1 id="contact-title">
            Let&apos;s make
            <br />
            something <em>possible.</em>
          </h1>
          <p>
            Questions about a stay, a special request or simply want to know
            more? Send a note to {propertyInfo.propertyName} and the property
            team will be in touch.
          </p>
        </header>

        {/* Property desk */}
        <aside
          className="contact-editorial still-contact-desk"
          aria-labelledby="contact-desk-title"
        >
          <p className="eyebrow">THE PROPERTY DESK</p>
          <h2 id="contact-desk-title">Reach the right people.</h2>
          <p className="contact-lead">
            Our property team can help with reservation questions, special
            arrangements and details about your stay.
          </p>

          <div className="contact-details">
            <a
              className="contact-detail"
              href={mapHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="contact-detail-icon">
                <MapPin size={18} aria-hidden="true" />
              </span>
              <span>
                <strong>Find us</strong>
                <small>{propertyInfo.address}</small>
              </span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>

            <a className="contact-detail" href={phoneHref}>
              <span className="contact-detail-icon">
                <Phone size={18} aria-hidden="true" />
              </span>
              <span>
                <strong>Call the property</strong>
                <small>{propertyInfo.contactPhone}</small>
              </span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>

            <a className="contact-detail" href={emailHref}>
              <span className="contact-detail-icon">
                <Mail size={18} aria-hidden="true" />
              </span>
              <span>
                <strong>Email reservations</strong>
                <small>{propertyInfo.contactEmail}</small>
              </span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>

          <div className="contact-location-visual">
            <Image
              src="/images/location/aerial-beach.jpg"
              alt="Aerial view of the coastal property setting"
              fill
              sizes="(max-width: 767px) 100vw, 420px"
              className="object-cover"
            />
            <span>PROPERTY LOCATION / DEMO PROFILE</span>
          </div>

          <p className="contact-demo-note">
            Property location and contact details are read from Property
            Settings; the default demo profile values are illustrative.
          </p>
        </aside>

        {/* Enquiry form */}
        <section
          className="contact-form-panel"
          aria-labelledby="contact-form-title"
        >
          <div className="contact-form-heading">
            <p className="eyebrow">SEND AN ENQUIRY</p>
            <h2 id="contact-form-title">Tell us what you have in mind.</h2>
            <p>
              Complete the form and we&apos;ll route your enquiry to the
              property team.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="contact-form"
            aria-busy={isLoading}
          >
            <div className="contact-field">
              <label htmlFor="contact-name">Your name</label>
              <div className="contact-input-wrap">
                <User size={17} aria-hidden="true" />
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="How should we address you?"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="contact-field">
              <label htmlFor="contact-email">Email address</label>
              <div className="contact-input-wrap">
                <Mail size={17} aria-hidden="true" />
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={form.email}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      email: event.target.value,
                    }))
                  }
                  placeholder="you@example.com"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="contact-field">
              <label htmlFor="contact-message">Your message</label>
              <div className="contact-input-wrap contact-textarea-wrap">
                <MessageSquare size={17} aria-hidden="true" />
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  maxLength={4000}
                  value={form.message}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      message: event.target.value,
                    }))
                  }
                  placeholder="Tell us what's on your mind…"
                  aria-describedby="contact-message-count"
                  disabled={isLoading}
                />
              </div>
              <span
                id="contact-message-count"
                className="contact-character-count"
              >
                {form.message.length} / 4000
              </span>
            </div>

            <button
              type="submit"
              className="contact-submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2
                  size={17}
                  className="animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Send size={17} aria-hidden="true" />
              )}
              {isLoading ? "SENDING MESSAGE" : "SEND YOUR MESSAGE"}
              {!isLoading && (
                <ArrowUpRight size={16} aria-hidden="true" />
              )}
            </button>

            {status === "success" && (
              <p
                className="contact-status contact-status-success"
                role="status"
                aria-live="polite"
              >
                <CheckCircle size={17} aria-hidden="true" />
                Your message has been received. Thank you for getting in touch.
              </p>
            )}
            {status === "error" && (
              <p
                className="contact-status contact-status-error"
                role="alert"
              >
                <AlertCircle size={17} aria-hidden="true" />
                Your message could not be sent. Please check your connection
                and try again.
              </p>
            )}
          </form>
        </section>
      </div>
    </div>
      )}
      <style jsx global>{`
.still-interior-main .contact-page{
  width:100%;
  min-width:0;
  max-width:100%;
  min-height:100svh;
  padding:calc(var(--header,86px) + clamp(38px,5vw,68px)) 0 clamp(54px,7vw,88px)!important;
  background:var(--st-warm-paper)!important;
  color:var(--st-forest-ink)!important;
}
.contact-page .contact-page-inner{
  display:grid;
  grid-template-columns:minmax(0,.88fr) minmax(0,1.12fr);
  align-items:stretch;
  gap:clamp(18px,2.5vw,34px);
  width:min(calc(100% - 2 * var(--st-content-gutter,32px)),1420px);
  max-width:1420px;
  min-width:0;
  margin-inline:auto;
}
.contact-page .still-contact-page-heading{
  grid-column:1/-1;
  display:grid;
  justify-items:start;
  gap:13px;
  max-width:1040px;
  margin:0 0 6px;
}
.contact-page .still-contact-page-heading>.eyebrow{color:var(--st-clay-coral)}
.contact-page .still-contact-page-heading h1{
  margin:0;
  color:var(--st-forest-ink);
  font:400 clamp(44px,6vw,80px)/.94 var(--st-serif);
  letter-spacing:-.06em;
  text-wrap:balance;
}
.contact-page .still-contact-page-heading h1 em{color:var(--st-clay-coral);font-weight:400}
.contact-page .still-contact-page-heading>p:last-child{
  max-width:61ch;
  margin:0;
  color:var(--st-muted-ink);
  font-size:13px;
  line-height:1.85;
}
.contact-page .contact-editorial,
.contact-page .contact-form-panel{
  min-width:0;
  overflow:hidden;
  border:1px solid var(--st-line);
  border-radius:19px;
  background:var(--st-soft-surface);
  color:var(--st-forest-ink);
  box-shadow:var(--st-shadow-sm);
}
.contact-page .contact-editorial{
  grid-column:1;
  grid-row:2;
  display:flex;
  flex-direction:column;
  align-items:stretch;
  padding:clamp(21px,2.5vw,34px);
}
.contact-page .contact-editorial>.eyebrow{margin:0;color:var(--st-clay-coral)}
.contact-page .contact-editorial h2{
  margin:11px 0 8px;
  color:var(--st-forest-ink);
  font:400 clamp(28px,3.4vw,42px)/1.04 var(--st-serif);
  letter-spacing:-.045em;
}
.contact-page .contact-editorial .contact-lead{
  max-width:48ch;
  margin:0 0 17px;
  color:var(--st-muted-ink);
  font-size:12px;
  line-height:1.8;
}
.contact-page .contact-details{display:grid;margin:0;min-width:0}
.contact-page .contact-detail{
  display:grid;
  grid-template-columns:40px minmax(0,1fr) 16px;
  align-items:center;
  gap:11px;
  min-width:0;
  padding:14px 0;
  border-top:1px solid var(--st-line);
  color:var(--st-forest-ink);
  text-decoration:none;
}
.contact-page .contact-detail>span:nth-child(2){display:grid;gap:4px;min-width:0}
.contact-page .contact-detail-icon{
  display:grid;
  width:38px;
  height:38px;
  place-items:center;
  border:1px solid var(--st-line);
  border-radius:11px;
  background:var(--st-paper-muted);
  color:var(--st-clay-coral);
}
.contact-page .contact-detail>svg:last-child{color:var(--st-muted-ink)}
.contact-page .contact-detail strong{color:var(--st-forest-ink);font-size:12px;font-weight:600}
.contact-page .contact-detail small{
  display:block;
  min-width:0;
  color:var(--st-muted-ink);
  font-size:10px;
  line-height:1.65;
  overflow-wrap:anywhere;
}
.contact-page .contact-detail:hover strong,
.contact-page .contact-detail:hover>svg:last-child{color:var(--st-clay-coral)}
.contact-page .contact-location-visual{
  position:relative;
  width:100%;
  height:clamp(150px,17vw,210px);
  min-width:0;
  overflow:hidden;
  margin:14px 0 0;
  border:1px solid var(--st-line);
  border-radius:13px;
  background:var(--st-paper-muted);
}
.contact-page .contact-location-visual>span{
  position:absolute;
  right:10px;
  bottom:10px;
  left:10px;
  z-index:2;
  width:fit-content;
  max-width:calc(100% - 20px);
  padding:7px 9px;
  border:1px solid rgba(241,239,230,.25);
  border-radius:999px;
  background:rgba(14,21,16,.72);
  color:#F1EFE6;
  font:7px var(--st-mono);
  letter-spacing:.1em;
}
.contact-page .contact-demo-note{margin:12px 0 0;color:var(--st-muted-ink);font:8px/1.7 var(--st-mono)}
.contact-page .contact-form-panel{
  grid-column:2;
  grid-row:2;
  padding:clamp(22px,3.2vw,42px);
}
.contact-page .contact-form-heading{display:grid;gap:10px;margin:0 0 24px}
.contact-page .contact-form-heading>.eyebrow{margin:0;color:var(--st-clay-coral)}
.contact-page .contact-form-heading h2{
  margin:0;
  color:var(--st-forest-ink);
  font:400 clamp(29px,3.3vw,43px)/1.04 var(--st-serif);
  letter-spacing:-.045em;
}
.contact-page .contact-form-heading>p:last-child{margin:0;color:var(--st-muted-ink);font-size:12px;line-height:1.75}
.contact-page .contact-form{display:grid;gap:17px;min-width:0}
.contact-page .contact-field{display:grid;gap:7px;min-width:0}
.contact-page .contact-field>label{color:var(--st-forest-ink);font-size:11px;font-weight:550}
.contact-page .contact-input-wrap{
  display:flex;
  align-items:center;
  gap:10px;
  min-width:0;
  min-height:48px;
  padding:0 13px;
  border:1px solid var(--st-input-border);
  border-radius:11px;
  background:var(--st-input-bg);
  color:var(--st-muted-ink);
  transition:border-color .18s,box-shadow .18s,background .18s;
}
.contact-page .contact-input-wrap:focus-within{
  border-color:var(--st-clay-coral);
  box-shadow:0 0 0 3px color-mix(in srgb,var(--st-clay-coral) 18%,transparent);
}
.contact-page .contact-input-wrap>svg{flex:none;color:var(--st-muted-ink)}
.contact-page .contact-input-wrap input,
.contact-page .contact-input-wrap textarea{
  display:block;
  width:100%;
  min-width:0;
  min-height:46px;
  padding:11px 0;
  border:0!important;
  outline:0;
  background:transparent!important;
  color:var(--st-input-fg)!important;
  box-shadow:none!important;
  font:12px/1.6 var(--st-sans);
}
.contact-page .contact-input-wrap input::placeholder,
.contact-page .contact-input-wrap textarea::placeholder{color:var(--st-muted-ink);opacity:.72}
.contact-page .contact-textarea-wrap{align-items:flex-start;padding-top:11px}
.contact-page .contact-textarea-wrap>svg{margin-top:3px}
.contact-page .contact-input-wrap textarea{min-height:132px;resize:vertical;padding:0 0 10px}
.contact-page .contact-character-count{display:block;margin-top:5px;color:var(--st-muted-ink);font:8px var(--st-mono);letter-spacing:.08em;text-align:right}
.contact-page .contact-submit{
  display:flex;
  width:fit-content;
  max-width:100%;
  min-height:46px;
  align-items:center;
  justify-content:center;
  gap:10px;
  margin-top:3px;
  padding:11px 19px;
  border:1px solid var(--st-action-primary-border);
  border-radius:999px;
  background:var(--st-action-primary-bg);
  color:var(--st-action-primary-fg);
  font:600 9px var(--st-mono);
  letter-spacing:.1em;
  transition:transform .18s,filter .18s,opacity .18s;
}
.contact-page .contact-submit:hover:not(:disabled){transform:translateY(-1px);filter:brightness(.96)}
.contact-page .contact-submit:active:not(:disabled){transform:translateY(0)}
.contact-page .contact-submit:disabled{opacity:.55;cursor:wait}
.contact-page .contact-status{
  display:flex;
  align-items:flex-start;
  gap:9px;
  margin:0;
  padding:12px 13px;
  border:1px solid var(--st-line);
  border-radius:10px;
  font-size:11px;
  line-height:1.65;
}
.contact-page .contact-status svg{flex:none;margin-top:1px}
.contact-page .contact-status-success{border-color:#B7C8B4;background:#EEF4EC;color:#31533A}
.contact-page .contact-status-error{border-color:#E6B9AA;background:#FBEEE9;color:#8A3829}
.contact-page :where(a:focus-visible,button:focus-visible,input:focus-visible,textarea:focus-visible){
  outline:2px solid var(--st-clay-coral);
  outline-offset:3px;
}
@media(max-width:980px){
  .contact-page .contact-page-inner{grid-template-columns:minmax(0,1fr);gap:17px}
  .contact-page .contact-editorial{grid-column:1;grid-row:3}
  .contact-page .contact-form-panel{grid-column:1;grid-row:2}
  .contact-page .contact-editorial{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 18px}
  .contact-page .contact-editorial>.eyebrow,.contact-page .contact-editorial h2,.contact-page .contact-editorial .contact-lead{grid-column:1/-1}
  .contact-page .contact-details{grid-column:1}
  .contact-page .contact-location-visual{grid-column:2;grid-row:4;height:100%;min-height:190px;margin:0}
  .contact-page .contact-demo-note{grid-column:1/-1}
}
@media(max-width:640px){
  .contact-page .contact-page-inner{width:calc(100% - 32px);gap:15px}
  .contact-page .still-contact-page-heading h1{font-size:clamp(42px,11vw,58px)}
  .contact-page .contact-form-panel{padding:21px 18px}
  .contact-page .contact-editorial{display:flex;padding:21px 18px}
  .contact-page .contact-details{width:100%}
  .contact-page .contact-location-visual{height:175px;min-height:0;margin-top:12px}
  .contact-page .contact-demo-note{margin-top:11px}
  .contact-page .contact-submit{width:100%}
}
@media(prefers-reduced-motion:reduce){
  .contact-page :where(a,button,input,textarea){transition-duration:.01ms!important}
}
`}</style>
    </>
  );
}
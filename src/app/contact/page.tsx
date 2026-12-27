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
      <style jsx global>{`.contact-page{min-height:calc(100svh - var(--header));padding:clamp(44px,7vw,84px) 0 90px;background:var(--bg);color:var(--text)}
.contact-page-inner{width:min(var(--max),calc(100% - 64px));margin:0 auto;display:grid;grid-template-columns:minmax(0,1fr) minmax(360px,.86fr);gap:clamp(36px,7vw,100px);align-items:start}
@media(max-width:900px){.contact-page-inner{grid-template-columns:1fr;gap:36px}}
@media(max-width:600px){.contact-page{padding:36px 0 64px}
.contact-page-inner{width:calc(100% - 36px);gap:28px}}
.still-public-main :where(.wrap, .contact-page-inner, .still-gallery-inner){ max-width:100%; }
@media(max-width:640px){.contact-page-inner{ width:calc(100% - 32px); }}
.contact-page{
 width:100%; min-width:0; min-height:calc(100svh - 72px);
  padding:clamp(42px,6.5vw,86px) 0;
 background:
   radial-gradient(ellipse at 7% 4%,rgba(168,178,164,.16),transparent 32%),
   var(--st-warm-paper);
 color:var(--st-forest-ink);
}
.contact-page-inner{
 width:min(1220px,calc(100% - 64px)); margin:0 auto;
 display:grid; grid-template-columns:minmax(0,1.04fr) minmax(360px,.86fr);
 align-items:start; gap:clamp(34px,6vw,92px);
}
html[data-theme="dark"] .contact-page{ background:var(--st-warm-paper); }
@media(max-width:900px){.contact-page-inner{ width:calc(100% - 48px); grid-template-columns:minmax(0,1fr) minmax(320px,.92fr); gap:26px; }}
@media(max-width:740px){.contact-page{ padding:36px 0 58px; }
.contact-page-inner{ width:calc(100% - 32px); grid-template-columns:minmax(0,1fr); gap:28px; }}
@media(prefers-reduced-motion:reduce){.contact-page *{ transition-duration:.01ms!important; animation-duration:.01ms!important; }}
.still-interior-main .contact-page{
  min-height:100svh;
  padding:calc(var(--header,86px) + clamp(44px,7vw,84px)) 0 90px;
}
.contact-page{ width: 100%; min-width: 0; }
.contact-page-inner{
  width: min(var(--max), calc(100% - 64px));
  min-width: 0;
}
@media (max-width: 767px){.contact-page-inner{ width: calc(100% - 36px); }
.contact-page-inner{ grid-template-columns: minmax(0, 1fr); gap: 28px; }}
.contact-page{width:100%;min-width:0}
.contact-page-inner{width:min(var(--max,1440px),calc(100% - 64px));max-width:var(--max,1440px);margin-inline:auto;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(360px,.82fr);align-items:start;gap:clamp(42px,8vw,125px)}
@media(max-width:980px){.contact-page-inner{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px}}
@media(max-width:767px){.contact-page-inner{width:calc(100% - 36px)}
.contact-page-inner{grid-template-columns:minmax(0,1fr);gap:30px}}
.contact-page .contact-page-inner{
  display:grid;
  grid-template-columns:minmax(0,1.32fr) minmax(300px,.78fr);
  align-items:start;
  gap:24px clamp(28px,4vw,58px);
}
.contact-page .contact-form-panel{ grid-column:1; grid-row:2; }
.contact-page .contact-editorial{
  grid-column:2; grid-row:2;
  padding:0; border:1px solid var(--border); border-radius:var(--radius-xl);
  background:var(--panel); overflow:hidden;
}
.contact-page .contact-editorial>.eyebrow{ padding:24px 24px 0; }
.contact-page .contact-editorial h2{
  margin:12px 24px 10px;
  color:var(--text); font:400 clamp(30px,3.4vw,42px)/1.04 var(--display); letter-spacing:-.04em;
}
.contact-page .contact-editorial .contact-lead{ margin:0 24px 18px; font-size:11px; line-height:1.8; }
.contact-page .contact-details{ margin:0 24px 20px; }
.contact-page .contact-detail{ grid-template-columns:40px minmax(0,1fr) 16px; gap:10px; padding:14px 0; }
.contact-page .contact-detail-icon{ width:38px; height:38px; }
.contact-page .contact-detail strong{ font:400 18px/1.1 var(--display); }
.contact-page .contact-detail small{ font-size:10px; overflow-wrap:anywhere; }
.contact-page .contact-location-visual{
  position:relative; height:190px; min-width:0; overflow:hidden; margin:0 16px;
  border:1px solid var(--border); border-radius:14px; background:var(--panel-2);
}
.contact-page .contact-location-visual>span{
  position:absolute; left:12px; bottom:12px; z-index:2; padding:8px 10px;
  border:1px solid rgba(241,239,230,.25); border-radius:999px;
  background:rgba(14,21,16,.62); color:var(--paper);
  font:8px var(--mono); letter-spacing:.12em;
}
.contact-page .contact-demo-note{ margin:14px 24px 22px; font-size:8px; line-height:1.8; }
@media(max-width:767px){.contact-page .contact-page-inner{ grid-template-columns:minmax(0,1fr); gap:22px; }
.contact-page .contact-form-panel{ grid-column:1; grid-row:2; }
.contact-page .contact-editorial{ grid-column:1; grid-row:3; }
.contact-page .contact-location-visual{ height:175px; }}
.contact-page .contact-page-inner{ display:grid;grid-template-columns:minmax(0,1.28fr) minmax(300px,.78fr);gap:24px clamp(28px,4vw,60px); }
.contact-page .still-contact-page-heading{ grid-column:1/-1; }
.contact-page .contact-form-panel,.contact-page .contact-editorial{ border:1px solid var(--st-line);border-radius:22px;background:var(--st-soft-surface);overflow:hidden; }
.contact-page .contact-form-panel{ padding:clamp(22px,3vw,40px); }
.contact-page .contact-editorial h2,.contact-page .contact-form-panel h2{ font:400 clamp(28px,3.4vw,44px)/1.04 var(--st-serif);letter-spacing:-.04em; }
.contact-page .contact-detail{ border-bottom:1px solid var(--st-line); }
@media(max-width:1100px){.contact-page .contact-page-inner{ grid-template-columns:minmax(0,1fr); }}
.contact-page-inner{width:calc(100% - (var(--st-ux-gutter)*2))!important;max-width:none!important;margin-inline:auto}
.contact-page{min-width:0;max-width:100%}
.contact-page-inner{grid-template-columns:minmax(0,1.05fr) minmax(350px,.95fr)!important;gap:clamp(28px,4vw,80px)!important;align-items:start}
.contact-page .still-contact-page-heading{grid-column:1/-1;max-width:1200px}
.contact-page .still-contact-page-heading h1{font-size:clamp(44px,5.6vw,86px)!important}
.contact-page .contact-editorial,.contact-page .contact-form-panel{min-width:0;border:1px solid var(--border);border-radius:22px;background:var(--panel);color:var(--text)}
.contact-page .contact-editorial{padding:clamp(22px,3vw,38px)}
.contact-page .contact-form-panel{padding:clamp(22px,3vw,42px)}
.contact-page :where(h2,strong,label){color:var(--text)}
.contact-page :where(p,small){color:var(--sub)}
@media(max-width:767px){.contact-page-inner{grid-template-columns:minmax(0,1fr)!important}
.contact-page .still-contact-page-heading{grid-column:auto}
.contact-page .contact-form-panel,.contact-page .contact-editorial{padding:20px!important}}
.contact-page{padding-block:calc(var(--header,86px) + clamp(28px,4vw,48px)) clamp(34px,5vw,82px)!important;background:var(--bg)!important;color:var(--text)!important}
.contact-page-inner{max-width:1500px!important;margin-inline:auto!important;display:grid!important;grid-template-columns:minmax(0,.92fr) minmax(0,1.08fr)!important;gap:clamp(18px,2.6vw,40px)!important}
.contact-page .still-contact-page-heading{grid-column:1/-1;max-width:960px;margin-bottom:clamp(4px,1.5vw,18px)}
.contact-page .still-contact-page-heading>p:last-child{max-width:760px;line-height:1.85}
.contact-page .contact-editorial,.contact-page .contact-form-panel{min-width:0;border:1px solid var(--border)!important;border-radius:22px!important;background:var(--panel)!important;color:var(--text)!important;box-shadow:0 16px 42px rgba(23,33,27,.055)}
.contact-page .contact-editorial{display:flex;flex-direction:column;gap:18px;padding:clamp(20px,2.4vw,34px)!important}
.contact-page .contact-details{display:grid;gap:10px}
.contact-page .contact-detail{display:grid;grid-template-columns:42px minmax(0,1fr) 18px;align-items:center;gap:12px;min-width:0;padding:13px;border:1px solid var(--border);border-radius:13px;background:var(--panel-2);color:var(--text)}
.contact-page .contact-detail>span:nth-child(2){min-width:0}
.contact-page .contact-detail small{display:block;overflow-wrap:anywhere;line-height:1.6}
.contact-page .contact-detail-icon{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:var(--volt);color:var(--forest)}
.contact-page .contact-location-visual{position:relative;min-height:190px;overflow:hidden;border-radius:15px}
.contact-page .contact-location-visual>span{position:absolute;inset:auto 0 0;padding:12px;background:linear-gradient(transparent,rgba(0,0,0,.75));color:#fff;font:9px var(--mono);letter-spacing:.12em}
.contact-page .contact-form-panel{padding:clamp(20px,2.6vw,38px)!important}
.contact-page .contact-form{display:grid;gap:18px}
.contact-page .contact-field{display:grid;gap:8px;min-width:0}
.contact-page .contact-field>label{color:var(--text);font-size:12px;font-weight:700}
.contact-page .contact-input-wrap{display:flex;align-items:center;gap:10px;min-width:0;padding:0 13px;border:1px solid var(--border);border-radius:12px;background:var(--bg)}
.contact-page .contact-input-wrap>svg{flex:0 0 auto;color:var(--sub)}
.contact-page .contact-input-wrap input,.contact-page .contact-input-wrap textarea{width:100%;min-width:0;padding:13px 0;border:0!important;outline:0!important;background:transparent!important;color:var(--text)!important;box-shadow:none!important}
.contact-page .contact-textarea-wrap{align-items:flex-start;padding-top:9px}
.contact-page .contact-submit{display:flex;align-items:center;justify-content:center;gap:10px;min-height:50px;padding:12px 18px;border:1px solid var(--volt);border-radius:12px;background:var(--volt)!important;color:var(--forest)!important;font-weight:800}
.contact-page .contact-status{display:flex;align-items:flex-start;gap:9px;padding:13px;border-radius:12px;line-height:1.6}
@media(max-width:1100px){.contact-page-inner{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important}}
@media(max-width:767px){.contact-page-inner{grid-template-columns:minmax(0,1fr)!important}
.contact-page .still-contact-page-heading{grid-column:auto}
.contact-page .contact-location-visual{min-height:170px}}


/* Route-owned STILL / SOLA rules. Migrated from the legacy global cascade. */
.page{min-width:0;isolation:isolate}
`}</style>
    </>
  );
}
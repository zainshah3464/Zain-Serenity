"use client";


import "./contact.global.css";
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
import styles from "./contact.module.css";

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
    <div className={`${styles.page} contact-page page-shell`} data-sola-screen="contact">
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
  );
}
"use client";


import { useEffect, useState } from "react";
import { Check, ShieldCheck, SlidersHorizontal } from "lucide-react";
/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function CookiePreferencesPage() {
  const [saved, setSaved] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [consentReady, setConsentReady] = useState(false);

  useEffect(() => {
    const task = window.setTimeout(() => {
      setAnalytics(
        document.cookie
          .split("; ")
          .some((item) => item === "analytics_consent=accepted")
      );
      setConsentReady(true);
    }, 0);
    return () => window.clearTimeout(task);
  }, []);

  function save() {
    try {
      document.cookie =
        "analytics_consent=" +
        (analytics ? "accepted" : "rejected") +
        "; Path=/; Max-Age=31536000; SameSite=Lax" +
        (window.location.protocol === "https:" ? "; Secure" : "");
      window.dispatchEvent(new Event("analytics-consent-change"));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }

  return (
    <>
      {(
    <div
      className={`page min-w-0 isolate page-shell still-legal-page still-cookie-page`}
      data-sola-screen="cookie-preferences"
      data-consent-ready={consentReady ? "true" : "false"}
    >
      <div className="still-legal-inner">
        <header className="still-legal-heading">
          <p className="eyebrow">PRIVACY CONTROLS / YOUR CHOICE</p>
          <h1>
            Your privacy,
            <br />
            <em>your choice.</em>
          </h1>
          <p>
            Choose whether optional analytics measurement may be used.
            Essential application cookies required for sign-in and security
            remain active.
          </p>
        </header>

        <section className="still-cookie-card">
          <div className="still-cookie-card-heading">
            <span className="still-cookie-icon">
              <SlidersHorizontal size={19} aria-hidden="true" />
            </span>
            <div>
              <p className="eyebrow">CONSENT SETTINGS</p>
              <h2>Choose what you share.</h2>
            </div>
          </div>

          {/* Essential cookies — always on */}
          <div className="still-cookie-option">
            <div className="still-cookie-option-icon">
              <ShieldCheck size={18} aria-hidden="true" />
            </div>
            <div className="still-cookie-option-copy">
              <strong>Essential application cookies</strong>
              <p>
                Required for authentication, security and core application
                behaviour.
              </p>
            </div>
            <span className="still-cookie-always">ALWAYS ON</span>
          </div>

          {/* Optional analytics toggle */}
          <label className="still-cookie-option still-cookie-option--toggle">
            <span className="still-cookie-option-icon">
              <SlidersHorizontal size={18} aria-hidden="true" />
            </span>
            <span className="still-cookie-option-copy">
              <strong id="analytics-option-label">Optional analytics</strong>
              <p id="analytics-option-desc">
                Allow first-party usage measurement and aggregate visitor
                insights.
              </p>
            </span>
            <input
              type="checkbox"
              aria-labelledby="analytics-option-label"
              aria-describedby="analytics-option-desc"
              checked={analytics}
              onChange={(event) => {
                setAnalytics(event.target.checked);
                setSaved(false);
              }}
            />
          </label>

          <div className="still-cookie-actions">
            <button type="button" className="btn btn--volt" onClick={save}>
              SAVE PREFERENCES
              <Check size={15} aria-hidden="true" />
            </button>
            {saved && (
              <p role="status" aria-live="polite">
                Your preference has been saved in this browser.
              </p>
            )}
          </div>

          <p className="still-cookie-disclaimer">
            Optional measurement follows consent. You can return to this page
            at any time to update your choice.
          </p>
        </section>
      </div>
    </div>
      )}
      <style jsx global>{`.still-cookie-page .still-legal-inner{width:min(960px,calc(100% - 64px))}
.still-interior-main .still-cookie-page{padding-top:calc(var(--header,68px) + 38px);padding-bottom:76px}
.still-cookie-page .still-cookie-card{ border:1px solid var(--st-line);border-radius:22px;background:var(--st-soft-surface);padding:clamp(22px,4vw,40px); }
.still-cookie-page .still-legal-inner{width:calc(100% - (var(--st-ux-gutter)*2))!important;max-width:none!important;margin-inline:auto}
.still-cookie-page .still-cookie-card{max-width:1100px}
@media(max-width:767px){.still-cookie-page .still-legal-inner{width:calc(100% - 32px)!important}}


/* Route-owned STILL / SOLA rules. Migrated from the legacy global cascade. */
.page{min-width:0;isolation:isolate}
`}</style>
    </>
  );
}
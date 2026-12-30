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
    let mounted = true;
    queueMicrotask(() => {
      if (!mounted) return;
      setAnalytics(
        document.cookie
          .split("; ")
          .some((item) => item === "analytics_consent=accepted")
      );
      setConsentReady(true);
    });
    return () => {
      mounted = false;
    };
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
      <style jsx global>{`
.still-cookie-page{
  width:100%;
  min-width:0;
  min-height:100svh;
  padding:calc(var(--header,86px) + clamp(28px,4vw,48px)) 0 76px;
  background:var(--st-warm-paper);
  color:var(--st-forest-ink);
}
.still-cookie-page .still-legal-inner{width:min(calc(100% - 64px),1020px);max-width:1020px;margin-inline:auto}
.still-cookie-page .still-legal-heading{display:grid;gap:14px;max-width:760px;margin:0 auto 30px}
.still-cookie-page .still-legal-heading>.eyebrow{color:var(--st-clay-coral)}
.still-cookie-page .still-legal-heading h1{margin:0;color:var(--st-forest-ink);font:400 clamp(44px,6vw,72px)/.94 var(--st-serif);letter-spacing:-.06em}
.still-cookie-page .still-legal-heading h1 em{color:var(--st-clay-coral);font-weight:400}
.still-cookie-page .still-legal-heading>p:last-child{max-width:64ch;margin:0;color:var(--st-muted-ink);font-size:13px;line-height:1.85}
.still-cookie-page .still-cookie-card{
  display:grid;
  gap:0;
  max-width:960px;
  margin-inline:auto;
  padding:clamp(20px,4vw,38px);
  border:1px solid var(--st-line);
  border-radius:20px;
  background:var(--st-soft-surface);
  box-shadow:var(--st-shadow-sm);
}
.still-cookie-page .still-cookie-card-heading{display:flex;align-items:center;gap:14px;padding-bottom:22px}
.still-cookie-page .still-cookie-icon,
.still-cookie-page .still-cookie-option-icon{
  display:grid;
  width:44px;
  height:44px;
  flex:none;
  place-items:center;
  border:1px solid var(--st-line);
  border-radius:12px;
  background:var(--st-paper-muted);
  color:var(--st-clay-coral);
}
.still-cookie-page .still-cookie-card-heading .eyebrow{margin:0;color:var(--st-clay-coral)}
.still-cookie-page .still-cookie-card-heading h2{margin:6px 0 0;color:var(--st-forest-ink);font:400 28px/1.1 var(--st-serif)}
.still-cookie-page .still-cookie-option{
  display:grid;
  grid-template-columns:44px minmax(0,1fr) auto;
  align-items:center;
  gap:14px;
  min-width:0;
  padding:20px 0;
  border-top:1px solid var(--st-line);
}
.still-cookie-page .still-cookie-option-copy{display:grid;gap:6px;min-width:0}
.still-cookie-page .still-cookie-option-copy strong{color:var(--st-forest-ink);font-size:13px;font-weight:600}
.still-cookie-page .still-cookie-option-copy p{margin:0;color:var(--st-muted-ink);font-size:11px;line-height:1.75}
.still-cookie-page .still-cookie-always{
  padding:7px 9px;
  border:1px solid var(--st-line);
  border-radius:999px;
  background:var(--st-paper-muted);
  color:var(--st-muted-ink);
  font:8px var(--st-mono);
  letter-spacing:.1em;
  white-space:nowrap;
}
.still-cookie-page .still-cookie-option--toggle input{
  width:44px;
  height:24px;
  margin:0;
  accent-color:var(--st-deep-forest);
  cursor:pointer;
}
.still-cookie-page .still-cookie-option--toggle input:focus-visible{outline:2px solid var(--st-clay-coral);outline-offset:4px}
.still-cookie-page .still-cookie-actions{
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  gap:14px;
  padding-top:22px;
  border-top:1px solid var(--st-line);
}
.still-cookie-page .still-cookie-actions .btn{min-height:46px;padding-inline:18px;font-size:8px;letter-spacing:.1em}
.still-cookie-page .still-cookie-actions [role=status]{margin:0;color:var(--st-status-success-fg,var(--st-muted-ink));font-size:11px}
.still-cookie-page .still-cookie-disclaimer{
  margin:20px 0 0;
  padding-top:17px;
  border-top:1px solid var(--st-line);
  color:var(--st-muted-ink);
  font-size:10px;
  line-height:1.75;
}
@media(max-width:767px){
  .still-cookie-page .still-legal-inner{width:calc(100% - 36px)}
  .still-cookie-page .still-cookie-card{padding:21px 18px;border-radius:16px}
  .still-cookie-page .still-cookie-option{grid-template-columns:38px minmax(0,1fr);gap:12px}
  .still-cookie-page .still-cookie-option-icon{width:38px;height:38px}
  .still-cookie-page .still-cookie-option--toggle input,
  .still-cookie-page .still-cookie-always{grid-column:2;justify-self:start}
  .still-cookie-page .still-cookie-option--toggle input{grid-row:2}
  .still-cookie-page .still-cookie-always{grid-row:2}
}
@media(max-width:420px){
  .still-cookie-page .still-legal-inner{width:calc(100% - 28px)}
  .still-cookie-page .still-cookie-actions .btn{width:100%;justify-content:center}
}
`}</style>
    </>
  );
}
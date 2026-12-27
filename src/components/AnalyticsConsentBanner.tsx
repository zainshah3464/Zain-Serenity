"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

function currentConsent() {
  return document.cookie.split(";").some((item) => item.trim().startsWith("analytics_consent="));
}

export default function AnalyticsConsentBanner() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const task = window.setTimeout(() => setVisible(!currentConsent()), 0);
    return () => window.clearTimeout(task);
  }, []);

  function choose(accepted: boolean) {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = "analytics_consent=" + (accepted ? "accepted" : "rejected") + "; Path=/; Max-Age=31536000; SameSite=Lax" + secure;
    window.dispatchEvent(new Event("analytics-consent-change"));
    setVisible(false);
  }

  if (!visible || pathname.startsWith("/admin") || pathname.startsWith("/api") || pathname.startsWith("/cookie-preferences")) return null;

  return (
    <>
      {(
    <aside className="still-consent-banner" aria-label="Privacy and analytics preferences" data-testid="analytics-consent-banner">
      <div className="still-consent-copy">
        <p className="still-consent-kicker">YOUR PRIVACY / YOUR CHOICE</p>
        <p>Essential cookies keep the site working. Optional, anonymous usage measurement helps the property understand visits and improve the guest experience.</p>
        <Link href="/cookie-preferences" className="still-consent-link">Read cookie preferences</Link>
      </div>
      <div className="still-consent-actions">
        <button type="button" className="still-consent-accept" onClick={() => choose(true)}>Accept analytics</button>
        <button type="button" className="still-consent-reject" onClick={() => choose(false)}>Only essential</button>
      </div>
    </aside>
      )}
      <style jsx global>{`.still-consent-banner{position:fixed;inset:auto auto 18px max(18px,calc((100vw - 1440px)/2));z-index:1000;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:22px;width:min(760px,calc(100vw - 36px));padding:20px 22px;border:1px solid var(--border);border-radius:20px;background:var(--panel);color:var(--text);box-shadow:0 24px 70px rgba(0,0,0,.28);pointer-events:auto}
.still-consent-copy{min-width:0}
.still-consent-kicker{margin:0 0 7px;color:var(--coral);font:9px var(--mono);letter-spacing:.14em}
.still-consent-copy>p:not(.still-consent-kicker){margin:0;color:var(--text);font-size:12px;line-height:1.7}
.still-consent-link{display:inline-block;margin-top:8px;color:var(--text);font-size:11px;text-decoration:underline;text-underline-offset:3px}
.still-consent-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.still-consent-actions button{min-height:42px;padding:10px 14px;border:1px solid var(--border);border-radius:999px;font-size:10px;font-weight:700;letter-spacing:.04em;cursor:pointer;white-space:nowrap}
.still-consent-accept{background:var(--forest);border-color:var(--forest)!important;color:var(--paper)}
.still-consent-reject{background:transparent;color:var(--text)}
.still-consent-actions button:focus-visible,.still-consent-link:focus-visible{outline:2px solid var(--coral);outline-offset:3px}
@media(max-width:700px){.still-consent-banner{inset:auto 12px 12px;width:auto;grid-template-columns:minmax(0,1fr);gap:14px;padding:16px;border-radius:16px}.still-consent-actions{display:grid;grid-template-columns:1fr 1fr}.still-consent-actions button{width:100%;white-space:normal}}
`}</style>
    </>
  );
}

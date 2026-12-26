"use client";

import "./AnalyticsConsentBanner.global.css";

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
  );
}

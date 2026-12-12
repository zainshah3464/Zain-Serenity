"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function Analytics({ measurementId }: { measurementId: string }) {
  const pathname = usePathname();
  useEffect(() => {
    if (!measurementId) return;
    const w = window as Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
    const hasConsent = () => document.cookie.split("; ").some((item) => item === "analytics_consent=accepted");

    const applyConsent = () => {
      const accepted = hasConsent();
      if (!w.gtag) {
        w.dataLayer = w.dataLayer || [];
        w.gtag = (...args: unknown[]) => { w.dataLayer?.push(args); };
        w.gtag("consent", "default", { analytics_storage: "denied" });
        w.gtag("js", new Date());
      }
      w.gtag("consent", "update", { analytics_storage: accepted ? "granted" : "denied" });
      if (!accepted) return;

      w.gtag("config", measurementId, { page_path: pathname });
      if (document.querySelector('script[data-consent-ga="true"]')) return;
      const script = document.createElement("script");
      script.async = true;
      script.dataset.consentGa = "true";
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
      document.head.appendChild(script);
    };

    applyConsent();
    window.addEventListener("analytics-consent-change", applyConsent);
    return () => window.removeEventListener("analytics-consent-change", applyConsent);
  }, [measurementId, pathname]);
  return null;
}

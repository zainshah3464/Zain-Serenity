"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

type BrowserAnalytics = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
const id = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Array.from({ length: 4 }, () => Math.floor(Math.random() * 0x100000000).toString(16).padStart(8, "0")).join("");
};
function cookieAccepted() { return document.cookie.split(";").some((item) => item.trim() === "analytics_consent=accepted"); }

export default function Analytics({ measurementId }: { measurementId: string }) {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname.startsWith("/admin") || pathname.startsWith("/api")) return;
    const storageKey = "zs_analytics_visitor";
    let visitorId: string;
    let sessionId: string;
    try {
      visitorId = localStorage.getItem(storageKey) || id();
      localStorage.setItem(storageKey, visitorId);
      const lastSeen = Number(sessionStorage.getItem("zs_analytics_last_seen") || 0);
      const existing = sessionStorage.getItem("zs_analytics_session");
      sessionId = existing && Date.now() - lastSeen < 30 * 60_000 ? existing : id();
      sessionStorage.setItem("zs_analytics_session", sessionId);
      sessionStorage.setItem("zs_analytics_last_seen", String(Date.now()));
    } catch { return; }

    const send = (eventName: string, properties: Record<string, string | number | boolean> = {}, durationMs?: number) => {
      if (!cookieAccepted()) return;
      const payload = JSON.stringify({
        visitorId, sessionId, eventName, path: pathname, title: document.title,
        referrer: document.referrer, properties, durationMs,
      });
      try {
        if (navigator.sendBeacon && (eventName === "page_exit" || eventName === "session_start")) {
          navigator.sendBeacon("/api/analytics/events", new Blob([payload], { type: "application/json" }));
        } else {
          void fetch("/api/analytics/events", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: eventName === "page_exit" }).catch(() => undefined);
        }
      } catch { /* Analytics must never interrupt the booking experience. */ }
    };
    const startSessionIfConsented = () => {
      if (!cookieAccepted()) return;
      sessionStorage.setItem("zs_analytics_last_seen", String(Date.now()));
      const eventKey = "zs_analytics_started";
      if (!sessionStorage.getItem(eventKey)) {
        sessionStorage.setItem(eventKey, "1");
        send("session_start");
      }
      send("page_view");
    };
    startSessionIfConsented();
    const startedAt = Date.now();
    const onCustom = (event: Event) => {
      const detail = (event as CustomEvent<{ eventName?: string; properties?: Record<string, string | number | boolean> }>).detail;
      if (detail?.eventName && detail.eventName !== "page_view") send(detail.eventName, detail.properties || {});
    };
    const onExit = () => send("page_exit", {}, Date.now() - startedAt);
    window.addEventListener("zain-analytics-event", onCustom);
    window.addEventListener("analytics-consent-change", startSessionIfConsented);
    window.addEventListener("pagehide", onExit, { once: true });

    const w = window as BrowserAnalytics;
    if (measurementId) {
      const applyConsent = () => {
        if (!w.gtag) {
          w.dataLayer = w.dataLayer || [];
          w.gtag = (...args: unknown[]) => { w.dataLayer?.push(args); };
          w.gtag("consent", "default", { analytics_storage: "denied" });
          w.gtag("js", new Date());
        }
        const accepted = cookieAccepted();
        w.gtag("consent", "update", { analytics_storage: accepted ? "granted" : "denied" });
        if (!accepted) return;
        w.gtag("config", measurementId, { page_path: pathname });
        if (!document.querySelector('script[data-consent-ga="true"]')) {
          const script = document.createElement("script");
          script.async = true;
          script.dataset.consentGa = "true";
          script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(measurementId);
          document.head.appendChild(script);
        }
      };
      applyConsent();
      window.addEventListener("analytics-consent-change", applyConsent);
      return () => {
        window.removeEventListener("analytics-consent-change", applyConsent);
        window.removeEventListener("analytics-consent-change", startSessionIfConsented);
        window.removeEventListener("zain-analytics-event", onCustom);
        window.removeEventListener("pagehide", onExit);
      };
    }
    return () => {
      window.removeEventListener("analytics-consent-change", startSessionIfConsented);
      window.removeEventListener("zain-analytics-event", onCustom);
      window.removeEventListener("pagehide", onExit);
    };
  }, [measurementId, pathname]);
  return null;
}

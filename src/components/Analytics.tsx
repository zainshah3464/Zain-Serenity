"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
type TrackingIds = { visitorId: string; sessionId: string };
const VISITOR_KEY = "zs_analytics_visitor";
const SESSION_KEY = "zs_analytics_session";
const SESSION_STARTED_KEY = "zs_analytics_started";
const LAST_SEEN_KEY = "zs_analytics_last_seen";

function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Array.from({ length: 4 }, () => Math.floor(Math.random() * 0x100000000).toString(16).padStart(8, "0")).join("");
}
function cookieAccepted() {
  return document.cookie.split(";").some((item) => item.trim() === "analytics_consent=accepted");
}

export default function Analytics({ measurementId }: { measurementId: string }) {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/admin") || pathname.startsWith("/api")) return;

    const w = window as AnalyticsWindow;
    let ids: TrackingIds | null = null;
    let pageStartedAt = Date.now();

    const updateGaConsent = () => {
      if (!measurementId) return;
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

    const send = (
      eventName: string,
      properties: Record<string, string | number | boolean> = {},
      durationMs?: number,
    ) => {
      if (!ids || !cookieAccepted()) return;
      const payload = JSON.stringify({
        visitorId: ids.visitorId, sessionId: ids.sessionId, eventName,
        path: pathname, title: document.title, referrer: document.referrer,
        properties, durationMs,
      });
      try {
        if (navigator.sendBeacon && eventName === "page_exit") {
          navigator.sendBeacon("/api/analytics/events", new Blob([payload], { type: "application/json" }));
        } else {
          void fetch("/api/analytics/events", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: payload, keepalive: eventName === "page_exit",
          }).catch(() => undefined);
        }
      } catch {
        // Analytics must never interrupt a reservation or other guest action.
      }
    };

    const startTracking = () => {
      if (!cookieAccepted()) {
        ids = null;
        try {
          localStorage.removeItem(VISITOR_KEY);
          sessionStorage.removeItem(SESSION_KEY);
          sessionStorage.removeItem(SESSION_STARTED_KEY);
          sessionStorage.removeItem(LAST_SEEN_KEY);
        } catch { /* Storage may be unavailable in restricted browser contexts. */ }
        updateGaConsent();
        return;
      }
      try {
        const visitorId = localStorage.getItem(VISITOR_KEY) || createId();
        localStorage.setItem(VISITOR_KEY, visitorId);
        const lastSeen = Number(sessionStorage.getItem(LAST_SEEN_KEY) || 0);
        const existing = sessionStorage.getItem(SESSION_KEY);
        const sessionId = existing && Date.now() - lastSeen < 30 * 60_000 ? existing : createId();
        ids = { visitorId, sessionId };
        sessionStorage.setItem(SESSION_KEY, sessionId);
        sessionStorage.setItem(LAST_SEEN_KEY, String(Date.now()));
        if (sessionStorage.getItem(SESSION_STARTED_KEY) !== sessionId) {
          sessionStorage.setItem(SESSION_STARTED_KEY, sessionId);
          send("session_start");
        }
        send("page_view");
      } catch { ids = null; }
      updateGaConsent();
    };

    const onCustom = (event: Event) => {
      const detail = (event as CustomEvent<{
        eventName?: string;
        properties?: Record<string, string | number | boolean>;
      }>).detail;
      if (detail?.eventName && detail.eventName !== "page_view") send(detail.eventName, detail.properties || {});
    };
    const onExit = () => send("page_exit", {}, Date.now() - pageStartedAt);
    const onConsentChange = () => {
      startTracking();
      if (cookieAccepted()) pageStartedAt = Date.now();
    };
    const onAppInstalled = () => send("pwa_installed", { installPlatform: "browser" });

    startTracking();
    window.addEventListener("zain-analytics-event", onCustom);
    window.addEventListener("analytics-consent-change", onConsentChange);
    window.addEventListener("pagehide", onExit, { once: true });
    window.addEventListener("appinstalled", onAppInstalled, { once: true });

    return () => {
      onExit();
      window.removeEventListener("zain-analytics-event", onCustom);
      window.removeEventListener("analytics-consent-change", onConsentChange);
      window.removeEventListener("pagehide", onExit);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, [measurementId, pathname]);

  return null;
}

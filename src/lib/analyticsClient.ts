"use client";

export function trackAnalyticsEvent(
  eventName: string,
  properties: Record<string, string | number | boolean> = {},
) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("zain-analytics-event", {
    detail: { eventName, properties },
  }));
}

type AnalyticsParams = Record<string, unknown>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export const trackEvent = (eventName: string, params?: AnalyticsParams) => {
  if (typeof window !== "undefined") {
    window.gtag?.("event", eventName, params);
  }
};

export const trackLogin = (method: string) => {
  trackEvent("login", { method });
};

export const trackViewItemList = (items: AnalyticsParams[]) => {
  trackEvent("view_item_list", { items });
};

export const trackViewItem = (item: AnalyticsParams) => {
  trackEvent("view_item", item);
};

export const trackSelectItem = (item: AnalyticsParams) => {
  trackEvent("select_item", item);
};

export const trackBeginCheckout = (params: AnalyticsParams) => {
  trackEvent("begin_checkout", params);
};

export const trackGenerateLead = (params: AnalyticsParams) => {
  trackEvent("generate_lead", params);
};

export const trackClickToCall = (params: AnalyticsParams) => {
  trackEvent("click_to_call", params);
};

export const trackClickEmail = (params: AnalyticsParams) => {
  trackEvent("click_email", params);
};

export const trackClickMap = (params: AnalyticsParams) => {
  trackEvent("click_map", params);
};

export const trackViewGallery = (params: AnalyticsParams) => {
  trackEvent("view_gallery", params);
};

export const trackSearchAvailability = (params: AnalyticsParams) => {
  trackEvent("search_availability", params);
};

export const trackSelectDate = (params: AnalyticsParams) => {
  trackEvent("select_date", params);
};

export const trackAddGuest = (params: AnalyticsParams) => {
  trackEvent("add_guest", params);
};

export const trackViewReviews = (params: AnalyticsParams) => {
  trackEvent("view_reviews", params);
};

export const trackVideoEngagement = (params: AnalyticsParams) => {
  trackEvent("video_engagement", params);
};

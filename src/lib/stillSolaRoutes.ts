export const STILL_SOLA_ROUTES = [
  { area: "guest", screen: "home", path: "/" },
  { area: "guest", screen: "rooms", path: "/rooms" },
  { area: "guest", screen: "room-detail", path: "/rooms/[id]", match: /^\/rooms\/[^/]+$/ },
  { area: "guest", screen: "booking", path: "/booking" },
  { area: "guest", screen: "gallery", path: "/gallery" },
  { area: "guest", screen: "about", path: "/about" },
  { area: "guest", screen: "contact", path: "/contact" },
  { area: "guest", screen: "login", path: "/login" },
  { area: "guest", screen: "register", path: "/register" },
  { area: "guest", screen: "forgot-password", path: "/forgot-password" },
  { area: "guest", screen: "reset-password", path: "/reset-password" },
  { area: "guest", screen: "my-bookings", path: "/my-bookings" },
  { area: "guest", screen: "guest-booking-detail", path: "/my-bookings/[id]", match: /^\/my-bookings\/[^/]+$/ },
  { area: "guest", screen: "voucher", path: "/my-bookings/[id]/voucher", match: /^\/my-bookings\/[^/]+\/voucher$/ },
  { area: "guest", screen: "privacy", path: "/privacy" },
  { area: "guest", screen: "terms", path: "/terms" },
  { area: "guest", screen: "cookie-preferences", path: "/cookie-preferences" },
  { area: "admin", screen: "admin-login", path: "/admin/login" },
  { area: "admin", screen: "admin-dashboard", path: "/admin" },
  { area: "admin", screen: "admin-overview", path: "/admin/overview" },
  { area: "admin", screen: "admin-analytics", path: "/admin/analytics" },
  { area: "admin", screen: "admin-audit-logs", path: "/admin/audit-logs" },
  { area: "admin", screen: "admin-bookings", path: "/admin/bookings" },
  { area: "admin", screen: "admin-booking-detail", path: "/admin/bookings/[id]", match: /^\/admin\/bookings\/[^/]+$/ },
  { area: "admin", screen: "admin-cancellations", path: "/admin/cancellations" },
  { area: "admin", screen: "admin-demo", path: "/admin/demo" },
  { area: "admin", screen: "admin-emails", path: "/admin/emails" },
  { area: "admin", screen: "admin-enquiries", path: "/admin/enquiries" },
  { area: "admin", screen: "admin-gallery", path: "/admin/gallery" },
  { area: "admin", screen: "admin-housekeeping", path: "/admin/housekeeping" },
  { area: "admin", screen: "admin-messages", path: "/admin/messages" },
  { area: "admin", screen: "admin-payments", path: "/admin/payments" },
  { area: "admin", screen: "admin-reports", path: "/admin/reports" },
  { area: "admin", screen: "admin-reviews", path: "/admin/reviews" },
  { area: "admin", screen: "admin-rooms", path: "/admin/rooms" },
  { area: "admin", screen: "admin-room-new", path: "/admin/rooms/new" },
  { area: "admin", screen: "admin-room-edit", path: "/admin/rooms/[id]/edit", match: /^\/admin\/rooms\/[^/]+\/edit$/ },
  { area: "admin", screen: "admin-settings", path: "/admin/settings" },
  { area: "admin", screen: "admin-users", path: "/admin/users" },
  { area: "admin", screen: "admin-visitors", path: "/admin/visitors" },
] as const;

export type StillSolaScreenId = (typeof STILL_SOLA_ROUTES)[number]["screen"];

export function getStillSolaScreenId(pathname: string): StillSolaScreenId | null {
  const path = (pathname.split(/[?#]/, 1)[0] || "/").replace(/\/+$/, "") || "/";
  const exact = STILL_SOLA_ROUTES.find((route) => !("match" in route) && route.path === path);
  if (exact) return exact.screen;

  const dynamic = STILL_SOLA_ROUTES.find((route) => "match" in route && route.match.test(path));
  return dynamic?.screen ?? null;
}

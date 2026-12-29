"use client";

import { usePathname } from "next/navigation";
import PublicPageSkeleton from "@/components/PublicPageSkeleton";
import { getStillSolaScreenId } from "@/lib/stillSolaRoutes";

export default function RouteLoadingSkeleton() {
  const pathname = usePathname() || "/";
  const screen = getStillSolaScreenId(pathname);

  if (screen?.startsWith("admin-")) {
    return null;
  }

  switch (screen) {
    case "home": return <PublicPageSkeleton variant="home" />;
    case "rooms": return <PublicPageSkeleton variant="rooms" />;
    case "room-detail": return <PublicPageSkeleton variant="room" />;
    case "booking": return <PublicPageSkeleton variant="booking" />;
    case "gallery": return <PublicPageSkeleton variant="gallery" />;
    case "about": return <PublicPageSkeleton variant="about" />;
    case "contact": return <PublicPageSkeleton variant="contact" />;
    case "login":
    case "register":
    case "forgot-password":
    case "reset-password": return <PublicPageSkeleton variant="auth" />;
    case "my-bookings": return <PublicPageSkeleton variant="bookings" />;
    case "guest-booking-detail": return <PublicPageSkeleton variant="bookingDetail" />;
    case "voucher": return <PublicPageSkeleton variant="voucher" />;
    case "privacy":
    case "terms": return <PublicPageSkeleton variant="legal" />;
    case "cookie-preferences": return <PublicPageSkeleton variant="cookie" />;
    default: return <PublicPageSkeleton variant="generic" />;
  }
}

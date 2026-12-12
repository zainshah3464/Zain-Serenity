import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
  return { rules: [{ userAgent: "*", allow: ["/", "/about", "/rooms", "/gallery", "/contact"], disallow: ["/admin", "/api", "/my-bookings", "/booking", "/login", "/register", "/reset-password"] }], sitemap: new URL("/sitemap.xml", base).toString() };
}

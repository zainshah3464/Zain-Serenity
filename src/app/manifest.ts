import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Zain's Serenity",
    short_name: "Serenity",
    description: "A thoughtful single-property hospitality experience.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    background_color: "#f8fafc",
    theme_color: "#0e7490",
    orientation: "portrait-primary",
    categories: ["travel", "lifestyle"],
    icons: [
      { src: "/images/favicon/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/images/favicon/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/images/favicon/apple-touch-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
    ],
  };
}

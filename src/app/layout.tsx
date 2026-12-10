import type { Metadata, Viewport } from "next";
import "./globals.css";
import Providers from "@/components/Providers";
import PublicLayoutWrapper from "@/components/PublicLayoutWrapper";
import { HeroLoadingProvider } from "@/components/HeroLoadingContext";
import Script from "next/script";

// ─── Custom SVG Icons (Simple Hut, Teal Theme Colors) ───
// Favicon SVG (scalable, transparent background)
const faviconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="tealGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2dd4bf"/>
      <stop offset="100%" stop-color="#0d9488"/>
    </linearGradient>
  </defs>
  <circle cx="50" cy="50" r="46" fill="url(#tealGrad)"/>
  <!-- Simple Hut - Roof -->
  <polygon points="20,42 50,16 80,42" fill="#FFFFFF"/>
  <!-- Simple Hut - Body -->
  <rect x="28" y="42" width="44" height="36" rx="3" fill="#FFFFFF"/>
  <!-- Simple Door -->
  <rect x="44" y="58" width="12" height="20" rx="2" fill="#0d9488"/>
</svg>
`;

// Apple Touch Icon SVG (opaque, rounded corners)
const appleIconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
  <defs>
    <linearGradient id="appleTealGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2dd4bf"/>
      <stop offset="100%" stop-color="#0d9488"/>
    </linearGradient>
  </defs>
  <rect width="180" height="180" rx="40" fill="url(#appleTealGrad)"/>
  <!-- Simple Hut - Roof (scaled) -->
  <polygon points="36,76 90,30 144,76" fill="#FFFFFF"/>
  <!-- Simple Hut - Body -->
  <rect x="50" y="76" width="80" height="64" rx="4" fill="#FFFFFF"/>
  <!-- Simple Door -->
  <rect x="79" y="104" width="22" height="36" rx="3" fill="#0d9488"/>
</svg>
`;

// Data URLs
const faviconDataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(faviconSvg)}`;
const appleIconDataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(appleIconSvg)}`;

// ─── Professional Metadata ───────────────────────────────
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXTAUTH_URL || "http://localhost:3000"),
  title: { default: "Zain's Serenity | Hospitality Website Demo", template: "%s | Zain's Serenity Demo" },
  description: "A fictional single-property hospitality website demo and software development portfolio project. Property details and content are illustrative placeholders.",
  keywords: ["hospitality website demo", "hotel website template", "single-property booking website", "Zain's Serenity demo"],
  authors: [{ name: "Zain Shah" }],
  creator: "Zain Shah",
  publisher: "Ceylivo Studio",
  openGraph: {
    type: "website",
    siteName: "Zain's Serenity Demo",
    title: "Zain's Serenity | Hospitality Website Demo",
    description: "A fictional single-property hospitality website demonstration.",
    images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: "Zain's Serenity hospitality website demo" }],
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Zain's Serenity | Hospitality Website Demo",
    description: "A fictional single-property hospitality website demonstration.",
    images: ["/images/og-image.jpg"],
  },
  icons: {
    icon: [{ url: faviconDataUrl, type: "image/svg+xml", sizes: "any" }],
    apple: [{ url: appleIconDataUrl, sizes: "180x180", type: "image/svg+xml" }],
    shortcut: faviconDataUrl,
  },
  manifest: "/images/favicon/manifest.json",
  robots: { index: true, follow: true },
  category: "technology",
};

// ─── Viewport & Theme ────────────────────────────────────
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0d9488", // teal-600
  colorScheme: "light",
};

// ─── Root Layout ─────────────────────────────────────────
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-gradient-to-b from-white via-green-50/10 to-gray-50 text-gray-800 antialiased">
        {process.env.NEXT_PUBLIC_GA_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}', {
                  page_path: window.location.pathname,
                });
              `}
            </Script>
          </>
        ) : null}

        <HeroLoadingProvider>
          <Providers>
            <PublicLayoutWrapper>{children}</PublicLayoutWrapper>
          </Providers>
        </HeroLoadingProvider>
      </body>
    </html>
  );
}
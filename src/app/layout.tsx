import type { Metadata, Viewport } from "next";
import "./globals.css";
import Providers from "@/components/Providers";
import PublicLayoutWrapper from "@/components/PublicLayoutWrapper";
import { HeroLoadingProvider } from "@/components/HeroLoadingContext";
import Analytics from "@/components/Analytics";
import AnalyticsConsentBanner from "@/components/AnalyticsConsentBanner";
import Script from "next/script";
import StyledJsxRegistry from "@/components/StyledJsxRegistry";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXTAUTH_URL || "http://localhost:3000",
  ),
  title: {
    default: "Zain's Serenity | Hospitality Website Demo",
    template: "%s | Zain's Serenity Demo",
  },
  description:
    "A fictional single-property hospitality website demo and software development portfolio project. Property details and content are illustrative placeholders.",
  keywords: [
    "hospitality website demo",
    "hotel website template",
    "single-property booking website",
    "Zain's Serenity demo",
  ],
  authors: [{ name: "Ceylivo Studio", url: "https://github.com/ceylivo" }],
  publisher: "Ceylivo Studio",
  openGraph: {
    type: "website",
    siteName: "Zain's Serenity Demo",
    title: "Zain's Serenity | Hospitality Website Demo",
    description: "A fictional single-property hospitality website demonstration.",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Zain's Serenity hospitality website demo",
      },
    ],
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Zain's Serenity | Hospitality Website Demo",
    description: "A fictional single-property hospitality website demonstration.",
    images: ["/images/og-image.jpg"],
  },
  icons: {
    icon: [
      {
        url: "/brand/favicon-light.svg",
        type: "image/svg+xml",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/brand/favicon-dark.svg",
        type: "image/svg+xml",
        media: "(prefers-color-scheme: dark)",
      },
    ],
    apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
  robots: { index: true, follow: true },
  category: "technology",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#F1EFE6",
  colorScheme: "light dark",
};

const themeBootstrap = `(function(){function setTheme(theme){document.documentElement.dataset.theme=theme;var meta=document.querySelector('meta[name="theme-color"]');if(!meta){meta=document.createElement('meta');meta.setAttribute('name','theme-color');(document.head||document.documentElement).appendChild(meta);}meta.setAttribute('content',theme==='dark'?'#0E1510':'#F1EFE6');}try{var saved=window.localStorage.getItem('still-theme');var selected=saved==='dark'||saved==='light'?saved:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');setTheme(selected);}catch(_){setTheme('light');}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <Script
          id="still-theme-bootstrap"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeBootstrap }}
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <Analytics measurementId={process.env.NEXT_PUBLIC_GA_ID || ""} />
        <AnalyticsConsentBanner />
        <StyledJsxRegistry>
          <HeroLoadingProvider>
            <Providers>
              <PublicLayoutWrapper>{children}</PublicLayoutWrapper>
            </Providers>
          </HeroLoadingProvider>
        </StyledJsxRegistry>
      </body>
    </html>
  );
}

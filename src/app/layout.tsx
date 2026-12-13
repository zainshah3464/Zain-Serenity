import type { Metadata, Viewport } from "next";
import "./globals.css";
import Providers from "@/components/Providers";
import PublicLayoutWrapper from "@/components/PublicLayoutWrapper";
import { HeroLoadingProvider } from "@/components/HeroLoadingContext";
import Analytics from "@/components/Analytics";

// ─── Professional Metadata ───────────────────────────────
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXTAUTH_URL || "http://localhost:3000"),
  title: { default: "Zain's Serenity | Hospitality Website Demo", template: "%s | Zain's Serenity Demo" },
  description: "A fictional single-property hospitality website demo and software development portfolio project. Property details and content are illustrative placeholders.",
  keywords: ["hospitality website demo", "hotel website template", "single-property booking website", "Zain's Serenity demo"],
  authors: [{ name: "Zain Shah", url: "https://github.com/zainshah3464" }, { name: "Ceylivo Studio", url: "https://github.com/ceylivo" }],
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
    icon: [
      { url: "/brand/favicon-light.svg", type: "image/svg+xml", media: "(prefers-color-scheme: light)" },
      { url: "/brand/favicon-dark.svg", type: "image/svg+xml", media: "(prefers-color-scheme: dark)" },
    ],
    apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
  robots: { index: true, follow: true },
  category: "technology",
};

// ─── Viewport & Theme ────────────────────────────────────
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#F1EFE6",
  colorScheme: "light",
};

// ─── Root Layout ─────────────────────────────────────────
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col antialiased">
        <Analytics measurementId={process.env.NEXT_PUBLIC_GA_ID || ""} />

        <HeroLoadingProvider>
          <Providers>
            <PublicLayoutWrapper>{children}</PublicLayoutWrapper>
          </Providers>
        </HeroLoadingProvider>
      </body>
    </html>
  );
}
import type { Metadata } from "next";
import AboutContent from "@/components/AboutContent";

export const metadata: Metadata = {
  title: "About This Demo | Zain's Serenity",
  description: "The illustrative story and design direction behind this single-property hospitality website demo.",
};

export default function AboutPage() {
  return <AboutContent />;
}

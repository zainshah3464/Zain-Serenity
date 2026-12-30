"use client";


import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BedDouble, CalendarDays, CheckCircle2, Clock3, MessageCircle, MapPin, Search, ShieldCheck, ChevronLeft, ChevronRight, Waves, Leaf } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useMediaQuery } from "@/hooks/useMediaQuery";
type Milestone = { year: string; event: string };
type PropertyProfile = {
  propertyName: string;
  tagline: string;
  address: string;
  aboutTitle: string;
  aboutIntroduction: string;
  aboutMilestones: Milestone[];
};

const initialProfile: PropertyProfile = {
  propertyName: "Zain’s Serenity",
  tagline: "Rooms, reservations and guest information, in one place.",
  address: "Coastal Road, Crystal Cove, Grand Gaube, Mauritius",
  aboutTitle: "A story shaped by the sea",
  aboutIntroduction: "Explore room options, plan your dates, review property information and connect with the team through one clear guest journey.",
  aboutMilestones: [],
};

const journey = [
  { number: "01", icon: Search, title: "Discover the rooms", copy: "Browse active room listings and compare photographs, capacity, amenities and nightly rates.", href: "/rooms", action: "EXPLORE ROOMS" },
  { number: "02", icon: CalendarDays, title: "Plan your stay", copy: "Choose check-in and check-out dates, enter your guest count and review availability information.", href: "/rooms", action: "FIND A STAY" },
  { number: "03", icon: ShieldCheck, title: "Review the details", copy: "See the current room price, configured services, taxes, arrival notes and cancellation policy.", href: "/rooms", action: "VIEW ROOM DETAILS" },
  { number: "04", icon: MessageCircle, title: "Stay connected", copy: "Send a property enquiry, sign in to revisit reservation information and contact the team.", href: "/contact", action: "CONTACT THE TEAM" },
];

const heroScenes = [
  { kicker: "THE SETTING", title: "A slower kind of arrival.", copy: "A visual introduction to the property and the guest experience.", image: "/images/about/discovery.jpg", alt: "Coastal property showcase scene" },
  { kicker: "THE DETAILS", title: "Spaces shaped around comfort.", copy: "Room information, thoughtful details and a clear view of what is available.", image: "/images/about/first-stone.jpg", alt: "Hospitality design and room detail" },
  { kicker: "THE EXPERIENCE", title: "Find your own rhythm.", copy: "Explore the spaces, amenities and information that help guests plan a stay.", image: "/images/about/rising.jpg", alt: "Property experience showcase" },
  { kicker: "THE GUEST JOURNEY", title: "Everything in its place.", copy: "From choosing a room to reviewing reservation details, each step connects.", image: "/images/about/the-soul.jpg", alt: "A calm hospitality experience" },
];

const storyChapters = [
  { number: "01", label: "DISCOVER", title: "Start with the place.", copy: "Introduce the setting, the property profile and the visual character of the stay. Replace demonstration imagery with approved property photography.", image: "/images/about/discovery.jpg", alt: "Property discovery showcase" },
  { number: "02", label: "EXPLORE", title: "See the details clearly.", copy: "Bring room photographs, capacity, amenities and practical information together before a guest chooses their dates.", image: "/images/about/first-stone.jpg", alt: "Room and hospitality design detail" },
  { number: "03", label: "CONNECT", title: "Keep the journey simple.", copy: "Make it easy to review arrival information, contact the property and return to a reservation when needed.", image: "/images/about/rising.jpg", alt: "Hospitality guest experience" },
];

const values = [
  { icon: BedDouble, title: "Useful room information", copy: "Clear photographs, capacity, amenities and rates help guests compare the available rooms." },
  { icon: ShieldCheck, title: "Confident decisions", copy: "Policies, stay details and reservation summaries remain visible throughout the booking journey." },
  { icon: MessageCircle, title: "Connected support", copy: "Contact and booking conversations give guests a direct route to the property team." },
];

const highlights = [
  { icon: Search, title: "Discover", copy: "Explore the room collection and property gallery." },
  { icon: CalendarDays, title: "Plan", copy: "Choose dates and guest numbers before requesting a stay." },
  { icon: Waves, title: "Understand", copy: "Review property details, amenities and arrival information." },
  { icon: Leaf, title: "Stay connected", copy: "Return to booking information and contact the property." },
];

export default function AboutContent() {
  const [profile, setProfile] = useState<PropertyProfile>(initialProfile);
  const [activeScene, setActiveScene] = useState(0);
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveScene((current) => (current + 1) % heroScenes.length);
    }, 7_500);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  const showScene = (index: number) => {
    setActiveScene((index + heroScenes.length) % heroScenes.length);
  };

  const activeHero = heroScenes[activeScene];

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/property-settings", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Property profile unavailable");
        return response.json();
      })
      .then((settings) => {
        setProfile((current) => ({
          propertyName: typeof settings.propertyName === "string" && settings.propertyName.trim() ? settings.propertyName : current.propertyName,
          tagline: typeof settings.tagline === "string" && settings.tagline.trim() ? settings.tagline : current.tagline,
          address: typeof settings.address === "string" && settings.address.trim() ? settings.address : current.address,
          aboutTitle: typeof settings.aboutTitle === "string" && settings.aboutTitle.trim() ? settings.aboutTitle : current.aboutTitle,
          aboutIntroduction: typeof settings.aboutIntroduction === "string" && settings.aboutIntroduction.trim() ? settings.aboutIntroduction : current.aboutIntroduction,
          aboutMilestones: Array.isArray(settings.aboutMilestones)
            ? settings.aboutMilestones.filter((item: unknown): item is Milestone =>
                typeof item === "object" && item !== null && "year" in item && "event" in item &&
                typeof item.year === "string" && typeof item.event === "string" &&
                item.year.trim().length > 0 && item.event.trim().length > 0)
            : current.aboutMilestones,
        }));
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  const hasTimeline = profile.aboutMilestones.length > 0;
  const mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(profile.address);

  return (
    <>
      <style jsx global>{`
.still-about-content {
  width:100%;
  max-width:100%;
  min-width:0;
  overflow-x:clip;
  isolation:isolate;
  color:var(--st-forest-ink);
  background:var(--st-warm-paper);
}
.still-about-content :where(section,article,header,div) { min-width:0; }
.still-about-content :where(h1,h2,h3,h4) {
  margin:0;
  color:var(--st-forest-ink);
  font-family:var(--st-serif);
  font-weight:400;
  letter-spacing:-.05em;
  line-height:1.02;
  text-wrap:balance;
}
.still-about-content p { margin:0; color:var(--st-muted-ink); line-height:1.8; }
.still-about-content .still-about-eyebrow {
  display:flex;
  align-items:center;
  gap:9px;
  color:var(--st-clay-coral);
  font:9px/1.5 var(--st-mono);
  letter-spacing:.16em;
  text-transform:uppercase;
}
.still-about-content .still-about-eyebrow::before { content:""; width:22px; height:1px; flex:none; background:var(--st-clay-coral); }
.still-about-content .still-about-hero {
  position:relative;
  display:grid;
  grid-template-columns:minmax(0,1.02fr) minmax(360px,.98fr);
  align-items:center;
  gap:clamp(32px,5vw,84px);
  width:min(100%,1600px);
  min-height:clamp(560px,54vw,740px);
  margin:0 auto;
  padding:clamp(34px,5vw,76px) var(--st-content-gutter);
}
.still-about-content .still-about-hero-copy {
  display:flex;
  flex-direction:column;
  align-items:flex-start;
  justify-content:center;
  gap:22px;
  width:100%;
  max-width:720px;
  min-width:0;
  margin:0;
}
.still-about-content .still-about-hero h1 {
  max-width:760px;
  font-size:clamp(48px,6.2vw,92px);
  line-height:.94;
  letter-spacing:-.065em;
}
.still-about-content .still-about-hero h1 em,
.still-about-content h2 em { color:var(--st-clay-coral); font-weight:400; }
.still-about-content .still-about-lead {
  max-width:60ch;
  color:var(--st-muted-ink);
  font-size:clamp(14px,1.1vw,17px);
  line-height:1.85;
}
.still-about-content .still-about-hero-actions {
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  gap:12px 20px;
}
.still-about-content .still-about-primary-link,
.still-about-content .still-about-cta-button {
  display:inline-flex;
  min-height:46px;
  align-items:center;
  justify-content:center;
  gap:10px;
  padding:12px 19px;
  border:1px solid var(--st-volt-citron);
  border-radius:999px;
  background:var(--st-volt-citron);
  color:#17211B;
  font:600 9px/1.3 var(--st-mono);
  letter-spacing:.1em;
  text-transform:uppercase;
  transition:transform .2s ease,filter .2s ease;
}
.still-about-content .still-about-primary-link:hover,
.still-about-content .still-about-cta-button:hover { transform:translateY(-2px); filter:brightness(.96); }
.still-about-content .still-about-secondary-link,
.still-about-content .still-about-cta-secondary,
.still-about-content .still-about-text-link {
  display:inline-flex;
  min-height:42px;
  align-items:center;
  gap:8px;
  color:var(--st-forest-ink);
  font:9px/1.4 var(--st-mono);
  letter-spacing:.08em;
  text-transform:uppercase;
  transition:color .18s ease;
}
.still-about-content .still-about-secondary-link:hover,
.still-about-content .still-about-cta-secondary:hover,
.still-about-content .still-about-text-link:hover { color:var(--st-clay-coral); }
.still-about-content .still-about-property-note {
  display:grid;
  gap:7px;
  width:min(100%,430px);
  margin-top:9px;
  padding:18px 0 0;
  border-top:1px solid var(--st-line);
}
.still-about-content .still-about-property-note span {
  color:var(--st-muted-ink);
  font:8px var(--st-mono);
  letter-spacing:.14em;
}
.still-about-content .still-about-property-note strong { color:var(--st-forest-ink); font:400 20px/1.25 var(--st-serif); }
.still-about-content .still-about-property-note a {
  display:flex;
  align-items:flex-start;
  gap:7px;
  color:var(--st-muted-ink);
  font-size:11px;
  line-height:1.6;
  overflow-wrap:anywhere;
}
.still-about-content .still-about-property-note a:hover { color:var(--st-clay-coral); }
.still-about-content .still-about-property-note a svg { flex:none; margin-top:2px; }
.still-about-content .still-about-hero-image {
  position:relative;
  display:block;
  width:100%;
  min-width:0;
  height:clamp(390px,42vw,610px);
  min-height:0;
  aspect-ratio:4/5;
  overflow:hidden;
  isolation:isolate;
  border:1px solid var(--st-line);
  border-radius:clamp(18px,2vw,28px);
  background:var(--st-paper-muted);
  box-shadow:var(--st-shadow);
}
.still-about-content .still-about-hero-scene {
  position:absolute;
  inset:0;
  z-index:1;
  width:100%;
  height:100%;
  pointer-events:none;
}
.still-about-content .still-about-hero-scene img { object-fit:cover; }
.still-about-content .still-about-image-caption {
  position:absolute;
  right:0;
  bottom:0;
  left:0;
  z-index:2;
  display:grid;
  gap:7px;
  padding:clamp(18px,3vw,30px);
  background:linear-gradient(0deg,rgba(14,21,16,.88),rgba(14,21,16,.44) 72%,transparent);
  color:#F1EFE6;
}
.still-about-content .still-about-image-caption span { color:var(--st-volt-citron); font:8px var(--st-mono); letter-spacing:.14em; }
.still-about-content .still-about-image-caption strong { color:#F1EFE6; font:400 clamp(24px,3vw,38px)/1.05 var(--st-serif); }
.still-about-content .still-about-image-caption p { max-width:48ch; color:rgba(241,239,230,.78); font-size:12px; line-height:1.6; }
.still-about-content .still-about-hero-controls {
  position:absolute;
  right:16px;
  top:16px;
  z-index:4;
  display:flex;
  align-items:center;
  gap:7px;
  padding:7px;
  border:1px solid rgba(241,239,230,.24);
  border-radius:999px;
  background:rgba(14,21,16,.6);
  backdrop-filter:blur(12px);
}
.still-about-content .still-about-hero-controls button {
  display:grid;
  width:36px;
  height:36px;
  min-width:36px;
  place-items:center;
  border:1px solid rgba(241,239,230,.2);
  border-radius:50%;
  background:rgba(14,21,16,.42);
  color:#F1EFE6;
  cursor:pointer;
  transition:background .18s ease,color .18s ease;
}
.still-about-content .still-about-hero-controls button:hover { background:var(--st-volt-citron); color:#17211B; }
.still-about-content .still-about-hero-controls button:focus-visible { outline:2px solid var(--st-volt-citron); outline-offset:3px; }
.still-about-content .still-about-hero-dots { display:flex; align-items:center; gap:5px; }
.still-about-content .still-about-hero-dots button {
  width:7px;
  height:7px;
  min-width:7px;
  min-height:7px;
  padding:0;
  border:0;
  border-radius:99px;
  background:rgba(241,239,230,.44);
}
.still-about-content .still-about-hero-dots button.is-active { width:18px; background:var(--st-volt-citron); }
.still-about-content .still-about-hero-index {
  position:absolute;
  right:var(--st-content-gutter);
  bottom:18px;
  color:var(--st-muted-ink);
  font:8px var(--st-mono);
  letter-spacing:.14em;
}
.still-about-content .still-about-intro {
  display:grid;
  grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);
  gap:clamp(24px,5vw,80px);
  align-items:end;
  width:min(100%,1600px);
  margin:0 auto;
  padding:clamp(40px,6vw,84px) var(--st-content-gutter);
  border-top:1px solid var(--st-line);
  border-bottom:1px solid var(--st-line);
  background:var(--st-paper-muted);
}
.still-about-content .still-about-intro h2,
.still-about-content .still-about-section-heading h2,
.still-about-content .still-about-story-copy h2,
.still-about-content .still-about-highlights h2,
.still-about-content .still-about-cta h2 {
  margin-top:13px;
  font-size:clamp(34px,4.2vw,58px);
  line-height:1;
}
.still-about-content .still-about-intro>p { max-width:66ch; font-size:13px; }
.still-about-content .still-about-journey,
.still-about-content .still-about-chapters,
.still-about-content .still-about-values,
.still-about-content .still-about-timeline {
  width:min(100%,1600px);
  margin:0 auto;
  padding:clamp(52px,7vw,100px) var(--st-content-gutter);
}
.still-about-content .still-about-section-heading { max-width:760px; margin:0 0 30px; }
.still-about-content .still-about-section-heading>p:last-child { max-width:62ch; margin-top:13px; font-size:13px; }
.still-about-content .still-about-journey-grid {
  display:grid;
  grid-template-columns:repeat(4,minmax(0,1fr));
  gap:12px;
}
.still-about-content .still-about-journey-card {
  display:flex;
  min-width:0;
  flex-direction:column;
  align-items:flex-start;
  min-height:240px;
  padding:clamp(18px,2vw,26px);
  border:1px solid var(--st-line);
  border-radius:16px;
  background:var(--st-soft-surface);
}
.still-about-content .still-about-step-top { display:flex; width:100%; justify-content:space-between; align-items:center; color:var(--st-clay-coral); }
.still-about-content .still-about-step-top span { font:9px var(--st-mono); letter-spacing:.14em; }
.still-about-content .still-about-journey-card h3 { margin:28px 0 8px; font-size:24px; }
.still-about-content .still-about-journey-card p { font-size:12px; line-height:1.7; }
.still-about-content .still-about-journey-card>a {
  display:inline-flex; align-items:center; gap:8px; margin-top:auto; padding-top:18px;
  color:var(--st-forest-ink); font:8px var(--st-mono); letter-spacing:.09em;
}
.still-about-content .still-about-journey-card>a:hover { color:var(--st-clay-coral); }
.still-about-content .still-about-chapters-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:18px; }
.still-about-content .still-about-chapter-card {
  min-width:0; overflow:hidden; border:1px solid var(--st-line); border-radius:18px;
  background:var(--st-soft-surface); box-shadow:var(--st-shadow-sm);
}
.still-about-content .still-about-chapter-image { position:relative; width:100%; aspect-ratio:1.28; overflow:hidden; background:var(--st-paper-muted); }
.still-about-content .still-about-chapter-image img { object-fit:cover; transition:transform .5s ease; }
.still-about-content .still-about-chapter-card:hover .still-about-chapter-image img { transform:scale(1.025); }
.still-about-content .still-about-chapter-image>span {
  position:absolute; top:14px; left:14px; display:grid; width:34px; height:34px; place-items:center;
  border:1px solid rgba(241,239,230,.5); border-radius:50%; background:rgba(14,21,16,.68);
  color:#F1EFE6; font:9px var(--st-mono);
}
.still-about-content .still-about-chapter-copy { display:grid; gap:9px; padding:20px; }
.still-about-content .still-about-chapter-copy h3 { font-size:25px; }
.still-about-content .still-about-chapter-copy>p:last-child { font-size:12px; line-height:1.7; }
.still-about-content .still-about-story {
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,1fr);
  align-items:stretch;
  width:min(100%,1600px);
  margin:0 auto;
  padding:0 var(--st-content-gutter) clamp(52px,7vw,100px);
}
.still-about-content .still-about-story-image { position:relative; min-height:420px; overflow:hidden; border-radius:20px 0 0 20px; background:var(--st-paper-muted); }
.still-about-content .still-about-story-image img { object-fit:cover; }
.still-about-content .still-about-story-copy {
  display:flex; flex-direction:column; align-items:flex-start; justify-content:center; min-width:0;
  gap:15px; padding:clamp(26px,4vw,58px); border:1px solid var(--st-line);
  border-left:0; border-radius:0 20px 20px 0; background:var(--st-paper-muted);
}
.still-about-content .still-about-story-copy h2 { margin:0; }
.still-about-content .still-about-story-copy>p { max-width:66ch; font-size:13px; }
.still-about-content .still-about-facts { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:11px 16px; width:100%; padding:16px 0; border-top:1px solid var(--st-line); border-bottom:1px solid var(--st-line); }
.still-about-content .still-about-facts>div { display:flex; align-items:center; gap:9px; color:var(--st-muted-ink); font-size:11px; }
.still-about-content .still-about-facts svg { flex:none; color:var(--st-clay-coral); }
.still-about-content .still-about-values-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:14px; }
.still-about-content .still-about-value-card {
  min-width:0; padding:26px; border:1px solid var(--st-line); border-radius:16px; background:var(--st-soft-surface);
}
.still-about-content .still-about-value-icon { display:grid; width:42px; height:42px; place-items:center; border-radius:12px; background:var(--st-paper-muted); color:var(--st-clay-coral); }
.still-about-content .still-about-value-card h3 { margin:22px 0 8px; font-size:24px; }
.still-about-content .still-about-value-card p { font-size:12px; }
.still-about-content .still-about-highlights {
  padding:clamp(48px,6vw,86px) var(--st-content-gutter);
  background:var(--st-deep-forest);
  color:var(--st-warm-paper);
}
.still-about-content .still-about-highlights :where(h2,p) { color:var(--st-warm-paper); }
.still-about-content .still-about-highlights-heading {
  display:flex; align-items:flex-end; justify-content:space-between; gap:20px;
  width:min(100%,1400px); margin:0 auto 28px;
}
.still-about-content .still-about-highlights-heading>span {
  display:inline-flex; align-items:center; gap:7px; color:var(--st-moss-mineral); font:8px var(--st-mono); letter-spacing:.12em;
}
.still-about-content .still-about-highlights-track {
  display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px;
  width:min(100%,1400px); margin:0 auto;
}
.still-about-content .still-about-highlight-card {
  display:flex; min-width:0; flex-direction:column; align-items:flex-start; min-height:220px;
  padding:22px; border:1px solid rgba(241,239,230,.16); border-radius:15px; background:rgba(241,239,230,.045);
}
.still-about-content .still-about-highlight-card>svg { margin:22px 0 12px; color:var(--st-volt-citron); }
.still-about-content .still-about-highlight-index { color:var(--st-moss-mineral); font:8px var(--st-mono); }
.still-about-content .still-about-highlight-card h3 { color:var(--st-warm-paper); font-size:23px; }
.still-about-content .still-about-highlight-card p { margin-top:7px; color:rgba(241,239,230,.68); font-size:12px; }
.still-about-content .still-about-timeline-list { display:grid; gap:0; margin:25px 0 0; padding:0; list-style:none; }
.still-about-content .still-about-timeline-list li {
  display:grid; grid-template-columns:120px minmax(0,1fr); gap:22px; align-items:start;
  padding:18px 0; border-top:1px solid var(--st-line);
}
.still-about-content .still-about-timeline-list li>span { color:var(--st-clay-coral); font:10px var(--st-mono); letter-spacing:.1em; }
.still-about-content .still-about-timeline-list li>p { color:var(--st-forest-ink); font:400 21px/1.4 var(--st-serif); }
.still-about-content .still-about-timeline-empty {
  display:flex; flex-wrap:wrap; justify-content:space-between; gap:10px 20px; margin-top:25px;
  padding:19px 22px; border:1px dashed var(--st-line); border-radius:14px; background:var(--st-soft-surface);
}
.still-about-content .still-about-timeline-empty p { color:var(--st-forest-ink); font-size:12px; }
.still-about-content .still-about-timeline-empty span { color:var(--st-muted-ink); font-size:10px; }
.still-about-content .still-about-cta {
  display:flex; align-items:center; justify-content:space-between; gap:30px;
  width:min(calc(100% - 2 * var(--st-content-gutter)),1480px);
  margin:0 auto clamp(38px,5vw,70px);
  padding:clamp(28px,4vw,52px);
  border:1px solid var(--st-line); border-radius:20px; background:var(--st-paper-muted);
}
.still-about-content .still-about-cta>div:first-child { max-width:720px; }
.still-about-content .still-about-cta h2 { margin:10px 0; }
.still-about-content .still-about-cta>div:first-child>p:last-child { font-size:12px; }
.still-about-content .still-about-cta-actions { display:flex; flex-direction:column; align-items:flex-start; gap:9px; flex:none; }
.still-about-content .still-about-disclaimer {
  max-width:1480px; margin:0 auto; padding:0 var(--st-content-gutter) 25px;
  color:var(--st-muted-ink); font:8px/1.7 var(--st-mono); letter-spacing:.055em; text-transform:uppercase;
}
@media(max-width:1100px) {
  .still-about-content .still-about-hero { grid-template-columns:minmax(0,1fr) minmax(300px,.85fr); }
  .still-about-content .still-about-journey-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .still-about-content .still-about-highlights-track { grid-template-columns:repeat(2,minmax(0,1fr)); }
}
@media(max-width:800px) {
  .still-about-content .still-about-hero {
    grid-template-columns:minmax(0,1fr);
    gap:24px;
    min-height:0;
    padding:36px var(--st-content-gutter) 42px;
  }
  .still-about-content .still-about-hero-copy { max-width:720px; }
  .still-about-content .still-about-hero-image { height:clamp(320px,66vw,500px); aspect-ratio:16/10; }
  .still-about-content .still-about-hero-index { display:none; }
  .still-about-content .still-about-intro { grid-template-columns:1fr; gap:16px; }
  .still-about-content .still-about-chapters-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .still-about-content .still-about-story { grid-template-columns:1fr; }
  .still-about-content .still-about-story-image { min-height:340px; border-radius:18px 18px 0 0; }
  .still-about-content .still-about-story-copy { border-left:1px solid var(--st-line); border-radius:0 0 18px 18px; }
  .still-about-content .still-about-values-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .still-about-content .still-about-cta { align-items:flex-start; flex-direction:column; }
  .still-about-content .still-about-cta-actions { flex-direction:row; flex-wrap:wrap; }
}
@media(max-width:560px) {
  .still-about-content .still-about-hero { padding:26px 18px 34px; }
  .still-about-content .still-about-hero h1 { font-size:clamp(42px,11vw,62px); }
  .still-about-content .still-about-hero-image { height:clamp(280px,82vw,380px); }
  .still-about-content .still-about-hero-controls { top:10px; right:10px; gap:4px; padding:5px; }
  .still-about-content .still-about-hero-controls button { width:32px; height:32px; min-width:32px; }
  .still-about-content .still-about-image-caption { padding:16px; }
  .still-about-content .still-about-intro,
  .still-about-content .still-about-journey,
  .still-about-content .still-about-chapters,
  .still-about-content .still-about-values,
  .still-about-content .still-about-timeline { padding-inline:18px; }
  .still-about-content .still-about-journey-grid,
  .still-about-content .still-about-chapters-grid,
  .still-about-content .still-about-values-grid,
  .still-about-content .still-about-highlights-track { grid-template-columns:1fr; }
  .still-about-content .still-about-journey-card { min-height:200px; }
  .still-about-content .still-about-chapter-image { aspect-ratio:1.35; }
  .still-about-content .still-about-story { padding-inline:18px; }
  .still-about-content .still-about-story-image { min-height:270px; }
  .still-about-content .still-about-story-copy { padding:23px 20px; }
  .still-about-content .still-about-facts { grid-template-columns:1fr; }
  .still-about-content .still-about-highlights { padding-inline:18px; }
  .still-about-content .still-about-highlights-heading { align-items:flex-start; flex-direction:column; }
  .still-about-content .still-about-highlight-card { min-height:180px; }
  .still-about-content .still-about-timeline-list li { grid-template-columns:76px minmax(0,1fr); gap:12px; }
  .still-about-content .still-about-timeline-list li>p { font-size:18px; }
  .still-about-content .still-about-cta { width:calc(100% - 36px); padding:24px 20px; }
  .still-about-content .still-about-cta-actions { flex-direction:column; align-items:flex-start; }
}
@media(prefers-reduced-motion:reduce) {
  .still-about-content :where(a,button,img) { transition-duration:.01ms!important; }
}
`}</style>
    <div className={`page min-w-0 isolate still-about-content page-shell`} data-sola-screen="about">
      <section className="still-about-hero" aria-labelledby="about-title">
        <div className="still-about-hero-copy">
          <p className="still-about-eyebrow">THE PROPERTY / OUR STORY</p>
          <h1 id="about-title">
            {profile.aboutTitle.split(" ").slice(0, -2).join(" ") || profile.aboutTitle}
            {profile.aboutTitle.split(" ").length > 2 && <> <em>{profile.aboutTitle.split(" ").slice(-2).join(" ")}</em></>}
          </h1>
          <p className="still-about-lead">{profile.aboutIntroduction}</p>
          <div className="still-about-hero-actions">
            <Link href="/rooms" className="still-about-primary-link">EXPLORE THE ROOMS <ArrowUpRight size={15} aria-hidden="true" /></Link>
            <Link href="/contact" className="still-about-secondary-link">SPEAK TO THE TEAM <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
          <div className="still-about-property-note">
            <span>01 / PROPERTY PROFILE</span>
            <strong>{profile.propertyName}</strong>
            <a href={mapsUrl} target="_blank" rel="noreferrer"><MapPin size={13} aria-hidden="true" /> {profile.address}</a>
          </div>
        </div>
        <div className="still-about-hero-image" aria-label="Property story carousel">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeHero.image}
              className="still-about-hero-scene"
              initial={{ opacity: 0, scale: 1.035 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.015 }}
              transition={{ duration: 0.65, ease: [0.2, 0.72, 0.2, 1] }}
            >
              <Image src={activeHero.image} alt={activeHero.alt} fill priority sizes="(max-width: 820px) 100vw, 52vw" className="object-cover" />
              <div className="still-about-image-caption">
                <span>{String(activeScene + 1).padStart(2, "0")} / 04 · {activeHero.kicker}</span>
                <strong>{activeHero.title}</strong>
                <p>{activeHero.copy}</p>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="still-about-hero-controls" aria-label="Story scene controls">
            <button type="button" onClick={() => showScene(activeScene - 1)} aria-label="Previous story scene"><ChevronLeft size={18} /></button>
            <div className="still-about-hero-dots">
              {heroScenes.map((scene, index) => (
                <button key={scene.kicker} type="button" onClick={() => showScene(index)} aria-label={"Show scene " + (index + 1) + ": " + scene.kicker} aria-pressed={activeScene === index} className={activeScene === index ? "is-active" : ""} />
              ))}
            </div>
            <button type="button" onClick={() => showScene(activeScene + 1)} aria-label="Next story scene"><ChevronRight size={18} /></button>
          </div>
        </div>
        <span className="still-about-hero-index" aria-hidden="true">01 — 04</span>
      </section>

      <section className="still-about-intro section">
        <div><p className="still-about-eyebrow">A MORE CONSIDERED GUEST JOURNEY</p><h2>Good stays begin with <em>good information.</em></h2></div>
        <p>This hospitality website brings the practical parts of planning a stay into one clear experience: room discovery, date selection, reservation details and a direct way to contact the property. The information shown across this portfolio demonstration is illustrative until replaced with verified client content.</p>
      </section>

      <section className="still-about-journey" aria-labelledby="about-journey-title">
        <header className="still-about-section-heading section-head">
          <p className="still-about-eyebrow">FROM DISCOVERY TO ARRIVAL</p>
          <h2 id="about-journey-title">A stay, <em>step by step.</em></h2>
          <p>Each step connects to an existing part of the guest website.</p>
        </header>
        <div className="still-about-journey-grid why-grid">
          {journey.map((step) => (
            <article className="still-about-journey-card why-card" key={step.number}>
              <div className="still-about-step-top"><span>{step.number}</span><step.icon size={21} aria-hidden="true" /></div>
              <h3>{step.title}</h3><p>{step.copy}</p>
              <Link href={step.href}>{step.action} <ArrowUpRight size={13} aria-hidden="true" /></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="still-about-chapters" aria-labelledby="about-chapters-title">
        <header className="still-about-section-heading">
          <p className="still-about-eyebrow">THE STILL / SOLA APPROACH</p>
          <h2 id="about-chapters-title">A story told through <em>the details.</em></h2>
          <p>Explore the guest-facing parts of the property experience, with room to replace every sample image and description with verified client content.</p>
        </header>
        <div className="still-about-chapters-grid">
          {storyChapters.map((chapter, index) => (
            <motion.article key={chapter.number} className="still-about-chapter-card" initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.55, delay: index * 0.08 }}>
              <div className="still-about-chapter-image">
                <Image src={chapter.image} alt={chapter.alt} fill sizes="(max-width: 760px) 88vw, 32vw" className="object-cover" />
                <span>{chapter.number}</span>
              </div>
              <div className="still-about-chapter-copy">
                <p className="still-about-eyebrow">{chapter.label}</p>
                <h3>{chapter.title}</h3>
                <p>{chapter.copy}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="still-about-story story-band">
        <div className="still-about-story-image story-visual"><Image src="/images/about/first-stone.jpg" alt="A detail from the hospitality design showcase" fill sizes="(max-width: 820px) 100vw, 46vw" className="object-cover" /></div>
        <div className="still-about-story-copy story-copy">
          <p className="still-about-eyebrow">THE DETAILS THAT MATTER</p>
          <h2>Designed around the <em>way guests choose.</em></h2>
          <p>Room pages bring together the images, capacity, amenities, rate and availability information a guest needs before continuing to booking. Property settings control public contact details, arrival information, policies and optional services.</p>
          <div className="still-about-facts">
            <div><BedDouble size={17} /><span>Room information</span></div>
            <div><CalendarDays size={17} /><span>Stay dates & guests</span></div>
            <div><Clock3 size={17} /><span>Arrival details</span></div>
            <div><CheckCircle2 size={17} /><span>Reservation summary</span></div>
          </div>
          <Link href="/rooms" className="still-about-text-link">VIEW THE ROOM COLLECTION <ArrowUpRight size={14} aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="still-about-values" aria-labelledby="about-values-title">
        <header className="still-about-section-heading">
          <p className="still-about-eyebrow">GOOD INFORMATION / BETTER STAYS</p>
          <h2 id="about-values-title">The essentials, <em>thoughtfully arranged.</em></h2>
          <p>These principles describe the guest experience demonstrated by this single-property website template.</p>
        </header>
        <div className="still-about-values-grid">
          {values.map((value, index) => {
            const Icon = value.icon;
            return (
              <motion.article key={value.title} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.45, delay: index * 0.08 }} className="still-about-value-card">
                <span className="still-about-value-icon"><Icon size={20} aria-hidden="true" /></span>
                <h3>{value.title}</h3>
                <p>{value.copy}</p>
              </motion.article>
            );
          })}
        </div>
      </section>

      <section className="still-about-highlights" aria-labelledby="about-highlights-title">
        <div className="still-about-highlights-heading">
          <div>
            <p className="still-about-eyebrow">A CLEARER GUEST JOURNEY</p>
            <h2 id="about-highlights-title">Every step, <em>connected.</em></h2>
          </div>
          <span>SWIPE TO EXPLORE <ArrowRight size={14} aria-hidden="true" /></span>
        </div>
        <div className="still-about-highlights-track">
          {highlights.map((item, index) => {
            const Icon = item.icon;
            return (
              <article className="still-about-highlight-card" key={item.title}>
                <span className="still-about-highlight-index">0{index + 1}</span>
                <Icon size={22} aria-hidden="true" />
                <h3>{item.title}</h3>
                <p>{item.copy}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="still-about-timeline" aria-labelledby="about-timeline-title">
        <header className="still-about-section-heading">
          <p className="still-about-eyebrow">PROPERTY / EDITABLE CONTENT</p>
          <h2 id="about-timeline-title">{hasTimeline ? "The property " : "The guest "}<em>{hasTimeline ? "timeline." : "essentials."}</em></h2>
          <p>{hasTimeline ? "Milestones below are managed in Property Settings and should describe verified property information." : "The starting points guests can explore now. Add verified property milestones from the admin workspace when ready."}</p>
        </header>
        {hasTimeline ? (
          <ol className="still-about-timeline-list">
            {profile.aboutMilestones.map((item, index) => <li key={item.year + "-" + index}><span>{item.year}</span><p>{item.event}</p></li>)}
          </ol>
        ) : (
          <div className="still-about-timeline-empty"><p>No property milestones have been added yet.</p><span>Use Property Settings → About page content to publish a verified timeline.</span></div>
        )}
      </section>

      <section className="still-about-cta">
        <div><p className="still-about-eyebrow">YOUR NEXT STEP / THE ROOM COLLECTION</p><h2>Make room for <em>a little wonder.</em></h2><p>Explore the available rooms, then choose the dates and details that work for your stay.</p></div>
        <div className="still-about-cta-actions">
          <Link href="/rooms" className="still-about-cta-button">EXPLORE ROOMS <ArrowUpRight size={15} aria-hidden="true" /></Link>
          <Link href="/contact" className="still-about-cta-secondary">HAVE A QUESTION? CONTACT US</Link>
        </div>
      </section>

      <p className="still-about-disclaimer">PORTFOLIO DEMONSTRATION — property profile, imagery and sample content are illustrative. Replace them with verified information before using this template for a real property.</p>
    </div>
    </>
  );
}

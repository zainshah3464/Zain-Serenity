"use client";


import "./AboutContent.global.css";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BedDouble, CalendarDays, CheckCircle2, Clock3, MessageCircle, MapPin, Search, ShieldCheck, ChevronLeft, ChevronRight, Waves, Leaf } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import styles from "./AboutContent.module.css";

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
    <div className={`${styles.page} still-about-content page-shell`} data-sola-screen="about">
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
  );
}

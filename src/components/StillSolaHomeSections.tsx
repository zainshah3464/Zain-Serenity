import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import SearchBar from "@/components/SearchBar";

const pillars = [
  { number: "01", title: "Find your room", body: "Explore active rooms, guest capacity, rates and available amenities.", icon: "↗", slug: "ROOMS" },
  { number: "02", title: "Book with clarity", body: "Search stay dates and guest numbers, then review your reservation details.", icon: "⌁", slug: "DATES & GUESTS" },
  { number: "03", title: "Stay in touch", body: "Send an enquiry to the property team or continue a conversation linked to your booking.", icon: "✳", slug: "CONTACT" },
  { number: "04", title: "Know before you go", body: "Review property contact details, check-in times and guest-facing policies.", icon: "♡", slug: "PROPERTY INFO" },
];

export function StillSolaIntroSections() {
  return (
    <>
      <section className="section" id="intro">
        <div className="wrap intro-grid">
          <div className="intro-copy">
            <div className="eyebrow">01 / A PLACE TO PAUSE</div>
            <h2 className="display">More than a place<br />to <em>stay.</em></h2>
            <p>
              Browse the active room collection, compare guest capacity and amenities, choose your stay dates and send a reservation request. Property information is maintained in the admin workspace and should be replaced with verified client details before launch.
            </p>
            <div className="intro-actions">
              <Link href="/about" className="btn">THE STORY BEHIND STILL <ArrowUpRight size={15} /></Link>
              <span className="meta">EDITORIAL / HUMAN / UNHURRIED</span>
            </div>
          </div>
          <div className="intro-visual" aria-label="Coastal property imagery">
            <Image className="img-main" src="/images/about/discovery.jpg" alt="Aerial coastal view of a tropical shoreline" width={1200} height={800} sizes="(max-width: 768px) 100vw, 55vw" />
            <Image className="img-small" src="/images/about/the-soul.jpg" alt="A quiet moment at the property" width={480} height={360} sizes="(max-width: 768px) 45vw, 20vw" />
            <div className="orbit-note">STAY<br />RELAX<br />ENJOY</div>
          </div>
        </div>
      </section>

      <section className="section experience-section" aria-labelledby="experience-title">
        <div className="wrap">
          <div className="section-head">
            <div>
              <div className="eyebrow">02 / THE EXPERIENCE</div>
              <h2 id="experience-title">Thoughtful by nature.<br /><em>Distinct by design.</em></h2>
            </div>
            <p>One connected guest journey: discover a room, understand the details, make a reservation and contact the property team.</p>
          </div>
          <div className="why-grid">
            {pillars.map((item) => (
              <article className="why-card" key={item.number}>
                <span className="index">{item.number} / {item.slug}</span>
                <span className="line-icon" aria-hidden="true">{item.icon}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                <span className="arrow" aria-hidden="true">↗</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="search-band" id="stay-search">
        <div className="wrap search-band-inner">
          <div className="search-band-heading">
            <div className="eyebrow">YOUR NEXT CHAPTER</div>
            <strong>Find the right room.</strong>
          </div>
          <div className="search-band-form"><SearchBar submitLabel="EXPLORE AVAILABILITY" /></div>
        </div>
      </section>
    </>
  );
}

export function StillSolaStorySection() {
  return (
    <section className="section" id="about-preview">
      <div className="wrap story-band">
        <div className="story-visual">
          <Image src="/images/about/first-stone.jpg" alt="Natural stone and coastal architecture" width={1100} height={760} sizes="(max-width: 768px) 100vw, 50vw" />
        </div>
        <div className="story-copy">
          <div className="eyebrow">04 / THE STORY</div>
          <h2>A story shaped<br />by the <em>sea.</em></h2>
          <p>
            Explore the property profile, its guest-facing information and the details that help visitors decide whether a stay is right for them.
          </p>
          <div className="story-meta">THE DISCOVERY · THE FIRST STONE · RISING FROM THE SHORE</div>
          <div className="story-action">
            <Link href="/about" className="btn btn--outline">EXPLORE OUR STORY <ArrowUpRight size={15} /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function StillSolaCallToAction() {
  return (
    <section className="section cta-section">
      <div className="wrap cta-band">
        <div>
          <div className="eyebrow">THE NEXT STAY IS YOURS</div>
          <h2 className="display">Take the scenic<br /><em>route.</em></h2>
        </div>
        <Link href="/rooms" className="btn">EXPLORE THE ROOMS <ArrowUpRight size={15} /></Link>
      </div>
    </section>
  );
}

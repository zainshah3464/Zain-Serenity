import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SearchBar from "@/components/SearchBar";

const pillars = [
  { number: "01", title: "The Discovery", body: "A coastal setting designed around guest comfort.", icon: "↗", slug: "discovery" },
  { number: "02", title: "Eco-conscious design", body: "Sustainable luxury — publish verified practices only.", icon: "⌁", slug: "sustainability" },
  { number: "03", title: "A world of flavours", body: "Dining story, local ingredients and culinary experiences.", icon: "✳", slug: "dining" },
  { number: "04", title: "Wellness & care", body: "Spa, yoga and personal host experience.", icon: "♡", slug: "wellness" },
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
              This single-property hospitality experience is shaped around thoughtful design,
              warm service and a strong connection to its surroundings. The Crystal Cove story,
              imagery and property details shown here are illustrative demo content.
            </p>
            <div className="intro-actions">
              <Link href="/about" className="btn">THE STORY BEHIND STILL <ArrowUpRight size={15} /></Link>
              <span className="meta">EDITORIAL / HUMAN / UNHURRIED</span>
            </div>
          </div>
          <div className="intro-visual" aria-label="Coastal property imagery">
            <img className="img-main" src="/images/about/discovery.jpg" alt="Aerial coastal view of a tropical shoreline" loading="lazy" />
            <img className="img-small" src="/images/about/the-soul.jpg" alt="A quiet moment at the property" loading="lazy" />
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
            <p>Four experience pillars, presented with a quieter editorial rhythm and a clear hierarchy.</p>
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
          <img src="/images/about/first-stone.jpg" alt="Natural stone and coastal architecture" loading="lazy" />
        </div>
        <div className="story-copy">
          <div className="eyebrow">04 / THE STORY</div>
          <h2>A story shaped<br />by the <em>sea.</em></h2>
          <p>
            A slower pace, a closer connection to place. Explore the illustrative property
            story, its design chapters and the thoughtful details behind this hospitality demo.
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
        <Link href="/booking" className="btn">START A RESERVATION <ArrowUpRight size={15} /></Link>
      </div>
    </section>
  );
}

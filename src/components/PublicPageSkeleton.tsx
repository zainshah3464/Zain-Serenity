type Variant = "home" | "about" | "contact" | "gallery" | "booking" | "rooms" | "room" | "generic";

const config: Record<Variant, { label: string; title: string; description: string; blocks: number }> = {
  home: { label: "STILL / A COASTAL STATE OF MIND", title: "A slower way to feel alive.", description: "A considered stay, shaped by the sea.", blocks: 3 },
  about: { label: "THE PROPERTY / OUR STORY", title: "A story shaped by the sea.", description: "Thoughtful spaces, meaningful details and a sense of place.", blocks: 3 },
  contact: { label: "STILL / GET IN TOUCH", title: "A conversation starts somewhere.", description: "Find the property details and send a note to the team.", blocks: 2 },
  gallery: { label: "THE PROPERTY / GALLERY", title: "Collected moments.", description: "A closer look at the rooms, spaces and details.", blocks: 8 },
  booking: { label: "YOUR STAY / RESERVATION", title: "Make room for a little wonder.", description: "Confirm the details of your stay.", blocks: 2 },
  rooms: { label: "THE COLLECTION / FIND YOUR ROOM", title: "A space to settle in.", description: "Explore room details, guest capacity, amenities and nightly rates.", blocks: 3 },
  room: { label: "THE COLLECTION / ROOM DETAILS", title: "A space to settle in.", description: "Room details, availability and guest information.", blocks: 3 },
  generic: { label: "STILL / THE GUEST EXPERIENCE", title: "Your stay, thoughtfully considered.", description: "Preparing the details for your visit.", blocks: 3 },
};

export default function PublicPageSkeleton({ variant = "generic" }: { variant?: Variant }) {
  const page = config[variant];
  const home = variant === "home";
  const about = variant === "about";
  const gallery = variant === "gallery";
  const split = variant === "contact" || variant === "booking" || variant === "room";

  return (
    <div role="status" aria-busy="true" aria-label={"Loading " + page.title} className={"still-public-skeleton still-public-skeleton-" + variant}>
      <div className="still-public-skeleton-inner">
        {home ? (
          <>
            <section className="still-public-skeleton-home-hero" aria-label="Homepage hero loading">
              <span className="still-home-skeleton-media" aria-hidden="true" />
              <div className="still-home-skeleton-copy">
                <span className="still-skeleton-kicker">{page.label}</span>
                <span className="still-home-skeleton-title" />
                <span className="still-home-skeleton-description" />
                <div className="still-home-skeleton-actions"><span /><span /></div>
                <div className="still-home-skeleton-search">
                  <div><span /><i /></div>
                  <div><span /><i /></div>
                  <div><span /><i /></div>
                  <span className="still-home-skeleton-search-action" />
                </div>
              </div>
              <span className="still-home-skeleton-progress" aria-hidden="true"><i /></span>
            </section>
            <div className="still-public-skeleton-home-support">
              {Array.from({ length: page.blocks }, (_, index) => (
                <article key={index}><span /><i /><b /></article>
              ))}
            </div>
          </>
        ) : about ? (
          <>
            <section className="still-public-skeleton-about-hero" aria-label="About page loading">
              <div className="still-public-skeleton-about-copy">
                <span className="still-skeleton-kicker">{page.label}</span>
                <span className="still-skeleton-title" />
                <span className="still-skeleton-copy" />
                <span className="still-skeleton-copy short" />
                <div className="still-public-skeleton-about-actions"><span /><i /></div>
                <div className="still-public-skeleton-about-meta"><span /><i /></div>
              </div>
              <span className="still-public-skeleton-about-image" />
            </section>
            <div className="still-public-skeleton-about-support">
              <div><span /><i /><b /></div>
              <div className="still-public-skeleton-about-cards">
                {Array.from({ length: page.blocks }, (_, index) => <span key={index} />)}
              </div>
            </div>
          </>
        ) : (
          <>
            <header className="still-public-skeleton-heading">
              <span className="still-skeleton-kicker">{page.label}</span>
              <span className="still-skeleton-title">{page.title}</span>
              <span className="still-skeleton-copy">{page.description}</span>
            </header>
            {gallery ? (
              <div className="still-public-skeleton-gallery">
                {Array.from({ length: page.blocks }, (_, index) => <span key={index} />)}
              </div>
            ) : split ? (
              <div className="still-public-skeleton-split">
                <section><span /><span /><span /><span /></section>
                <section><span /><span /><span /><span /><i /></section>
              </div>
            ) : (
              <>
                <div className="still-public-skeleton-pill-row"><span /><span /><span /></div>
                <div className="still-public-skeleton-cards">
                  {Array.from({ length: page.blocks }, (_, index) => (
                    <article key={index}>
                      <span className="media" /><span className="kicker" /><span className="title" />
                      <span className="copy" /><span className="copy short" />
                    </article>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
      <span className="sr-only">Loading {page.title}…</span>
    </div>
  );
}

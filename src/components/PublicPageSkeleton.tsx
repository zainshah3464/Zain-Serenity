import "./PublicPageSkeleton.global.css";
import styles from "./PublicPageSkeleton.module.css";

type Variant =
  | "home" | "about" | "contact" | "gallery" | "booking" | "rooms" | "room"
  | "auth" | "bookings" | "bookingDetail" | "voucher" | "legal" | "cookie" | "generic";

const config: Record<Variant, { label: string; title: string; description: string; blocks: number }> = {
  home: { label: "STILL / A COASTAL STATE OF MIND", title: "A slower way to feel alive.", description: "A considered stay, shaped by the sea.", blocks: 3 },
  about: { label: "THE PROPERTY / OUR STORY", title: "A story shaped by the sea.", description: "Thoughtful spaces, meaningful details and a sense of place.", blocks: 3 },
  contact: { label: "STILL / GET IN TOUCH", title: "A conversation starts somewhere.", description: "Find the property details and send a note to the team.", blocks: 2 },
  gallery: { label: "THE PROPERTY / GALLERY", title: "Collected moments.", description: "A closer look at the rooms, spaces and details.", blocks: 8 },
  booking: { label: "YOUR STAY / RESERVATION", title: "Make room for a little wonder.", description: "Confirm the details of your stay.", blocks: 2 },
  rooms: { label: "THE COLLECTION / FIND YOUR ROOM", title: "A space to settle in.", description: "Explore room details, guest capacity, amenities and nightly rates.", blocks: 3 },
  room: { label: "THE COLLECTION / ROOM DETAILS", title: "A space to settle in.", description: "Room details, availability and guest information.", blocks: 3 },
  auth: { label: "GUEST ACCOUNT / SECURE ACCESS", title: "Your stay, thoughtfully considered.", description: "Preparing your secure guest account.", blocks: 4 },
  bookings: { label: "GUEST SPACE / RESERVATION HISTORY", title: "Your stays, all in one place.", description: "Preparing the details of your reservations.", blocks: 3 },
  bookingDetail: { label: "GUEST SPACE / RESERVATION DETAIL", title: "Your reservation details.", description: "Preparing your booking information and price summary.", blocks: 4 },
  voucher: { label: "GUEST DOCUMENT / RESERVATION", title: "Your stay confirmation.", description: "Preparing your reservation document.", blocks: 4 },
  legal: { label: "LEGAL / GUEST INFORMATION", title: "Clear information, considered carefully.", description: "Preparing the property information and guest policies.", blocks: 4 },
  cookie: { label: "PRIVACY CONTROLS / YOUR CHOICE", title: "Your privacy, your choice.", description: "Preparing your consent preferences.", blocks: 2 },
  generic: { label: "STILL / THE GUEST EXPERIENCE", title: "Your stay, thoughtfully considered.", description: "Preparing the details for your visit.", blocks: 3 },
};

function SkeletonLine({ className = "" }: { className?: string }) {
  return <span className={"still-route-skeleton-line " + className} aria-hidden="true" />;
}

export default function PublicPageSkeleton({ variant = "generic" }: { variant?: Variant }) {
  const page = config[variant];
  const home = variant === "home";
  const about = variant === "about";
  const gallery = variant === "gallery";
  const split = variant === "contact" || variant === "booking" || variant === "room";
  const auth = variant === "auth";
  const bookings = variant === "bookings";
  const bookingDetail = variant === "bookingDetail";
  const voucher = variant === "voucher";
  const legal = variant === "legal";
  const cookie = variant === "cookie";

  return (
    <div role="status" aria-busy="true" aria-label={"Loading " + page.title} className={styles.skeleton + " still-public-skeleton still-public-skeleton-" + variant}>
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
                  <div><span /><i /></div><div><span /><i /></div><div><span /><i /></div>
                  <span className="still-home-skeleton-search-action" />
                </div>
              </div>
              <span className="still-home-skeleton-progress" aria-hidden="true"><i /></span>
            </section>
            <div className="still-public-skeleton-home-support">
              {Array.from({ length: page.blocks }, (_, index) => <article key={index}><span /><i /><b /></article>)}
            </div>
          </>
        ) : about ? (
          <>
            <section className="still-public-skeleton-about-hero" aria-label="About page loading">
              <div className="still-public-skeleton-about-copy">
                <span className="still-skeleton-kicker">{page.label}</span>
                <span className="still-skeleton-title" />
                <span className="still-skeleton-copy" /><span className="still-skeleton-copy short" />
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
        ) : auth ? (
          <section className="still-route-skeleton-auth">
            <div className="still-route-skeleton-brand"><span /><div><i /><b /></div></div>
            <div className="still-route-skeleton-auth-card">
              <SkeletonLine className="kicker" />
              <SkeletonLine className="title" />
              <SkeletonLine className="copy" />
              {Array.from({ length: page.blocks }, (_, index) => (
                <div className="still-route-skeleton-field" key={index}><SkeletonLine className="label" /><SkeletonLine className="input" /></div>
              ))}
              <SkeletonLine className="action" />
              <SkeletonLine className="alt-action" />
              <div className="still-route-skeleton-links"><SkeletonLine /><SkeletonLine /></div>
            </div>
          </section>
        ) : bookings ? (
          <>
            <header className="still-route-skeleton-heading">
              <SkeletonLine className="kicker" /><SkeletonLine className="title" /><SkeletonLine className="copy" />
            </header>
            <div className="still-route-skeleton-filter"><SkeletonLine /><SkeletonLine /><SkeletonLine /></div>
            <div className="still-route-skeleton-bookings">
              {Array.from({ length: page.blocks }, (_, index) => (
                <article key={index}>
                  <div><SkeletonLine className="label" /><SkeletonLine className="title" /><SkeletonLine className="copy" /></div>
                  <div><SkeletonLine /><SkeletonLine /><SkeletonLine className="action" /></div>
                </article>
              ))}
            </div>
          </>
        ) : bookingDetail ? (
          <>
            <header className="still-route-skeleton-heading">
              <SkeletonLine className="kicker" /><SkeletonLine className="title" /><SkeletonLine className="copy" />
            </header>
            <div className="still-route-skeleton-detail">
              <div><SkeletonLine className="label" /><SkeletonLine className="title" /><div className="facts">{Array.from({ length: 4 }, (_, index) => <SkeletonLine key={index} />)}</div><SkeletonLine className="panel" /><SkeletonLine className="panel" /></div>
              <aside><SkeletonLine className="label" /><SkeletonLine className="title" />{Array.from({ length: 4 }, (_, index) => <SkeletonLine key={index} />)}<SkeletonLine className="action" /><SkeletonLine className="action" /></aside>
            </div>
          </>
        ) : voucher ? (
          <div className="still-route-skeleton-voucher">
            <header><SkeletonLine className="kicker" /><SkeletonLine className="title" /><SkeletonLine className="copy" /></header>
            <div className="voucher-body"><div><SkeletonLine className="label" /><SkeletonLine className="title" />{Array.from({ length: 5 }, (_, index) => <SkeletonLine key={index} />)}</div><div><SkeletonLine className="media" /><SkeletonLine className="copy" /></div></div>
            <footer><SkeletonLine /><SkeletonLine /><SkeletonLine /></footer>
          </div>
        ) : legal ? (
          <>
            <header className="still-route-skeleton-heading">
              <SkeletonLine className="kicker" /><SkeletonLine className="title" /><SkeletonLine className="copy" /><SkeletonLine className="copy short" />
            </header>
            <div className="still-route-skeleton-legal">
              {Array.from({ length: page.blocks }, (_, index) => <section key={index}><SkeletonLine className="title" /><div><SkeletonLine /><SkeletonLine /><SkeletonLine className="copy short" /></div></section>)}
            </div>
          </>
        ) : cookie ? (
          <>
            <header className="still-route-skeleton-heading">
              <SkeletonLine className="kicker" /><SkeletonLine className="title" /><SkeletonLine className="copy" />
            </header>
            <div className="still-route-skeleton-cookie">
              <SkeletonLine className="title" />
              {Array.from({ length: page.blocks }, (_, index) => <section key={index}><SkeletonLine className="icon" /><div><SkeletonLine className="label" /><SkeletonLine className="copy" /></div><SkeletonLine className="toggle" /></section>)}
              <SkeletonLine className="action" />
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
                  {Array.from({ length: page.blocks }, (_, index) => <article key={index}><span className="media" /><span className="kicker" /><span className="title" /><span className="copy" /><span className="copy short" /></article>)}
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

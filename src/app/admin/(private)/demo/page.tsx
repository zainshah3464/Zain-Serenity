import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Compass,
  DoorOpen,
  Image as ImageIcon,
  ShieldAlert,
  Star,
  Users,
  ClipboardCheck,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Demo walkthrough · Zain’s Serenity Admin",
  description: "Explore the single-property guest journey and property operations.",
};

const sections = [
  { number: "01", eyebrow: "DISCOVERY / RESERVATIONS", title: "Guest journey", icon: Compass, description: "Follow the guest experience from room discovery and date selection through a reservation request and its booking voucher.", detail: "Room discovery · Availability · Reservation request", href: "/admin/bookings", linkLabel: "View reservations" },
  { number: "02", eyebrow: "FRONT OF HOUSE", title: "Property operations", icon: DoorOpen, description: "See how the team reviews requests, prepares arrivals and departures, assigns housekeeping and follows up on guest enquiries.", detail: "Bookings · Arrivals · Housekeeping", href: "/admin/housekeeping", linkLabel: "Open housekeeping" },
  { number: "03", eyebrow: "PROPERTY IDENTITY", title: "Property customization", icon: ImageIcon, description: "Explore the controls for property details, brand copy, hero content, contact information, currency, tax, policies and services.", detail: "Brand content · Policies · Pricing", href: "/admin/settings", linkLabel: "Open settings" },
  { number: "04", eyebrow: "GUEST EXPERIENCE", title: "Guest trust & reviews", icon: Star, description: "Review the moderation flow: approve verified guest feedback for public display or reject unsuitable submissions, with decisions recorded in the activity history.", detail: "Review queue · Moderation · Audit trail", href: "/admin/reviews", linkLabel: "Review moderation" },
  { number: "05", eyebrow: "SAFE PRESENTATION", title: "Protected demonstration", icon: ShieldAlert, description: "A read-only presentation can be enabled with DEMO_READ_ONLY=true in the deployment environment, preventing administrative API writes during a walkthrough.", detail: "Read-only mode · Demo data · Safe showcase", href: "/admin/audit-logs", linkLabel: "View activity history" },
];

const journey = [
  { number: "01", title: "Discover", description: "Explore rooms and stay options." },
  { number: "02", title: "Request", description: "Choose dates and submit a stay request." },
  { number: "03", title: "Prepare", description: "The team confirms and readies the property." },
  { number: "04", title: "Welcome", description: "Manage the stay and guest follow-up." },
];

export default function DemoGuidePage() {
  return (
    <div className="page admin-route sola-page-demo mx-auto w-full max-w-[1480px] min-w-0 space-y-4 px-2 py-3 sm:space-y-5 sm:px-5 sm:py-4" data-sola-screen="admin-demo">
      <header className="relative isolate overflow-hidden rounded-[26px] border border-[var(--st-line)] bg-[var(--st-deep-forest)] text-[#F1EFE6] shadow-[var(--st-shadow-sm)]">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-28 -z-10 h-72 w-72 rounded-full border border-[#A8B2A4]/20 shadow-[0_0_0_28px_rgba(168,178,164,.045),0_0_0_64px_rgba(168,178,164,.035)]" />
        <div className="grid gap-7 p-5 sm:p-8 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,.9fr)] xl:items-center xl:p-10">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#A8B2A4]/30 bg-white/5 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#D9FB62]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D9FB62]" />
                Showcase workspace
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#A8B2A4]">05 guided areas</span>
            </div>
            <h1 className="mt-5 max-w-[14ch] font-serif text-[clamp(2.3rem,5vw,4.2rem)] leading-[.98] tracking-[-.055em] text-[#F1EFE6]">
              A stay, from first look to <em className="font-normal text-[#D9FB62]">farewell.</em>
            </h1>
            <p className="mt-4 max-w-[58ch] text-sm leading-7 text-[#F1EFE6]/75">
              Walk through the guest journey and the operations behind it. This single-property workspace brings reservations, rooms, guest experience and property controls into one considered flow.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/admin/overview" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-[var(--st-action-primary-border)] bg-[var(--st-action-primary-bg)] px-4 py-2.5 text-[10px] font-semibold !text-[var(--st-action-primary-fg)] transition hover:-translate-y-0.5 hover:border-[var(--st-action-primary-hover-bg)] hover:bg-[var(--st-action-primary-hover-bg)] hover:text-[var(--st-action-primary-hover-fg)] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2">
                Open property overview <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
              <span className="text-[10px] leading-5 text-[#A8B2A4]">Illustrative demo records are fictional.</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {journey.map((item, index) => (
              <div key={item.number} className={index === 0 ? "rounded-2xl border border-[#D9FB62]/35 bg-[#D9FB62]/10 p-3.5 sm:p-4" : "rounded-2xl border border-[#F1EFE6]/12 bg-[#F1EFE6]/[.045] p-3.5 sm:p-4"}>
                <span className="font-mono text-[9px] tracking-[.16em] text-[#D9FB62]">{item.number} / JOURNEY</span>
                <h2 className="mt-3 font-serif text-xl tracking-[-.025em] text-[#F1EFE6]">{item.title}</h2>
                <p className="mt-1.5 text-[11px] leading-5 text-[#A8B2A4]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1EFE6]/10 px-5 py-3.5 sm:px-8">
          <span className="font-mono text-[9px] uppercase tracking-[.16em] text-[#A8B2A4]">STILL / SOLA · PROPERTY OPERATIONS</span>
          <span className="text-[10px] text-[#A8B2A4]">One property · One connected guest experience</span>
        </div>
      </header>

      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(260px,.7fr)]">
        <section className="min-w-0 space-y-3" aria-labelledby="demo-areas-heading">
          <div className="flex flex-wrap items-end justify-between gap-3 px-1">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[.16em] text-[var(--st-coral-ink)]">Explore the workspace</p>
              <h2 id="demo-areas-heading" className="mt-1.5 font-serif text-2xl tracking-[-.035em] text-[var(--st-forest-ink)] sm:text-[28px]">Five areas to explore</h2>
            </div>
            <span className="pb-1 font-mono text-[9px] uppercase tracking-[.12em] text-[var(--st-muted-ink)]">Guided tour / 01—05</span>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {sections.map(({ number, eyebrow, title, icon: Icon, description, detail, href, linkLabel }) => (
              <article key={number} className="group flex min-w-0 flex-col rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 shadow-[var(--st-shadow-sm)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--st-moss-mineral)] hover:shadow-[var(--st-shadow)] sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--st-paper-muted)] text-[var(--st-coral-ink)]">
                    <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[10px] tracking-[.14em] text-[var(--st-muted-ink)]">{number} / 05</span>
                </div>
                <p className="mt-4 font-mono text-[8px] font-semibold uppercase tracking-[.15em] text-[var(--st-coral-ink)]">{eyebrow}</p>
                <h3 className="mt-1.5 font-serif text-[22px] leading-tight tracking-[-.03em] text-[var(--st-forest-ink)]">{title}</h3>
                <p className="mt-2 flex-1 text-xs leading-6 text-[var(--st-muted-ink)]">{description}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--st-line)] pt-3">
                  <span className="text-[9px] leading-4 text-[var(--st-muted-ink)]">{detail}</span>
                  <Link href={href} className="inline-flex min-h-8 shrink-0 items-center gap-1.5 text-[10px] font-semibold text-[var(--st-forest-ink)] underline decoration-[var(--st-line)] underline-offset-4 transition hover:text-[var(--st-coral-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]">
                    {linkLabel} <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="space-y-3">
          <section className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/55 p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-[var(--st-coral-ink)]" aria-hidden="true" />
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[.15em] text-[var(--st-muted-ink)]">Presenting the demo</p>
            </div>
            <h2 className="mt-3 font-serif text-xl tracking-[-.025em] text-[var(--st-forest-ink)]">A clear, safe walkthrough</h2>
            <ol className="mt-4 space-y-3">
              <li className="flex gap-3"><span className="font-mono text-[10px] text-[var(--st-coral-ink)]">01</span><p className="text-xs leading-5 text-[var(--st-muted-ink)]">Start at the overview to introduce property performance and the operational queue.</p></li>
              <li className="flex gap-3"><span className="font-mono text-[10px] text-[var(--st-coral-ink)]">02</span><p className="text-xs leading-5 text-[var(--st-muted-ink)]">Follow a reservation through rooms, housekeeping and guest experience.</p></li>
              <li className="flex gap-3"><span className="font-mono text-[10px] text-[var(--st-coral-ink)]">03</span><p className="text-xs leading-5 text-[var(--st-muted-ink)]">Finish with property settings and the activity history.</p></li>
            </ol>
            <Link href="/admin/overview" className="mt-5 w-full inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-[var(--st-action-primary-border)] bg-[var(--st-action-primary-bg)] px-4 py-2.5 text-[10px] font-semibold !text-[var(--st-action-primary-fg)] transition hover:-translate-y-0.5 hover:border-[var(--st-action-primary-hover-bg)] hover:bg-[var(--st-action-primary-hover-bg)] hover:text-[var(--st-action-primary-hover-fg)] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2">
              Start with overview <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </section>

          <section role="note" className="rounded-2xl border border-[var(--st-clay-coral)]/35 bg-[var(--st-clay-coral)]/10 p-4 sm:p-5">
            <div className="flex items-center gap-2 text-[var(--st-coral-ink)]">
              <ShieldAlert size={17} aria-hidden="true" />
              <h2 className="text-xs font-semibold">Demo data notice</h2>
            </div>
            <p className="mt-2 text-xs leading-6 text-[var(--st-forest-ink)]">
              Seeded reservations, guest records, reviews, prices and property claims are fictional examples. Replace them with verified client content before a production launch.
            </p>
          </section>

          <div className="flex items-center gap-2 px-1 text-[10px] text-[var(--st-muted-ink)]">
            <ClipboardCheck size={14} aria-hidden="true" />
            <span>Navigation links open the corresponding live admin sections.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

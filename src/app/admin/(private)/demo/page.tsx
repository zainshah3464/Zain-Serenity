import type { Metadata } from "next";
import {
  Compass,
  DoorOpen,
  Image as ImageIcon,
  ShieldAlert,
  Star,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Demo walkthrough · Zain’s Serenity Admin",
  description:
    "Explore the single-property guest journey and property operations.",
};

const sections = [
  {
    title: "Guest journey",
    icon: Compass,
    steps:
      "Browse rooms, compare rates, choose dates and optional services, submit a reservation request, then view the booking voucher in the guest workspace.",
  },
  {
    title: "Property operations",
    icon: DoorOpen,
    steps:
      "Review reservations, confirm stays, manage arrivals and departures, assign housekeeping, handle maintenance and follow up on guest enquiries.",
  },
  {
    title: "Property customization",
    icon: ImageIcon,
    steps:
      "Update the property name, brand copy, hero content, contact information, currency, tax, policies and optional services in Property Settings.",
  },
  {
    title: "Guest trust & reviews",
    icon: Star,
    steps:
      "New guest reviews enter a moderation queue. Approve verified feedback for public display or reject unsuitable content; each decision is recorded in Activity History.",
  },
  {
    title: "Protected presentation",
    icon: Users,
    steps:
      "Set DEMO_READ_ONLY=true in the deployment environment to block administrative API writes while presenting a stable demonstration.",
  },
];

export default function DemoGuidePage() {
  return (
    <>
      <style>{`/* ==========================================================================
   STILL / SOLA — Demo walkthrough page
   ========================================================================== */

.page.page {
  min-width: 0;
  width: 100%;
  color: var(--st-forest-ink, #17211b);
}

.page.page .admin-header {
  border-bottom: 1px solid var(--st-line, #d8d6cb);
  padding-bottom: 18px;
}

.page.page :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page.page {
  color: #f0f0e7;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page.page * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* admin-demo: migrated page-specific rules from legacy global layers. */
.admin-theme .admin-route[data-sola-screen=admin-demo] .admin-card-grid>section{position:relative;overflow:hidden}
.admin-theme .admin-route[data-sola-screen=admin-demo] .admin-card-grid>section:before{content:"";position:absolute;inset:0 auto 0 0;width:3px;background:var(--st-volt-citron)}
.admin-theme [data-admin-route="/admin/demo"] .admin-card-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}
`}</style>
    <div
      className={`page min-w-0 isolate admin-route sola-page-demo mx-auto w-full max-w-[1200px] space-y-8 px-4 py-7 sm:px-7 lg:px-10`}
      data-sola-screen="admin-demo"
    >
      {/* Header */}
      <header className="admin-header border-b border-[var(--st-line)] pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-clay-coral)]">
          Showcase workspace
        </p>
        <h1 className="mt-2 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
          Demo walkthrough
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--st-muted-ink)]">
          Explore the single-property guest journey and property operations.
          After running the seed command, the admin workspace includes a
          fictional reservation/cancellation request, a housekeeping task and a
          contact enquiry. All seeded property details and guest records are
          fictional examples.
        </p>
      </header>

      {/* Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {sections.map(({ title, icon: Icon, steps }) => (
          <section
            key={title}
            className="flex min-h-[190px] flex-col rounded-2xl bg-[var(--st-forest-ink)] p-6 text-[var(--st-paper-muted)] sm:p-7"
          >
            <div className="flex items-center gap-3">
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--st-volt-citron)] text-[var(--st-forest-ink)]"
                aria-hidden="true"
              >
                <Icon size={18} />
              </span>
              <h2 className="font-serif text-xl leading-tight tracking-[-0.02em] text-[var(--st-paper-muted)]">
                {title}
              </h2>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--st-paper-muted)]/85">
              {steps}
            </p>
          </section>
        ))}
      </div>

      {/* Production warning */}
      <aside
        role="note"
        className="flex items-start gap-3 rounded-xl border border-[var(--st-clay-coral)]/40 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm leading-relaxed text-[var(--st-forest-ink)]"
      >
        <ShieldAlert
          size={18}
          className="mt-0.5 shrink-0 text-[var(--st-clay-coral)]"
          aria-hidden="true"
        />
        <p>
          Do not use sample property claims, guest reviews, prices, policies or
          seed records as real-world information. Replace them with verified
          client content before a production deployment.
        </p>
      </aside>
    </div>
    </>
  );
}
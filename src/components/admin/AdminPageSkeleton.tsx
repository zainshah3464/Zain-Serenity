"use client";


import { usePathname } from "next/navigation";

/* ------------------------------------------------------------------ */
/*  Route descriptions                                                 */
/* ------------------------------------------------------------------ */

function describeRoute(pathname: string) {
  if (pathname === "/admin/overview") {
    return {
      title: "Property overview",
      label: "Operations / Overview",
      description: "A consolidated view of reservations, occupancy, recorded payments and property tasks.",
      kind: "overview",
    };
  }
  if (pathname === "/admin") {
    return {
      title: "Property overview",
      label: "Operations / Overview",
      description:
        "A live view of reservations, room readiness and guest activity.",
      kind: "dashboard",
    };
  }
  if (pathname.startsWith("/admin/bookings/")) {
    return {
      title: "Reservation detail",
      label: "Guest operations / Booking record",
      description: "Reservation, guest, stay, payment and conversation details.",
      kind: "detail",
    };
  }
  if (pathname.startsWith("/admin/bookings")) {
    return {
      title: pathname.includes("/bookings/")
        ? "Reservation details"
        : "Reservations",
      label: "Guest operations / Bookings",
      description:
        "Review arrivals, departures, booking status and guest requests.",
      kind: "table",
    };
  }
  if (
    pathname.startsWith("/admin/rooms/new") ||
    pathname.includes("/edit")
  ) {
    return {
      title: "Room editor",
      label: "Property / Room inventory",
      description:
        "Room details, availability, rates and guest-facing information.",
      kind: "form",
    };
  }
  if (pathname.startsWith("/admin/rooms")) {
    return {
      title: "Room inventory",
      label: "Property / Rooms",
      description: "Manage room details, capacity, rates and availability.",
      kind: "cards",
    };
  }
  if (pathname.startsWith("/admin/gallery")) {
    return {
      title: "Media library",
      label: "Property / Gallery",
      description:
        "Manage the imagery shown across the guest experience.",
      kind: "gallery",
    };
  }
  if (pathname.startsWith("/admin/settings")) {
    return {
      title: "Property settings",
      label: "Property / Configuration",
      description:
        "Your property profile, public content, policies and pricing rules.",
      kind: "form",
    };
  }
  if (pathname.startsWith("/admin/messages")) {
    return {
      title: "Guest inbox",
      label: "Guest operations / Messages",
      description:
        "Review booking conversations and respond to guest messages.",
      kind: "inbox",
    };
  }
  if (pathname.startsWith("/admin/housekeeping")) {
    return {
      title: "Housekeeping",
      label: "Property / Room readiness",
      description:
        "Manage manual cleaning, inspection and maintenance tasks that affect room readiness.",
      kind: "board",
    };
  }
  if (pathname.startsWith("/admin/users")) {
    return {
      title: "Guest accounts",
      label: "Guest operations / Users",
      description: "Review guest profiles and account activity.",
      kind: "table",
    };
  }
  if (pathname.startsWith("/admin/visitors")) {
    return {
      title: "Visitors",
      label: "Insights / Session explorer",
      description: "Recent pseudonymous sessions and device activity.",
      kind: "insights",
    };
  }
  if (pathname.startsWith("/admin/analytics")) {
    return {
      title: "Performance analytics",
      label: "Insights / Analytics",
      description:
        "Review consented visits, sessions, page views and reservation-funnel activity.",
      kind: "dashboard",
    };
  }
  if (pathname.startsWith("/admin/reports")) {
    return {
      title: "Property reports",
      label: "Insights / Reports",
      description:
        "Compare reservation values with amounts manually recorded in the payment ledger.",
      kind: "dashboard",
    };
  }
  if (pathname.startsWith("/admin/payments")) {
    return {
      title: "Payment ledger",
      label: "Finance / Offline payment records",
      description:
        "Review amounts manually recorded against reservations. This ledger does not charge cards, move money or confirm processor settlement.",
      kind: "table",
    };
  }
  if (pathname.startsWith("/admin/cancellations")) {
    return {
      title: "Cancellation requests",
      label: "Guest operations / Cancellations",
      description:
        "Review guest requests and booking outcomes. Approval updates the reservation; it does not issue a payment refund.",
      kind: "table",
    };
  }
  if (pathname.startsWith("/admin/reviews")) {
    return {
      title: "Guest reviews",
      label: "Guest experience / Moderation",
      description: "Moderate feedback and publish approved reviews.",
      kind: "table",
    };
  }
  if (pathname.startsWith("/admin/enquiries")) {
    return {
      title: "Enquiries",
      label: "Guest experience / Enquiries",
      description:
        "Review questions sent through the public contact form.",
      kind: "table",
    };
  }
  if (pathname.startsWith("/admin/audit-logs")) {
    return {
      title: "Activity history",
      label: "Operations / Audit trail",
      description: "A traceable record of important property actions.",
      kind: "table",
    };
  }
  if (pathname.startsWith("/admin/emails")) {
    return {
      title: "Email activity",
      label: "Operations / Email",
      description:
        "Review transactional delivery metadata and safe error summaries. Message bodies are not stored.",
      kind: "table",
    };
  }
  if (pathname.startsWith("/admin/demo")) {
    return {
      title: "Demo walkthrough",
      label: "Showcase / Property operations",
      description:
        "Explore the guest journey, property workflows and demo boundaries.",
      kind: "guide",
    };
  }
  return {
    title: "Workspace",
    label: "Property operations",
    description: "Preparing your property workspace.",
    kind: "table",
  };
}

/* ------------------------------------------------------------------ */
/*  Skeleton block                                                     */
/* ------------------------------------------------------------------ */

function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <span
      className={
        "admin-skeleton-block block rounded-md bg-[var(--st-paper-muted)] " +
        className
      }
      aria-hidden="true"
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Skeleton                                                           */
/* ------------------------------------------------------------------ */

export default function AdminPageSkeleton() {
  const pathname = usePathname();
  const page = describeRoute(pathname || "/admin");

  const isDashboard = page.kind === "dashboard";
  const isOverview = page.kind === "overview";
  const isInsights = page.kind === "insights";
  const isDetail = page.kind === "detail";
  const isForm = page.kind === "form";
  const isCards =
    page.kind === "cards" ||
    page.kind === "gallery" ||
    page.kind === "guide";
  const showToolbar = !["form", "board", "guide", "detail"].includes(page.kind);
  const isInbox = page.kind === "inbox";
  const isBoard = page.kind === "board";
  const cardCount =
    page.kind === "gallery" ? 8 : page.kind === "guide" ? 5 : 3;

  return (
    <>
      {(
    <section
      className={`skeleton min-w-0 isolate admin-page-skeleton mx-auto w-full max-w-[1640px] space-y-8 px-4 py-7 sm:px-7 lg:px-10`}
      role="status"
      aria-busy="true"
      aria-label={`Loading ${page.title}`}
    >
      {/* Page heading */}
      <header className="border-b border-[var(--st-line)] pb-5">
        <div className="min-w-0">
          <SkeletonBlock className="h-3 w-40" />
          <SkeletonBlock className="mt-3 h-10 w-72 max-w-full sm:h-14 sm:w-96" />
          <SkeletonBlock className="mt-3 h-4 w-full max-w-[52ch]" />
        </div>
        <SkeletonBlock className="mt-4 h-10 w-32 rounded-full sm:mt-0" />
      </header>

      {/* Dashboard metrics */}
      {isDashboard && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <article
              className="rounded-[18px] border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5"
              key={index}
            >
              <SkeletonBlock className="h-3 w-24" />
              <SkeletonBlock className="mt-4 h-9 w-20" />
              <SkeletonBlock className="mt-3 h-3 w-32" />
            </article>
          ))}
        </div>
      )}

      {/* Visitor summary + session register */}
      {isInsights && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <article
                className="rounded-[18px] border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5"
                key={index}
              >
                <SkeletonBlock className="h-3 w-28" />
                <SkeletonBlock className="mt-4 h-9 w-20" />
              </article>
            ))}
          </div>
        </div>
      )}

      {isOverview && (
        <div className="space-y-5" aria-hidden="true">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <article key={index} className="admin-skeleton-panel rounded-[16px] border p-4">
                <SkeletonBlock className="h-3 w-24" />
                <SkeletonBlock className="mt-4 h-8 w-20" />
                <SkeletonBlock className="mt-3 h-2 w-28" />
              </article>
            ))}
          </div>
          <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
            <section className="admin-skeleton-panel rounded-[18px] border p-5">
              <SkeletonBlock className="h-5 w-44" />
              <SkeletonBlock className="mt-5 h-52 w-full rounded-xl" />
            </section>
            <section className="admin-skeleton-panel rounded-[18px] border p-5">
              <SkeletonBlock className="h-5 w-40" />
              <div className="mt-5 space-y-3">
                {Array.from({ length: 4 }, (_, index) => <SkeletonBlock key={index} className="h-10 w-full rounded-lg" />)}
              </div>
            </section>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: 2 }, (_, index) => (
              <section key={index} className="admin-skeleton-panel rounded-[18px] border p-5">
                <SkeletonBlock className="h-5 w-36" />
                <div className="mt-4 space-y-3">
                  {Array.from({ length: 3 }, (_, row) => <SkeletonBlock key={row} className="h-12 w-full rounded-lg" />)}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      {/* Toolbar */}
      {showToolbar && (
        <div className="flex flex-wrap gap-3">
          <SkeletonBlock className="h-10 w-full max-w-xs rounded-xl" />
          <SkeletonBlock className="h-10 w-28 rounded-xl" />
          <SkeletonBlock className="h-10 w-28 rounded-xl" />
        </div>
      )}

      {/* Form */}
      {isDetail ? (
        <div className="space-y-5">
          <div className="grid items-start gap-4 xl:grid-cols-3">
            <article className="space-y-5 rounded-[18px] border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 xl:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <SkeletonBlock className="h-6 w-52 max-w-full" />
                <SkeletonBlock className="h-7 w-24 rounded-full" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <SkeletonBlock className="h-9 w-9 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <SkeletonBlock className="h-3 w-24" />
                    <SkeletonBlock className="h-4 w-40 max-w-full" />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <SkeletonBlock className="h-9 w-9 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <SkeletonBlock className="h-3 w-16" />
                    <SkeletonBlock className="h-4 w-32 max-w-full" />
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 p-4">
                <SkeletonBlock className="h-3 w-32" />
                <SkeletonBlock className="mt-3 h-4 w-full" />
                <SkeletonBlock className="mt-2 h-4 w-4/5" />
              </div>
              <div className="border-t border-[var(--st-line)] pt-4">
                <SkeletonBlock className="h-5 w-36" />
                <div className="mt-4 space-y-3">
                  {Array.from({ length: 4 }, (_, index) => (
                    <div className="flex justify-between gap-4" key={index}>
                      <SkeletonBlock className="h-3 w-28" />
                      <SkeletonBlock className="h-3 w-20" />
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex justify-between border-t border-[var(--st-line)] pt-4">
                  <SkeletonBlock className="h-5 w-16" />
                  <SkeletonBlock className="h-5 w-24" />
                </div>
              </div>
            </article>
            <aside className="rounded-[18px] border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5">
              <SkeletonBlock className="h-5 w-20" />
              <SkeletonBlock className="mt-5 h-4 w-40 max-w-full" />
              <SkeletonBlock className="mt-2 h-3 w-full" />
              <SkeletonBlock className="mt-3 h-3 w-28" />
              <div className="mt-5 rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 p-4">
                <SkeletonBlock className="h-3 w-28" />
                <SkeletonBlock className="mt-3 h-5 w-24" />
                {Array.from({ length: 3 }, (_, index) => (
                  <SkeletonBlock className="mt-3 h-3 w-full" key={index} />
                ))}
              </div>
            </aside>
          </div>
          <section className="rounded-[18px] border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--st-line)] pb-4">
              <SkeletonBlock className="h-5 w-40" />
              <SkeletonBlock className="h-8 w-24 rounded-full" />
            </div>
            <div className="space-y-4 py-5">
              <SkeletonBlock className="h-12 w-3/4 rounded-2xl" />
              <div className="flex justify-end">
                <SkeletonBlock className="h-12 w-3/5 rounded-2xl" />
              </div>
              <SkeletonBlock className="h-12 w-2/3 rounded-2xl" />
            </div>
            <div className="flex flex-wrap gap-3 border-t border-[var(--st-line)] pt-4">
              <SkeletonBlock className="h-11 min-w-0 flex-1 rounded-xl" />
              <SkeletonBlock className="h-11 w-24 rounded-xl" />
            </div>
          </section>
        </div>
      ) : isForm ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
          <article className="rounded-[18px] border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 sm:p-6">
            <SkeletonBlock className="h-5 w-44" />
            <SkeletonBlock className="mt-2 h-4 w-72 max-w-full" />
            <div className="mt-7 space-y-5">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index}>
                  <SkeletonBlock className="mb-2 h-3 w-28" />
                  <SkeletonBlock className="h-11 w-full rounded-xl" />
                </div>
              ))}
            </div>
          </article>
          <article className="rounded-[18px] border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 sm:p-6">
            <SkeletonBlock className="h-5 w-32" />
            <SkeletonBlock className="mt-5 h-40 w-full rounded-xl" />
            <SkeletonBlock className="mt-4 h-11 w-full rounded-xl" />
          </article>
        </div>
      ) : isBoard ? (
        /* Board */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {["Ready", "In progress", "Needs attention"].map((column) => (
            <section
              className="rounded-[18px] border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4"
              key={column}
            >
              <header className="mb-4 flex items-center justify-between">
                <SkeletonBlock className="h-4 w-28" />
                <SkeletonBlock className="h-6 w-8 rounded-full" />
              </header>
              <div className="space-y-3">
                {Array.from({ length: 3 }, (_, index) => (
                  <article
                    className="rounded-xl border border-[var(--st-line)] p-3"
                    key={index}
                  >
                    <SkeletonBlock className="h-3 w-20" />
                    <SkeletonBlock className="mt-3 h-4 w-3/4" />
                    <SkeletonBlock className="mt-3 h-3 w-full" />
                    <SkeletonBlock className="mt-2 h-3 w-1/2" />
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : isInbox ? (
        /* Inbox */
        <div className="grid grid-cols-1 gap-4 rounded-[18px] border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-3">
            {Array.from({ length: 5 }, (_, index) => (
              <SkeletonBlock className="h-14 w-full rounded-xl" key={index} />
            ))}
          </div>
          <div className="space-y-4">
            <SkeletonBlock className="h-5 w-52" />
            {Array.from({ length: 4 }, (_, index) => (
              <SkeletonBlock className="h-12 w-4/5 rounded-xl" key={index} />
            ))}
            <SkeletonBlock className="mt-6 h-12 w-full rounded-xl" />
          </div>
        </div>
      ) : isCards ? (
        /* Cards / Gallery */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: cardCount }, (_, index) => (
            <article
              className="rounded-[18px] border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4"
              key={index}
            >
              <SkeletonBlock className="h-40 w-full rounded-xl" />
              <SkeletonBlock className="mt-4 h-4 w-3/4" />
              <SkeletonBlock className="mt-2 h-3 w-1/2" />
              <SkeletonBlock className="mt-4 h-3 w-full" />
            </article>
          ))}
        </div>
      ) : (
        /* Table */
        <div className="overflow-hidden rounded-[18px] border border-[var(--st-line)] bg-[var(--st-soft-surface)]">
          <div className="flex gap-6 border-b border-[var(--st-line)] bg-[var(--st-paper-muted)] px-4 py-3">
            {Array.from({ length: 5 }, (_, index) => (
              <SkeletonBlock className="h-3 w-24" key={index} />
            ))}
          </div>
          <div className="divide-y divide-[var(--st-line)]">
            {Array.from({ length: 7 }, (_, row) => (
              <div className="flex gap-6 px-4 py-4" key={row}>
                {Array.from({ length: 5 }, (_, column) => (
                  <SkeletonBlock
                    className={column === 0 ? "h-4 w-32" : "h-4 w-20"}
                    key={column}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      <span className="sr-only">Loading {page.title}…</span>
    </section>
      )}
      <style jsx>{`
.admin-page-skeleton {
  width: min(100%, 1600px);
  max-width: 100%;
  min-width: 0;
  margin-inline: auto;
  color: var(--text);
}
.admin-page-skeleton .admin-skeleton-panel {
  border-color: var(--border) !important;
  background: var(--panel) !important;
  box-shadow: var(--shadow-sm);
}
.admin-page-skeleton .admin-skeleton-heading { border-color: var(--border); }
.admin-page-skeleton .admin-skeleton-title,
.admin-page-skeleton .admin-skeleton-description,
.admin-page-skeleton .admin-skeleton-kicker { background: var(--panel-2); }
.admin-page-skeleton :global(.admin-skeleton-block) {
  position: relative;
  overflow: hidden;
  background: var(--ops-line, var(--border));
}
.admin-page-skeleton :global(.admin-skeleton-block)::after {
  content: "";
  position: absolute;
  inset: 0;
  transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, rgba(217,251,98,.16), transparent);
  animation: admin-skeleton-sheen 1.7s ease-in-out infinite;
}
@keyframes admin-skeleton-sheen {
  100% { transform: translateX(100%); }
}
@media (prefers-reduced-motion: reduce) {
  .admin-page-skeleton :global(.admin-skeleton-block)::after { animation: none !important; }
}
.admin-page-skeleton.skeleton { min-width: 0; width: 100%; }
`}</style>
    </>
  );
}
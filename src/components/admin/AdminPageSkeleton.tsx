"use client";


import { usePathname } from "next/navigation";

/* ------------------------------------------------------------------ */
/*  Route descriptions                                                 */
/* ------------------------------------------------------------------ */

function describeRoute(pathname: string) {
  if (pathname === "/admin") {
    return {
      title: "Property overview",
      label: "Operations / Overview",
      description:
        "A live view of reservations, room readiness and guest activity.",
      kind: "dashboard",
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
  if (pathname.startsWith("/admin/visitors")) {
    return {
      title: "Visitors",
      label: "Insights / Visitors",
      description: "Explore public-site traffic and visitor activity.",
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
  const isForm = page.kind === "form";
  const isCards =
    page.kind === "cards" ||
    page.kind === "gallery" ||
    page.kind === "guide";
  const showToolbar = !["form", "board", "guide"].includes(page.kind);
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

      {/* Toolbar */}
      {showToolbar && (
        <div className="flex flex-wrap gap-3">
          <SkeletonBlock className="h-10 w-full max-w-xs rounded-xl" />
          <SkeletonBlock className="h-10 w-28 rounded-xl" />
          <SkeletonBlock className="h-10 w-28 rounded-xl" />
        </div>
      )}

      {/* Form */}
      {isForm ? (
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
      <style jsx global>{`.admin-theme .admin-page-skeleton{background:var(--ops-paper);border-color:var(--ops-line)}
.admin-page-skeleton{ width:100%; max-width:1600px; margin:0 auto; min-width:0; color:var(--st-forest-ink); }
.admin-page-skeleton{ width: min(100%, 1600px); margin-inline: auto; }
.admin-page-skeleton{min-width:0;max-width:100%;color:var(--text)}
.admin-page-skeleton .admin-skeleton-panel{border-color:var(--border)!important;background:var(--panel)!important}
.admin-page-skeleton .admin-skeleton-heading{border-color:var(--border)}
.admin-page-skeleton .admin-skeleton-title,.admin-page-skeleton .admin-skeleton-description,.admin-page-skeleton .admin-skeleton-kicker{background:var(--panel-2)}
.admin-page-skeleton .admin-skeleton-panel{box-shadow:var(--shadow-sm)}
.admin-skeleton-block{position:relative;overflow:hidden;background:var(--ops-line,#e4e5dc)}
.admin-skeleton-block::after{content:"";position:absolute;inset:0;transform:translateX(-100%);background:linear-gradient(90deg,transparent,rgba(217,251,98,.16),transparent);animation:admin-skeleton-sheen 1.7s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.admin-skeleton-block::after{animation:none!important}}
@keyframes admin-skeleton-sheen{100%{transform:translateX(100%)}}
.admin-skeleton-block{position:relative;overflow:hidden;background:var(--ops-line,#e4e5dc)}
.admin-skeleton-block::after{content:"";position:absolute;inset:0;transform:translateX(-100%);background:linear-gradient(90deg,transparent,rgba(217,251,98,.16),transparent);animation:admin-skeleton-sheen 1.7s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.admin-skeleton-block::after{animation:none!important}}


.skeleton{min-width:0;width:100%}
`}</style>
    </>
  );
}
"use client";

import { usePathname } from "next/navigation";

function describeRoute(pathname: string) {
  if (pathname === "/admin") return { title: "Property overview", label: "OPERATIONS / OVERVIEW", description: "A live view of reservations, room readiness and guest activity.", kind: "dashboard" };
  if (pathname.startsWith("/admin/bookings")) return { title: pathname.includes("/bookings/") ? "Reservation details" : "Reservations", label: "GUEST OPERATIONS / BOOKINGS", description: "Review arrivals, departures, booking status and guest requests.", kind: "table" };
  if (pathname.startsWith("/admin/rooms/new") || pathname.includes("/edit")) return { title: "Room editor", label: "PROPERTY / ROOM INVENTORY", description: "Room details, availability, rates and guest-facing information.", kind: "form" };
  if (pathname.startsWith("/admin/rooms")) return { title: "Room inventory", label: "PROPERTY / ROOMS", description: "Manage room details, capacity, rates and availability.", kind: "cards" };
  if (pathname.startsWith("/admin/gallery")) return { title: "Media library", label: "PROPERTY / GALLERY", description: "Manage the imagery shown across the guest experience.", kind: "gallery" };
  if (pathname.startsWith("/admin/settings")) return { title: "Property settings", label: "PROPERTY / CONFIGURATION", description: "Your property profile, public content, policies and pricing rules.", kind: "form" };
  if (pathname.startsWith("/admin/messages")) return { title: "Guest inbox", label: "GUEST OPERATIONS / MESSAGES", description: "Review booking conversations and respond to guest messages.", kind: "inbox" };
  if (pathname.startsWith("/admin/housekeeping")) return { title: "Housekeeping", label: "PROPERTY / ROOM READINESS", description: "Manage manual cleaning, inspection and maintenance tasks that affect room readiness.", kind: "board" };
  if (pathname.startsWith("/admin/users")) return { title: "Guest accounts", label: "GUEST OPERATIONS / USERS", description: "Review guest profiles and account activity.", kind: "table" };
  if (pathname.startsWith("/admin/analytics")) return { title: "Performance analytics", label: "INSIGHTS / ANALYTICS", description: "Review consented visits, sessions, page views and reservation-funnel activity.", kind: "dashboard" };
  if (pathname.startsWith("/admin/reports")) return { title: "Property reports", label: "INSIGHTS / REPORTS", description: "Compare reservation values with amounts manually recorded in the payment ledger.", kind: "dashboard" };
  if (pathname.startsWith("/admin/payments")) return { title: "Payment ledger", label: "FINANCE / OFFLINE PAYMENT RECORDS", description: "Review amounts manually recorded against reservations. This ledger does not charge cards, move money or confirm processor settlement.", kind: "table" };
  if (pathname.startsWith("/admin/cancellations")) return { title: "Cancellation requests", label: "GUEST OPERATIONS / CANCELLATIONS", description: "Review guest requests and booking outcomes. Approval updates the reservation; it does not issue a payment refund.", kind: "table" };
  if (pathname.startsWith("/admin/reviews")) return { title: "Guest reviews", label: "GUEST EXPERIENCE / MODERATION", description: "Moderate feedback and publish approved reviews.", kind: "table" };
  if (pathname.startsWith("/admin/enquiries")) return { title: "Enquiries", label: "GUEST EXPERIENCE / ENQUIRIES", description: "Review questions sent through the public contact form.", kind: "table" };
  if (pathname.startsWith("/admin/audit-logs")) return { title: "Activity history", label: "OPERATIONS / AUDIT TRAIL", description: "A traceable record of important property actions.", kind: "table" };
  if (pathname.startsWith("/admin/visitors")) return { title: "Visitors", label: "INSIGHTS / VISITORS", description: "Explore public-site traffic and visitor activity.", kind: "table" };
  if (pathname.startsWith("/admin/emails")) return { title: "Email activity", label: "OPERATIONS / EMAIL", description: "Review transactional delivery metadata and safe error summaries. Message bodies are not stored.", kind: "table" };
  if (pathname.startsWith("/admin/demo")) return { title: "Demo walkthrough", label: "SHOWCASE / PROPERTY OPERATIONS", description: "Explore the guest journey, property workflows and demo boundaries.", kind: "guide" };
  return { title: "Workspace", label: "PROPERTY OPERATIONS", description: "Preparing your property workspace.", kind: "table" };
}

function SkeletonBlock({ className = "" }: { className?: string }) {
  return <span className={"admin-skeleton-block " + className} aria-hidden="true" />;
}

export default function AdminPageSkeleton() {
  const pathname = usePathname();
  const page = describeRoute(pathname || "/admin");
  const isDashboard = page.kind === "dashboard";
  const isForm = page.kind === "form";
  const isCards = page.kind === "cards" || page.kind === "gallery" || page.kind === "guide";
  const showToolbar = !["form", "board", "guide"].includes(page.kind);
  const isInbox = page.kind === "inbox";
  const isBoard = page.kind === "board";
  const cardCount = page.kind === "gallery" ? 8 : page.kind === "guide" ? 5 : 3;

  return (
    <section className="admin-page-skeleton still-sola-loading" role="status" aria-busy="true" aria-label={"Loading " + page.title}>
      <header className="admin-skeleton-heading">
        <div className="min-w-0">
          <SkeletonBlock className="admin-skeleton-kicker" />
          <SkeletonBlock className="admin-skeleton-title" />
          <SkeletonBlock className="admin-skeleton-description" />
        </div>
        <SkeletonBlock className="admin-skeleton-action" />
      </header>

      {isDashboard && (
        <div className="admin-skeleton-metrics">
          {Array.from({ length: 4 }, (_, index) => (
            <article className="admin-skeleton-panel" key={index}>
              <SkeletonBlock className="w-24" />
              <SkeletonBlock className="h-9 w-20 mt-4" />
              <SkeletonBlock className="w-32 mt-3" />
            </article>
          ))}
        </div>
      )}

      {showToolbar && (
        <div className="admin-skeleton-toolbar">
          <SkeletonBlock className="admin-skeleton-search" />
          <SkeletonBlock className="admin-skeleton-filter" />
          <SkeletonBlock className="admin-skeleton-filter" />
        </div>
      )}

      {isForm ? (
        <div className="admin-skeleton-form-grid">
          <article className="admin-skeleton-panel admin-skeleton-form-main">
            <SkeletonBlock className="w-44 h-5 mb-2" />
            <SkeletonBlock className="w-72 max-w-full mb-7" />
            {Array.from({ length: 6 }, (_, index) => (
              <div className="admin-skeleton-field" key={index}>
                <SkeletonBlock className="w-28 mb-2" />
                <SkeletonBlock className="h-11 w-full" />
              </div>
            ))}
          </article>
          <article className="admin-skeleton-panel">
            <SkeletonBlock className="w-32 h-5 mb-5" />
            <SkeletonBlock className="h-40 w-full mb-4" />
            <SkeletonBlock className="h-11 w-full" />
          </article>
        </div>
      ) : isBoard ? (
        <div className="admin-skeleton-board">
          {["READY", "IN PROGRESS", "NEEDS ATTENTION"].map((column) => (
            <section className="admin-skeleton-panel" key={column}>
              <header className="admin-skeleton-board-heading">
                <SkeletonBlock className="w-28" />
                <SkeletonBlock className="w-8 h-6" />
              </header>
              {Array.from({ length: 3 }, (_, index) => (
                <article className="admin-skeleton-board-card" key={index}>
                  <SkeletonBlock className="w-20" />
                  <SkeletonBlock className="h-5 w-3/4 mt-3" />
                  <SkeletonBlock className="w-full mt-3" />
                  <SkeletonBlock className="w-1/2 mt-2" />
                </article>
              ))}
            </section>
          ))}
        </div>
      ) : isInbox ? (
        <div className="admin-skeleton-inbox admin-skeleton-panel">
          <div className="space-y-4">
            {Array.from({ length: 5 }, (_, index) => <SkeletonBlock className="h-14 w-full" key={index} />)}
          </div>
          <div className="space-y-5">
            <SkeletonBlock className="w-52 h-5" />
            {Array.from({ length: 4 }, (_, index) => <SkeletonBlock className="h-12 w-4/5" key={index} />)}
            <SkeletonBlock className="h-14 w-full mt-8" />
          </div>
        </div>
      ) : isCards ? (
        <div className="admin-skeleton-cards" data-count={cardCount}>
          {Array.from({ length: cardCount }, (_, index) => (
            <article className="admin-skeleton-panel" key={index}>
              <SkeletonBlock className="admin-skeleton-media" />
              <SkeletonBlock className="w-3/4 h-5 mt-4" />
              <SkeletonBlock className="w-1/2 mt-3" />
              <SkeletonBlock className="w-full mt-5" />
            </article>
          ))}
        </div>
      ) : (
        <div className="admin-skeleton-panel admin-skeleton-table">
          <div className="admin-skeleton-table-head">
            {Array.from({ length: 5 }, (_, index) => <SkeletonBlock className="w-24" key={index} />)}
          </div>
          {Array.from({ length: 7 }, (_, row) => (
            <div className="admin-skeleton-table-row" key={row}>
              {Array.from({ length: 5 }, (_, column) => <SkeletonBlock className={column === 0 ? "w-32" : "w-20"} key={column} />)}
            </div>
          ))}
        </div>
      )}
      <span className="sr-only">Loading {page.title}…</span>
    </section>
  );
}

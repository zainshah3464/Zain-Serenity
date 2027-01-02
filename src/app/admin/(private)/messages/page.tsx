"use client";

import { useEffect, useState } from "react";
import BookingMessages from "@/components/BookingMessages";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import AdminAtAGlance from "@/components/admin/AdminAtAGlance";
import {
  MessageCircle,
  Search,
  RefreshCw,
  ArrowLeft,
  Inbox,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/admin/DashboardComponents";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Booking = {
  _id: string;
  roomName: string;
  userEmail: string;
  guestName?: string;
  user?: { name?: string; email?: string } | null;
  status: string;
  checkIn: string;
  checkOut: string;
};

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function MessagesPage() {
  const [items, setItems] = useState<Booking[]>([]);
  const [selected, setSelected] = useState("");
  const [mobileThreadOpen, setMobileThreadOpen] = useState(false);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/bookings", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("Unable to load booking conversations.");
      }
      const rows = await response.json();
      if (!Array.isArray(rows)) {
        throw new Error("The booking inbox returned an invalid response.");
      }
      setItems(rows);
      setSelected((current) =>
        current && rows.some((row: Booking) => row._id === current)
          ? current
          : rows[0]?._id || ""
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to load booking conversations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const task = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(task);
  }, []);

  const filtered = items.filter((item) =>
    (
      item.roomName +
      " " +
      item.userEmail +
      " " +
      (item.guestName || item.user?.name || "") +
      " " +
      (item.user?.email || "") +
      " " +
      item._id
    )
      .toLowerCase()
      .includes(q.toLowerCase())
  );

  const current = items.find((item) => item._id === selected);

  /* ---------- Initial loading ---------- */
  if (loading && items.length === 0) return <AdminPageSkeleton />;

  /* ---------- Fatal error ---------- */
  if (error && !items.length) {
    return (
      <DashboardEntryAnimation>
        <section
          className="mx-auto max-w-3xl rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 sm:p-8"
          role="alert"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
            Guest operations / Messages
          </p>
          <h1 className="mt-3 font-serif text-3xl tracking-[-0.04em] text-[var(--st-forest-ink)]">
            Booking inbox unavailable
          </h1>
          <p className="mt-3 text-sm leading-6 text-[var(--st-muted-ink)]">
            {error}
          </p>
          <button
            type="button"
            onClick={() => void load()}
            className="mt-5 rounded-full bg-[var(--st-action-primary-bg)] px-5 py-3 text-sm font-semibold text-[var(--st-action-primary-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
          >
            Try again
          </button>
        </section>
      </DashboardEntryAnimation>
    );
  }

  return (
    <>
      <style jsx global>{`/* ==========================================================================
   STILL / SOLA — Booking inbox (messages) page
   ========================================================================== */

.page[data-sola-screen="admin-messages"].page[data-sola-screen="admin-messages"] {
  min-width: 0;
  width: 100%;
  font-variant-numeric: tabular-nums;
  color: var(--st-forest-ink, #17211b);
}

.page[data-sola-screen="admin-messages"].page[data-sola-screen="admin-messages"] .inbox-layout {
  min-height: min(690px, calc(100dvh - 190px));
}

.page[data-sola-screen="admin-messages"].page[data-sola-screen="admin-messages"] .inbox-list {
  min-width: 0;
}

.page[data-sola-screen="admin-messages"].page[data-sola-screen="admin-messages"] .inbox-thread {
  min-width: 0;
}

.page[data-sola-screen="admin-messages"].page[data-sola-screen="admin-messages"] .inbox-mobile-back {
  display: none;
}

/* Mobile thread toggle — data-mobile-thread lives on the .page[data-sola-screen="admin-messages"] element */

@media (max-width: 1023px) {
  .page[data-sola-screen="admin-messages"].page[data-sola-screen="admin-messages"][data-mobile-thread="true"] .inbox-list {
    display: none;
  }

  .page[data-sola-screen="admin-messages"].page[data-sola-screen="admin-messages"][data-mobile-thread="false"] .inbox-thread {
    display: none;
  }

  .page[data-sola-screen="admin-messages"].page[data-sola-screen="admin-messages"][data-mobile-thread="true"] .inbox-mobile-back {
    display: inline-flex;
  }
}

.page[data-sola-screen="admin-messages"].page[data-sola-screen="admin-messages"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

.page[data-sola-screen="admin-messages"].page[data-sola-screen="admin-messages"] button,
.page[data-sola-screen="admin-messages"].page[data-sola-screen="admin-messages"] input {
  min-height: 42px;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page[data-sola-screen="admin-messages"].page[data-sola-screen="admin-messages"] {
  color: #f0f0e7;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-messages"].page[data-sola-screen="admin-messages"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* admin-messages: migrated page-specific rules from legacy global layers. */
@media(max-width:767px){.admin-theme .admin-route[data-sola-screen=admin-messages][data-mobile-thread=true] .inbox-list{display:none}
.admin-theme .admin-route[data-sola-screen=admin-messages][data-mobile-thread=false] .inbox-thread{display:none}
.admin-theme .admin-route[data-sola-screen=admin-messages] .inbox-list{max-height:calc(100svh - 250px)}}
`}</style>
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-route sola-page-messages mx-auto w-full max-w-[1560px] space-y-4 px-2 py-3 sm:space-y-5 sm:px-5 sm:py-5 lg:px-8`}
        data-sola-screen="admin-messages"
        data-mobile-thread={mobileThreadOpen ? "true" : "false"}
      >
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm text-[var(--st-forest-ink)]"
          >
            {error}{" "}
            <button
              type="button"
              onClick={() => void load()}
              className="ml-2 font-semibold underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
            >
              Retry
            </button>
          </p>
        )}



                {/* Header */}
        <header className="admin-header border-b border-[var(--st-line)] pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
            Guest communications
          </p>
          <h1 className="mt-2 flex items-center gap-3 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
            <MessageCircle
              className="h-7 w-7 text-[var(--st-coral-ink)]"
              aria-hidden="true"
            />
            Booking inbox
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm leading-6 text-[var(--st-muted-ink)]">
            Private conversations stay attached to their reservation.
          </p>
        </header>

        <AdminAtAGlance
          title="Conversation workload"
          description="The inbox is reservation-linked; counts update with the loaded reservations and search results."
          metrics={[
            { label: "Reservations", value: items.length, detail: "Records available in the inbox" },
            { label: "Matching", value: filtered.length, detail: "Current search results" },
            { label: "Pending", value: items.filter((item) => item.status === "pending").length, detail: "Awaiting reservation decision", tone: "attention" },
            { label: "Confirmed / active", value: items.filter((item) => ["confirmed", "checked_in"].includes(item.status)).length, detail: "Guest stays with active context", tone: "positive" },
          ]}
          breakdownTitle="Reservation conversation mix"
          breakdown={Array.from(new Set(items.map((item) => item.status))).sort().map((status) => ({
            label: status.replaceAll("_", " "),
            value: items.filter((item) => item.status === status).length,
          }))}
        />

        {/* Inbox layout */}
        <div className="inbox-layout grid gap-0 overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] lg:grid-cols-[minmax(260px,340px)_1fr]">
          {/* List */}
          <section
            className="inbox-list border-b border-[var(--st-line)] lg:border-b-0 lg:border-r"
            aria-labelledby="inbox-list-heading"
          >
            <h2 id="inbox-list-heading" className="sr-only">
              Conversations
            </h2>

            <div className="flex items-center gap-2 border-b border-[var(--st-line)] p-3">
              <Search
                size={16}
                className="shrink-0 text-[var(--st-muted-ink)]"
                aria-hidden="true"
              />
              <label htmlFor="inbox-search" className="sr-only">
                Search conversations
              </label>
              <input
                id="inbox-search"
                type="search"
                value={q}
                onChange={(event) => setQ(event.target.value)}
                placeholder="Find guest, room or booking"
                className="min-w-0 flex-1 bg-transparent text-sm text-[var(--st-forest-ink)] outline-none placeholder:text-[var(--st-muted-ink)]"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  aria-label="Clear search"
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[var(--st-muted-ink)] hover:bg-[var(--st-paper-muted)] hover:text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                aria-label="Refresh booking inbox"
                onClick={() => void load()}
                disabled={loading}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-50"
              >
                <RefreshCw
                  size={15}
                  className={loading ? "animate-spin" : ""}
                  aria-hidden="true"
                />
              </button>
            </div>

            <div
              className="max-h-[70vh] overflow-y-auto"
              role="listbox"
              aria-label="Conversation list"
            >
              {filtered.map((item) => {
                const guestLabel =
                  item.guestName || item.user?.name || item.userEmail;
                const active = selected === item._id;
                return (
                  <button
                    key={item._id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    aria-current={active ? "true" : undefined}
                    onClick={() => {
                      setSelected(item._id);
                      setMobileThreadOpen(true);
                    }}
                    className={[
                      "block w-full border-b border-[var(--st-line)] px-4 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--st-volt-citron)]",
                      active
                        ? "bg-[var(--st-paper-muted)]"
                        : "hover:bg-[var(--st-paper-muted)]/60",
                    ].join(" ")}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate font-semibold text-[var(--st-forest-ink)]">
                        {guestLabel}
                      </p>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="mt-1 truncate text-xs text-[var(--st-muted-ink)]">
                      {item.roomName} · {item.userEmail}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-[var(--st-muted-ink)]">
                      #{item._id.slice(-8)}
                    </p>
                  </button>
                );
              })}
              {!filtered.length && (
                <p className="p-6 text-center text-sm text-[var(--st-muted-ink)]">
                  {items.length
                    ? "No matching reservations."
                    : "No bookings yet. New guest conversations appear when a reservation exists."}
                </p>
              )}
            </div>
          </section>

          {/* Thread */}
          <div className="inbox-thread min-w-0">
            <button
              type="button"
              onClick={() => setMobileThreadOpen(false)}
              className="inbox-mobile-back mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-2 text-xs font-semibold text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] lg:hidden"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              All conversations
            </button>

            {current ? (
              <BookingMessages bookingId={current._id} admin />
            ) : (
              <div
                className="flex flex-col items-center justify-center gap-3 p-12 text-center"
                role="status"
              >
                <Inbox
                  size={36}
                  className="text-[var(--st-muted-ink)]"
                  aria-hidden="true"
                />
                <p className="font-serif text-lg text-[var(--st-forest-ink)]">
                  No conversation selected
                </p>
                <p className="max-w-sm text-sm text-[var(--st-muted-ink)]">
                  Select a booking to open its conversation.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardEntryAnimation>
    </>
  );
}
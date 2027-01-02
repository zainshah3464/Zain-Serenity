"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import AdminAtAGlance from "@/components/admin/AdminAtAGlance";
import { StatusBadge } from "@/components/admin/DashboardComponents";
import { formatStayDate } from "@/lib/formatStayDate";
import { formatCurrency } from "@/lib/formatCurrency";
import {
  Search,
  ChevronDown,
  Users,
  Baby,
  MessageSquare,
  Calendar,
  RefreshCw,
  Filter,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  X,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Booking {
  _id: string;
  roomName?: string;
  userEmail?: string;
  guestName?: string;
  user?: { name?: string; email?: string } | null;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  currency?: string;
  status: string;
  guests: number;
  children?: number;
  specialRequests?: string;
  createdAt: string;
}

const ITEMS_PER_PAGE = 12;

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "checked_in", label: "Checked in" },
  { value: "checked_out", label: "Checked out" },
  { value: "no_show", label: "No-show" },
  { value: "expired", label: "Expired" },
];

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function AdminBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roomFilter, setRoomFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setRefreshing(true);
    setError("");
    try {
      const res = await fetch("/api/bookings", { cache: "no-store" });
      if (!res.ok) throw new Error("Unable to load reservations. Please retry.");
      const data = await res.json();
      if (!Array.isArray(data)) {
        throw new Error("The reservation service returned an invalid response.");
      }
      setBookings(data);
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Unable to load reservations. Please retry.";
      setError(message);
      console.error("Failed to fetch bookings:", cause);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const task = window.setTimeout(() => void fetchBookings(), 0);
    return () => window.clearTimeout(task);
  }, [fetchBookings]);

  useEffect(() => {
    const task = window.setTimeout(() => setCurrentPage(1), 0);
    return () => window.clearTimeout(task);
  }, [search, statusFilter, roomFilter, startDate, endDate]);

  const roomNames = useMemo(() => {
    const names = new Set<string>();
    bookings.forEach((b) => {
      if (b.roomName) names.add(b.roomName);
    });
    return Array.from(names).sort();
  }, [bookings]);

  const updateStatus = async (id: string, newStatus: string) => {
    const booking = bookings.find((b) => b._id === id);
    if (!booking) return;
    try {
      const res = await fetch(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        const errData = await res.json();
        setError(
          errData.error ||
            "Unable to update reservation status. Please refresh and try again."
        );
        return;
      }
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status: newStatus } : b))
      );
    } catch {
      setError("A network error prevented the reservation update. Please retry.");
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const clearAllFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setRoomFilter("all");
    setStartDate("");
    setEndDate("");
  };

  const filtered = useMemo(() => {
    let result = bookings;

    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        (b) =>
          b.roomName?.toLowerCase().includes(s) ||
          b.userEmail?.toLowerCase().includes(s) ||
          b.guestName?.toLowerCase().includes(s) ||
          b.user?.name?.toLowerCase().includes(s) ||
          b.user?.email?.toLowerCase().includes(s) ||
          b._id.toLowerCase().includes(s)
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((b) => b.status === statusFilter);
    }

    if (roomFilter !== "all") {
      result = result.filter((b) => b.roomName === roomFilter);
    }

    if (startDate || endDate) {
      const start = startDate
        ? new Date(startDate + "T00:00:00").getTime()
        : Number.NEGATIVE_INFINITY;
      const end = endDate
        ? new Date(endDate + "T23:59:59.999").getTime()
        : Number.POSITIVE_INFINITY;
      result = result.filter((booking) => {
        const checkIn = new Date(booking.checkIn).getTime();
        const checkOut = new Date(booking.checkOut).getTime();
        return checkIn <= end && checkOut > start;
      });
    }

    return result;
  }, [bookings, search, statusFilter, roomFilter, startDate, endDate]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedBookings = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const isFiltersActive =
    search !== "" ||
    statusFilter !== "all" ||
    roomFilter !== "all" ||
    startDate !== "" ||
    endDate !== "";

  /* ---------- Initial loading ---------- */
  if (loading && bookings.length === 0) return <AdminPageSkeleton />;

  /* ---------- Fatal error ---------- */
  if (error && bookings.length === 0) {
    return (
      <DashboardEntryAnimation>
        <section
          className="mx-auto max-w-3xl rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 sm:p-8"
          role="alert"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
            Guest operations / Bookings
          </p>
          <h1 className="mt-3 font-serif text-3xl tracking-[-0.04em] text-[var(--st-forest-ink)]">
            Reservations unavailable
          </h1>
          <p className="mt-3 text-sm leading-6 text-[var(--st-muted-ink)]">
            {error}
          </p>
          <button
            type="button"
            onClick={() => void fetchBookings()}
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
   STILL / SOLA — Bookings page
   ========================================================================== */

.page[data-sola-screen="admin-bookings"].page[data-sola-screen="admin-bookings"] {
  min-width: 0;
  width: 100%;
  font-variant-numeric: tabular-nums;
  color: var(--st-forest-ink, #17211b);
}

.page[data-sola-screen="admin-bookings"].page[data-sola-screen="admin-bookings"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

.page[data-sola-screen="admin-bookings"].page[data-sola-screen="admin-bookings"] button,
.page[data-sola-screen="admin-bookings"].page[data-sola-screen="admin-bookings"] input,
.page[data-sola-screen="admin-bookings"].page[data-sola-screen="admin-bookings"] select {
  min-height: 42px;
}

/* Keep the paired date filters from forcing the bookings page wider
   than a narrow mobile viewport. Each date control gets its own row
   when the available width cannot accommodate both. */
.page[data-sola-screen="admin-bookings"].page[data-sola-screen="admin-bookings"] :global([aria-label="Reservation filters"] > div > div:nth-child(4)) {
  min-width: 0;
  max-width: 100%;
  flex-wrap: wrap;
}

.page[data-sola-screen="admin-bookings"].page[data-sola-screen="admin-bookings"] :global([aria-label="Reservation filters"] > div > div:nth-child(4) > label) {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  flex: 1 1 140px;
  min-width: 0;
  max-width: 100%;
}

.page[data-sola-screen="admin-bookings"].page[data-sola-screen="admin-bookings"] :global([aria-label="Reservation filters"] > div > div:nth-child(4) input[type="date"]) {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  max-width: 100%;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page[data-sola-screen="admin-bookings"].page[data-sola-screen="admin-bookings"] {
  color: #f0f0e7;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-bookings"].page[data-sola-screen="admin-bookings"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* admin-bookings: migrated page-specific rules from legacy global layers. */
.admin-theme [data-admin-route="/admin/bookings"] .admin-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
`}</style>
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-route sola-page-bookings mx-auto w-full max-w-[1560px] space-y-4 px-2 py-3 sm:space-y-5 sm:px-5 sm:py-5 lg:px-8`}
        data-sola-screen="admin-bookings"
      >
        {/* Error banner */}
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm text-[var(--st-forest-ink)]"
          >
            {error}{" "}
            <button
              type="button"
              onClick={() => void fetchBookings()}
              className="ml-2 font-semibold underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
            >
              Retry
            </button>
          </p>
        )}

        {/* Header */}
        

        <header className="admin-header flex flex-wrap items-end justify-between gap-3 border-b border-[var(--st-line)] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
              Guest operations
            </p>
            <h1 className="mt-2 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
              Reservations
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-6 text-[var(--st-muted-ink)]">
              Manage guest reservations, statuses and stay details.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/api/admin/bookings/export"
              download
              className="inline-flex items-center gap-2 rounded-full border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
            >
              <Download size={14} aria-hidden="true" />
              Export CSV
            </a>
            <button
              type="button"
              onClick={() => void fetchBookings()}
              disabled={refreshing}
              aria-label="Refresh reservations"
              className="grid h-10 w-10 place-items-center rounded-full border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-60"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
                aria-hidden="true"
              />
            </button>
          </div>
        </header>

        <AdminAtAGlance
          title="Reservation pulse"
          description="Counts are based on the reservations loaded in this workspace and respond to the active filters."
          metrics={[
            { label: "Matching stays", value: filtered.length, detail: "Current search and date scope" },
            { label: "Awaiting review", value: filtered.filter((booking) => booking.status === "pending").length, detail: "Need a confirmation decision", tone: "attention" },
            { label: "Confirmed", value: filtered.filter((booking) => booking.status === "confirmed").length, detail: "Ready for arrival planning", tone: "positive" },
            { label: "In-house", value: filtered.filter((booking) => booking.status === "checked_in").length, detail: "Guests currently checked in" },
          ]}
          breakdownTitle="Reservation status"
          breakdown={STATUS_OPTIONS.filter((option) => option.value !== "all").map((option) => ({
            label: option.label,
            value: filtered.filter((booking) => booking.status === option.value).length,
          }))}
        />

        {/* Filters — single unified panel; adapts to screen */}
        <section
          className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4"
          aria-label="Reservation filters"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:flex-wrap">
            {/* Search */}
            <div className="relative min-w-0 flex-1 lg:min-w-[240px]">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--st-muted-ink)]"
                aria-hidden="true"
              />
              <label htmlFor="booking-search" className="sr-only">
                Search reservations
              </label>
              <input
                id="booking-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search room or guest…"
                className="w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] py-2.5 pl-9 pr-10 text-sm text-[var(--st-forest-ink)] outline-none transition placeholder:text-[var(--st-muted-ink)] focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-[var(--st-muted-ink)] transition hover:bg-[var(--st-paper-muted)] hover:text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Status */}
            <div className="flex items-center gap-2 rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2">
              <Filter
                size={14}
                className="shrink-0 text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              <label htmlFor="booking-status" className="sr-only">
                Filter by status
              </label>
              <select
                id="booking-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full min-w-0 bg-transparent text-sm text-[var(--st-forest-ink)] outline-none focus-visible:outline-none"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Room */}
            <div className="flex items-center gap-2 rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2">
              <Filter
                size={14}
                className="shrink-0 text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              <label htmlFor="booking-room" className="sr-only">
                Filter by room
              </label>
              <select
                id="booking-room"
                value={roomFilter}
                onChange={(e) => setRoomFilter(e.target.value)}
                className="w-full min-w-0 bg-transparent text-sm text-[var(--st-forest-ink)] outline-none focus-visible:outline-none"
              >
                <option value="all">All rooms</option>
                {roomNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            {/* Dates */}
            <div className="flex items-center gap-2">
              <Calendar
                size={14}
                className="shrink-0 text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              <label className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                <span>From</span>
                <input
                  type="date"
                  aria-label="From booking date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setStartDate(nextStart);
                    if (endDate && nextStart > endDate) setEndDate("");
                  }}
                  className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2 text-xs text-[var(--st-forest-ink)]"
                />
              </label>
              <label className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                <span>To</span>
                <input
                  type="date"
                  aria-label="To booking date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2 text-xs text-[var(--st-forest-ink)]"
                />
              </label>
            </div>

            {isFiltersActive && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="ml-auto whitespace-nowrap rounded-full border border-[var(--st-line)] px-3 py-1.5 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
              >
                Clear all filters
              </button>
            )}
          </div>
        </section>

        {/* List */}
        {filtered.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--st-line)] bg-[var(--st-soft-surface)] px-6 py-16 text-center"
            role="status"
          >
            <Calendar
              size={36}
              className="text-[var(--st-muted-ink)]"
              aria-hidden="true"
            />
            <p className="font-serif text-lg text-[var(--st-forest-ink)]">
              {isFiltersActive
                ? "No bookings match your filters"
                : "No bookings yet"}
            </p>
            <p className="max-w-sm text-sm text-[var(--st-muted-ink)]">
              {isFiltersActive
                ? "Try adjusting the filters, or clear them to see every reservation."
                : "New reservations will appear here as guests book rooms."}
            </p>
            {isFiltersActive && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-2 rounded-full border border-[var(--st-line)] px-4 py-1.5 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <>
            <ul className="space-y-3" role="list">
              <AnimatePresence mode="popLayout">
                {paginatedBookings.map((b, index) => {
                  const expanded = expandedId === b._id;
                  const guestEmail = b.userEmail || b.user?.email || "—";
                  const guestName = b.guestName || b.user?.name || "Guest";

                  return (
                    <motion.li
                      key={b._id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{
                        delay: index * 0.01,
                        duration: 0.2,
                      }}
                    >
                      <article className="overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] shadow-sm">
                        <button
                          type="button"
                          onClick={() => toggleExpand(b._id)}
                          aria-expanded={expanded}
                          aria-controls={`booking-${b._id}-details`}
                          className="flex w-full items-start justify-between gap-4 p-4 text-left transition hover:bg-[var(--st-paper-muted)]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--st-volt-citron)] sm:p-5"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="truncate text-sm font-semibold text-[var(--st-forest-ink)] sm:text-base">
                                {b.roomName || "—"}
                              </h3>
                              <StatusBadge status={b.status} />
                            </div>
                            <p className="mt-1 truncate text-xs text-[var(--st-muted-ink)] sm:text-sm">
                              {guestName} · {guestEmail}
                            </p>
                            <p className="mt-0.5 text-xs text-[var(--st-muted-ink)] sm:text-sm">
                              {formatStayDate(b.checkIn)} →{" "}
                              {formatStayDate(b.checkOut)}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
                            <span className="font-serif text-lg font-normal text-[var(--st-forest-ink)] sm:text-xl">
                              {formatCurrency(
                                b.totalPrice,
                                b.currency || "USD"
                              )}
                            </span>
                            <motion.span
                              animate={{ rotate: expanded ? 180 : 0 }}
                              transition={{ duration: 0.2 }}
                              aria-hidden="true"
                            >
                              <ChevronDown
                                size={20}
                                className="text-[var(--st-muted-ink)]"
                              />
                            </motion.span>
                          </div>
                        </button>

                        <AnimatePresence initial={false}>
                          {expanded && (
                            <motion.div
                              id={`booking-${b._id}-details`}
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{
                                duration: 0.32,
                                ease: [0.4, 0, 0.2, 1],
                              }}
                              className="overflow-hidden"
                            >
                              <div className="space-y-4 border-t border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 px-4 py-4 sm:px-5">
                                {/* Quick links */}
                                <div className="flex flex-wrap gap-2">
                                  <a
                                    href={`/admin/bookings/${b._id}`}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                                  >
                                    <FileText size={14} aria-hidden="true" />
                                    Booking details
                                  </a>
                                  <a
                                    href={`/api/bookings/${b._id}/invoice`}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                                  >
                                    <Download size={14} aria-hidden="true" />
                                    Invoice PDF
                                  </a>
                                </div>

                                {/* Info grid */}
                                <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                                  <div className="flex items-center gap-2 text-[var(--st-muted-ink)]">
                                    <Users
                                      size={14}
                                      className="shrink-0 text-[var(--st-coral-ink)]"
                                      aria-hidden="true"
                                    />
                                    <div>
                                      <dt className="text-[10px] font-semibold uppercase tracking-wide">
                                        Adults
                                      </dt>
                                      <dd className="text-[var(--st-forest-ink)]">
                                        {b.guests}
                                      </dd>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2 text-[var(--st-muted-ink)]">
                                    <Baby
                                      size={14}
                                      className="shrink-0 text-[var(--st-coral-ink)]"
                                      aria-hidden="true"
                                    />
                                    <div>
                                      <dt className="text-[10px] font-semibold uppercase tracking-wide">
                                        Children
                                      </dt>
                                      <dd className="text-[var(--st-forest-ink)]">
                                        {b.children || 0}
                                      </dd>
                                    </div>
                                  </div>
                                  <div className="flex items-start gap-2 text-[var(--st-muted-ink)] sm:col-span-2">
                                    <MessageSquare
                                      size={14}
                                      className="mt-0.5 shrink-0 text-[var(--st-coral-ink)]"
                                      aria-hidden="true"
                                    />
                                    <div className="min-w-0">
                                      <dt className="text-[10px] font-semibold uppercase tracking-wide">
                                        Special requests
                                      </dt>
                                      <dd className="whitespace-pre-wrap break-words text-[var(--st-forest-ink)]">
                                        {b.specialRequests || "None"}
                                      </dd>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2 text-[var(--st-muted-ink)] sm:col-span-2">
                                    <Calendar
                                      size={14}
                                      className="shrink-0 text-[var(--st-coral-ink)]"
                                      aria-hidden="true"
                                    />
                                    <div>
                                      <dt className="text-[10px] font-semibold uppercase tracking-wide">
                                        Booked on
                                      </dt>
                                      <dd className="text-[var(--st-forest-ink)]">
                                        {new Date(
                                          b.createdAt
                                        ).toLocaleDateString()}
                                      </dd>
                                    </div>
                                  </div>
                                </dl>

                                {/* Actions */}
                                {(b.status === "pending" ||
                                  b.status === "confirmed" ||
                                  b.status === "checked_in") && (
                                  <div className="flex flex-wrap gap-2 border-t border-[var(--st-line)] pt-3">
                                    {b.status === "pending" && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            void updateStatus(b._id, "confirmed")
                                          }
                                          className="rounded-xl bg-[var(--st-action-primary-bg)] px-4 py-2 text-xs font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
                                        >
                                          Confirm
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            void updateStatus(b._id, "cancelled")
                                          }
                                          className="rounded-xl border border-[var(--st-clay-coral)] bg-[var(--st-soft-surface)] px-4 py-2 text-xs font-semibold text-[var(--st-coral-ink)] transition hover:bg-[var(--st-clay-coral)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-coral-ink)]"
                                        >
                                          Cancel
                                        </button>
                                      </>
                                    )}
                                    {b.status === "confirmed" && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            void updateStatus(b._id, "checked_in")
                                          }
                                          className="rounded-xl bg-[var(--st-action-primary-bg)] px-4 py-2 text-xs font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
                                        >
                                          Check in
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            void updateStatus(b._id, "no_show")
                                          }
                                          className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-2 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                                        >
                                          Mark no-show
                                        </button>
                                      </>
                                    )}
                                    {b.status === "checked_in" && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          void updateStatus(b._id, "checked_out")
                                        }
                                        className="rounded-xl bg-[var(--st-action-primary-bg)] px-4 py-2 text-xs font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
                                      >
                                        Check out
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </article>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>

            {/* Pagination */}
            {totalPages > 1 && (
              <nav
                aria-label="Reservation pagination"
                className="mt-6 flex flex-wrap items-center justify-center gap-2"
              >
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((p) => Math.max(1, p - 1))
                  }
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                  className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((page) => {
                    if (totalPages <= 7) return true;
                    if (page === 1 || page === totalPages) return true;
                    return Math.abs(page - currentPage) <= 1;
                  })
                  .map((page, index, arr) => {
                    const prev = arr[index - 1];
                    const gapBefore = prev !== undefined && page - prev > 1;
                    return (
                      <span
                        key={page}
                        className="flex items-center gap-2"
                      >
                        {gapBefore && (
                          <span
                            className="text-xs text-[var(--st-muted-ink)]"
                            aria-hidden="true"
                          >
                            …
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setCurrentPage(page)}
                          aria-current={
                            currentPage === page ? "page" : undefined
                          }
                          className={[
                            "grid h-10 min-w-[40px] place-items-center rounded-xl px-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]",
                            currentPage === page
                              ? "bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)]"
                              : "border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] hover:bg-[var(--st-paper-muted)]",
                          ].join(" ")}
                        >
                          {page}
                        </button>
                      </span>
                    );
                  })}

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  aria-label="Next page"
                  className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </DashboardEntryAnimation>
    </>
  );
}
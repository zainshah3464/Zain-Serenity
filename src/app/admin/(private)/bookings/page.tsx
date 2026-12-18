"use client";
import styles from "./page.module.css";
import { useEffect, useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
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
} from "lucide-react";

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

  // Fetch bookings
  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setRefreshing(true);
    setError("");
    try {
      const res = await fetch("/api/bookings", { cache: "no-store" });
      if (!res.ok) throw new Error("Unable to load reservations. Please retry.");
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error("The reservation service returned an invalid response.");
      setBookings(data);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Unable to load reservations. Please retry.";
      setError(message);
      console.error("Failed to fetch bookings:", cause);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { const task = window.setTimeout(() => void fetchBookings(), 0); return () => window.clearTimeout(task); }, [fetchBookings]);

  // Reset page to 1 when filters change
  useEffect(() => { const task = window.setTimeout(() => setCurrentPage(1), 0); return () => window.clearTimeout(task); }, [search, statusFilter, roomFilter, startDate, endDate]);

  // Extract unique room names
  const roomNames = useMemo(() => {
    const names = new Set<string>();
    bookings.forEach((b) => {
      if (b.roomName) names.add(b.roomName);
    });
    return Array.from(names).sort();
  }, [bookings]);

  // Update booking status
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
        setError(errData.error || "Unable to update reservation status. Please refresh and try again.");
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

  // Filtering logic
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
      const start = startDate ? new Date(startDate + "T00:00:00").getTime() : Number.NEGATIVE_INFINITY;
      const end = endDate ? new Date(endDate + "T23:59:59.999").getTime() : Number.POSITIVE_INFINITY;
      // Match stays that overlap the selected window. Either boundary can stand alone.
      result = result.filter((booking) => {
        const checkIn = new Date(booking.checkIn).getTime();
        const checkOut = new Date(booking.checkOut).getTime();
        return checkIn <= end && checkOut > start;
      });
    }

    return result;
  }, [bookings, search, statusFilter, roomFilter, startDate, endDate]);

  // Pagination calculations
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

  if (loading) return <AdminPageSkeleton />;
  if (error && bookings.length === 0) return (
    <section className="mx-auto max-w-3xl rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 sm:p-8" role="alert">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-clay-coral)]">GUEST OPERATIONS / BOOKINGS</p>
      <h1 className="mt-3 text-3xl text-[var(--st-forest-ink)] font-serif tracking-[-0.04em]">Reservations unavailable</h1>
      <p className="mt-3 text-sm leading-6 text-[var(--st-muted-ink)]">{error}</p>
      <button type="button" onClick={() => void fetchBookings()} className="mt-5 rounded-full bg-[var(--st-deep-forest)] px-5 py-3 text-sm font-semibold text-white">Try again</button>
    </section>
  );

  // ---------- White Personalized Loader for Bookings ----------


  return (
    <div className={`${styles.page} admin-route sola-page-bookings mx-auto w-full !max-w-[1560px] space-y-8 !px-4 !py-7 sm:px-7 lg:px-10`} data-sola-screen="admin-bookings">
      {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">{error} <button type="button" onClick={() => void fetchBookings()} className="ml-2 font-semibold underline">Retry</button></p>}
      {/* Header */}
      <div className="admin-header flex items-center justify-between gap-3">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-2xl sm:text-3xl font-normal tracking-tight text-[var(--st-forest-ink)] font-serif tracking-[-0.04em]">
            Bookings
          </h1>
          <p className="text-sm text-[var(--st-muted-ink)] mt-1 font-medium">Manage guest reservations</p>
        </motion.div>

        <div className="admin-actions flex items-center gap-2 sm:gap-3">
          <a href="/api/admin/bookings/export" download className="inline-flex min-h-10 items-center rounded-full border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)]">Export CSV</a>
          {/* Refresh button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchBookings}
            disabled={refreshing}
            className="p-2.5 bg-[var(--st-soft-surface)]/90 backdrop-blur border border-[var(--st-line)] rounded-2xl text-[var(--st-clay-coral)] shadow-sm hover:shadow-md transition disabled:opacity-60"
            title="Refresh bookings"
          >
            <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} />
          </motion.button>
        </div>
      </div>

      {/* Filters – MOBILE version */}
      <div className="sm:hidden">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[var(--st-soft-surface)]/90 backdrop-blur-xl border border-[var(--st-line)]/60 rounded-2xl p-3 shadow-lg shadow-slate-200/50 space-y-3"
        >
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--st-moss-mineral)] w-4 h-4" />
            <input
              type="text"
              placeholder="Search room or guest..."
              className="w-full pl-9 pr-4 py-3 bg-[var(--st-soft-surface)] border border-[var(--st-line)] rounded-2xl text-base text-[var(--st-forest-ink)] placeholder-slate-400 focus:outline-none focus:border-[var(--st-line)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/30 transition"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* 2x2 Grid */}
          <div className="grid grid-cols-2 gap-2">
            {/* Status */}
            <div className="flex items-center gap-2 bg-[var(--st-soft-surface)] border border-[var(--st-line)] rounded-2xl px-3 py-3 min-h-[44px] active:bg-[var(--st-paper-muted)] transition">
              <Filter size={16} className="text-[var(--st-clay-coral)] shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent text-sm text-[var(--st-forest-ink)] outline-none cursor-pointer w-full min-w-0"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
                <option value="checked_in">Checked in</option>
                <option value="checked_out">Checked out</option>
                <option value="no_show">No-show</option>
                <option value="expired">Expired</option>
              </select>
            </div>

            {/* Room */}
            <div className="flex items-center gap-2 bg-[var(--st-soft-surface)] border border-[var(--st-line)] rounded-2xl px-3 py-3 min-h-[44px] active:bg-[var(--st-paper-muted)] transition">
              <Filter size={16} className="text-[var(--st-clay-coral)] shrink-0" />
              <select
                value={roomFilter}
                onChange={(e) => setRoomFilter(e.target.value)}
                className="bg-transparent text-sm text-[var(--st-forest-ink)] outline-none cursor-pointer w-full min-w-0"
              >
                <option value="all">All Rooms</option>
                {roomNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            {/* Start Date */}
            <label className="admin-date-range-field">
              <span>FROM DATE</span>
              <span className="admin-date-range-control">
                <Calendar size={15} aria-hidden="true" />
                <input type="date" aria-label="From booking date" value={startDate} max={endDate || undefined}
                  onChange={(e) => { const nextStart = e.target.value; setStartDate(nextStart); if (endDate && nextStart > endDate) setEndDate(""); }} />
              </span>
            </label>

            {/* End Date */}
            <label className="admin-date-range-field">
              <span>TO DATE</span>
              <span className="admin-date-range-control">
                <Calendar size={15} aria-hidden="true" />
                <input type="date" aria-label="To booking date" value={endDate} min={startDate || undefined}
                  onChange={(e) => setEndDate(e.target.value)} />
              </span>
            </label>
          </div>

          {(startDate || endDate) && (
            <div className="flex justify-end">
              <button
                onClick={() => { setStartDate(""); setEndDate(""); }}
                className="text-xs font-medium text-[var(--st-clay-coral)] hover:underline active:text-[var(--st-forest-ink)]"
              >
                Clear dates
              </button>
            </div>
          )}

          {isFiltersActive && (
            <div className="flex justify-end">
              <button
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setRoomFilter("all");
                  setStartDate("");
                  setEndDate("");
                }}
                className="text-xs font-medium text-[var(--st-clay-coral)] hover:underline active:text-[var(--st-forest-ink)]"
              >
                Clear all filters
              </button>
            </div>
          )}
        </motion.div>
      </div>

      {/* Filters – DESKTOP version */}
      <div className="hidden sm:block">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[var(--st-soft-surface)]/90 backdrop-blur-xl border border-[var(--st-line)]/60 rounded-2xl p-4 shadow-lg shadow-slate-200/50"
        >
          <div className="admin-toolbar flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--st-moss-mineral)] w-4 h-4" />
              <input
                type="text"
                placeholder="Search room or guest..."
                className="w-full pl-9 pr-4 py-2.5 bg-[var(--st-soft-surface)] border border-[var(--st-line)] rounded-2xl text-sm text-[var(--st-forest-ink)] placeholder-slate-400 focus:outline-none focus:border-[var(--st-line)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/30 transition"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* Status filter */}
            <div className="flex items-center gap-2 bg-[var(--st-soft-surface)] border border-[var(--st-line)] rounded-2xl px-3 py-2.5">
              <Filter size={16} className="text-[var(--st-clay-coral)]" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent text-sm text-[var(--st-forest-ink)] outline-none cursor-pointer"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {/* Room filter */}
            <div className="flex items-center gap-2 bg-[var(--st-soft-surface)] border border-[var(--st-line)] rounded-2xl px-3 py-2.5">
              <Filter size={16} className="text-[var(--st-clay-coral)]" />
              <select
                value={roomFilter}
                onChange={(e) => setRoomFilter(e.target.value)}
                className="bg-transparent text-sm text-[var(--st-forest-ink)] outline-none cursor-pointer"
              >
                <option value="all">All Rooms</option>
                {roomNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date filters */}
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-[var(--st-clay-coral)]" />
              <div className="flex gap-2">
                <label className="admin-date-range-field">
                  <span>FROM</span>
                  <input type="date" aria-label="From booking date" value={startDate} max={endDate || undefined}
                    onChange={(e) => { const nextStart = e.target.value; setStartDate(nextStart); if (endDate && nextStart > endDate) setEndDate(""); }} />
                </label>
                <label className="admin-date-range-field">
                  <span>TO</span>
                  <input type="date" aria-label="To booking date" value={endDate} min={startDate || undefined}
                    onChange={(e) => setEndDate(e.target.value)} />
                </label>
              </div>
              {(startDate || endDate) && (
                <button
                  onClick={() => { setStartDate(""); setEndDate(""); }}
                  className="text-xs text-[var(--st-clay-coral)] hover:underline whitespace-nowrap"
                >
                  Clear
                </button>
              )}
            </div>

            {isFiltersActive && (
              <button
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setRoomFilter("all");
                  setStartDate("");
                  setEndDate("");
                }}
                className="text-xs text-[var(--st-clay-coral)] hover:underline whitespace-nowrap ml-auto"
              >
                Clear all filters
              </button>
            )}
          </div>
        </motion.div>
      </div>

      {/* Bookings list with pagination */}
      {filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16 bg-[var(--st-soft-surface)]/90 backdrop-blur-xl border border-[var(--st-line)]/60 rounded-2xl shadow-lg shadow-slate-200/50"
        >
          <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-[var(--st-muted-ink)]">No bookings match your filters.</p>
          {isFiltersActive && (
            <button
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setRoomFilter("all");
                setStartDate("");
                setEndDate("");
              }}
              className="mt-3 text-[var(--st-clay-coral)] text-sm underline"
            >
              Clear all filters
            </button>
          )}
        </motion.div>
      ) : (
        <>
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {paginatedBookings.map((b, index) => (
                <motion.div
                  key={b._id}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.01, duration: 0.2 }}
                  className="bg-[var(--st-soft-surface)]/90 backdrop-blur-xl border border-[var(--st-line)]/60 rounded-2xl shadow-md shadow-slate-200/40 overflow-hidden hover:shadow-lg hover:shadow-slate-200/50 transition-shadow"
                >
                  <div
                    className="flex flex-wrap items-center justify-between p-4 sm:p-5 cursor-pointer hover:bg-[var(--st-paper-muted)]/40 active:bg-[var(--st-paper-muted)]/70 transition"
                    onClick={() => toggleExpand(b._id)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-[var(--st-forest-ink)] truncate text-sm sm:text-base">
                          {b.roomName || "—"}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-bold capitalize ${
                            ["confirmed", "checked_in", "checked_out"].includes(b.status)
                              ? "bg-emerald-100 text-emerald-700"
                              : ["cancelled", "no_show", "expired"].includes(b.status)
                              ? "bg-rose-100 text-rose-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {b.status.replaceAll("_", " ")}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[var(--st-muted-ink)] mt-0.5 truncate">
                        {b.userEmail || "—"}
                      </p>
                      <p className="text-xs sm:text-sm text-[var(--st-muted-ink)]">
                        {formatStayDate(b.checkIn)} →{" "}
                        {formatStayDate(b.checkOut)}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 mt-2 sm:mt-0">
                      <span className="text-[var(--st-clay-coral)] font-bold text-lg sm:text-xl">
                        {formatCurrency(b.totalPrice, b.currency || "USD")}
                      </span>
                      <motion.div
                        animate={{ rotate: expandedId === b._id ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ChevronDown size={20} className="text-[var(--st-moss-mineral)]" />
                      </motion.div>
                    </div>
                  </div>

                  <AnimatePresence>
                    {expandedId === b._id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                        className="border-t border-[var(--st-line)]/50 bg-[var(--st-warm-paper)]/50 px-4 sm:px-5 py-3 sm:py-4 space-y-3 overflow-hidden"
                      >
                        <div className="flex flex-wrap gap-2">
                          <a href={`/admin/bookings/${b._id}`} className="rounded-xl border border-[var(--st-line)] px-3 py-2 text-xs font-semibold text-[var(--st-forest-ink)] hover:bg-[var(--st-paper-muted)]">Booking details</a>
                          <a href={`/api/bookings/${b._id}/invoice`} className="rounded-xl border border-[var(--st-line)] px-3 py-2 text-xs font-semibold text-[var(--st-forest-ink)] hover:bg-[var(--st-warm-paper)]">Invoice PDF</a>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 text-xs sm:text-sm">
                          <div className="flex items-center gap-2 text-[var(--st-muted-ink)]">
                            <Users size={14} className="text-[var(--st-clay-coral)] shrink-0" />
                            <span>
                              <strong>Guests:</strong> {b.guests}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[var(--st-muted-ink)]">
                            <Baby size={14} className="text-[var(--st-clay-coral)] shrink-0" />
                            <span>
                              <strong>Children:</strong> {b.children || 0}
                            </span>
                          </div>
                          <div className="flex items-start gap-2 text-[var(--st-muted-ink)] sm:col-span-2">
                            <MessageSquare size={14} className="text-[var(--st-clay-coral)] mt-0.5 shrink-0" />
                            <span>
                              <strong>Special Requests:</strong>{" "}
                              {b.specialRequests || "None"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[var(--st-muted-ink)] sm:col-span-2">
                            <Calendar size={14} className="text-[var(--st-clay-coral)] shrink-0" />
                            <span>
                              <strong>Booked on:</strong>{" "}
                              {new Date(b.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {(b.status === "pending" || b.status === "confirmed" || b.status === "checked_in") && (
                          <div className="flex gap-2 pt-2">
                            {b.status === "pending" && <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                updateStatus(b._id, "confirmed");
                              }}
                              className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-1.5 rounded-xl text-xs font-semibold transition shadow-md active:bg-emerald-700"
                            >
                              Confirm
                            </motion.button>}
                            {b.status === "pending" && <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                updateStatus(b._id, "cancelled");
                              }}
                              className="bg-rose-500 hover:bg-rose-600 text-white px-4 py-1.5 rounded-xl text-xs font-semibold transition shadow-md active:bg-rose-700"
                            >
                              Cancel
                            </motion.button>}
                            {b.status === "confirmed" && <>
                              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={(e) => { e.stopPropagation(); updateStatus(b._id, "checked_in"); }} className="rounded-xl bg-[var(--st-forest-ink)] px-4 py-1.5 text-xs font-semibold text-white shadow-md transition hover:bg-[var(--st-forest-ink)]">Check in</motion.button>
                              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={(e) => { e.stopPropagation(); updateStatus(b._id, "no_show"); }} className="rounded-xl bg-slate-600 px-4 py-1.5 text-xs font-semibold text-white shadow-md transition hover:bg-slate-700">Mark no-show</motion.button>
                            </>}
                            {b.status === "checked_in" && <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={(e) => { e.stopPropagation(); updateStatus(b._id, "checked_out"); }} className="rounded-xl bg-[var(--st-forest-ink)] px-4 py-1.5 text-xs font-semibold text-white shadow-md transition hover:bg-[var(--st-forest-ink)]">Check out</motion.button>}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Pagination controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-xl bg-[var(--st-soft-surface)]/90 border border-[var(--st-line)] text-[var(--st-muted-ink)] disabled:opacity-40 hover:bg-[var(--st-paper-muted)] active:bg-[var(--st-paper-muted)] transition"
              >
                <ChevronLeft size={18} />
              </motion.button>

              {Array.from({ length: totalPages }, (_, i) => (
                <motion.button
                  key={i}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-9 h-9 rounded-xl text-sm font-medium transition active:scale-95 ${
                    currentPage === i + 1
                      ? "bg-[var(--st-forest-ink)] text-white shadow-md shadow-slate-300/50"
                      : "bg-[var(--st-soft-surface)]/90 border border-[var(--st-line)] text-[var(--st-muted-ink)] hover:bg-[var(--st-paper-muted)]"
                  }`}
                >
                  {i + 1}
                </motion.button>
              ))}

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-xl bg-[var(--st-soft-surface)]/90 border border-[var(--st-line)] text-[var(--st-muted-ink)] disabled:opacity-40 hover:bg-[var(--st-paper-muted)] active:bg-[var(--st-paper-muted)] transition"
              >
                <ChevronRight size={18} />
              </motion.button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
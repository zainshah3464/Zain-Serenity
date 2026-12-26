"use client";

import "./bookings.global.css";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { formatStayDate } from "@/lib/formatStayDate";
import { formatCurrency } from "@/lib/formatCurrency";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Users,
  DollarSign,
  Clock,
  Baby,
  MessageSquare,
  RefreshCw,
  Filter,
  Ticket,
} from "lucide-react";
import styles from "./bookings.module.css";

interface Booking {
  _id: string;
  roomId: string;
  roomName?: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  children?: number;
  specialRequests?: string;
  totalPrice: number;
  currency?: string;
  status: string;
  createdAt: string;
  cancellationRequest?: { status: "pending" | "approved" | "rejected"; reason: string; requestedAt: string };
}

export default function MyBookingsPage() {
  const { status } = useSession();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [checkInFrom, setCheckInFrom] = useState("");
  const [checkInTo, setCheckInTo] = useState("");
  const [cancellationId, setCancellationId] = useState<string | null>(null);
  const [cancellationReason, setCancellationReason] = useState("");
  const [cancellationBusy, setCancellationBusy] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [bookingsError, setBookingsError] = useState("");
  const [propertyTodayKey, setPropertyTodayKey] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/property-settings", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((settings) => {
        if (!active) return;
        const timezone = settings?.timezone || "Indian/Mauritius";
        const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
        const part = (type: string) => parts.find((item) => item.type === type)?.value || "";
        setPropertyTodayKey(part("year") + "-" + part("month") + "-" + part("day"));
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  // Fetch bookings from API
  const fetchBookings = useCallback(async () => {
    setRefreshing(true);
    setBookingsError("");
    try {
      const res = await fetch("/api/bookings", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "We couldn’t refresh your reservations.");
      const list = Array.isArray(data) ? data : [];
      setBookings(list);
      setLoading(false);
    } catch (cause) {
      setBookingsError(cause instanceof Error ? cause.message : "We couldn’t refresh your reservations.");
      setLoading(false);
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Initial load + auth check
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status !== "authenticated") return;
    const controller = new AbortController();
    async function loadInitialBookings() {
      setRefreshing(true);
      try {
        setBookingsError("");
        const response = await fetch("/api/bookings", { cache: "no-store", signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load reservations.");
        if (!controller.signal.aborted) setBookings(Array.isArray(data) ? data : []);
      } catch (cause) {
        if (!controller.signal.aborted) {
          setBookings([]);
          setBookingsError(cause instanceof Error ? cause.message : "Unable to load reservations.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }
    void loadInitialBookings();
    return () => controller.abort();
  }, [status, router]);

  // Derived filtered list (immediate, no extra state)
  const filteredBookings = useMemo(() => bookings.filter((booking) => {
    const stayDate = booking.checkIn.slice(0, 10);
    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
    const matchesFrom = !checkInFrom || stayDate >= checkInFrom;
    const matchesTo = !checkInTo || stayDate <= checkInTo;
    return matchesStatus && matchesFrom && matchesTo;
  }), [bookings, statusFilter, checkInFrom, checkInTo]);
  const areBookingFiltersActive = statusFilter !== "all" || Boolean(checkInFrom || checkInTo);
  const clearBookingFilters = () => {
    setStatusFilter("all");
    setCheckInFrom("");
    setCheckInTo("");
  };

  // Loading skeleton
  if (status === "loading" || loading) {
    return (
      <div className="still-my-bookings-loading min-h-screen flex items-center justify-center">
        <div className="space-y-4 w-80">
          {Array.from({ length: 3 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="still-bookings-skeleton-card"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.page} still-my-bookings-page page-shell min-h-screen py-16`} data-sola-screen="my-bookings">
      <div className="wrap still-bookings-inner mx-auto px-4">
        {/* Header */}
                <div className="page-top still-bookings-page-top mb-5">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="still-bookings-heading">
            <p className="eyebrow">GUEST SPACE / YOUR STAYS</p>
            <h1>My <em>bookings.</em></h1>
            <p>Keep your reservation details, documents and conversations together.</p>
          </motion.div>
        </div>

        <div className="still-bookings-toolbar" role="group" aria-label="Filter reservations">
          <label className="still-bookings-filter">
            <Filter size={16} aria-hidden="true" />
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter reservations by status">
              <option value="all">All reservations</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="checked_in">Checked in</option>
              <option value="checked_out">Checked out</option>
              <option value="cancelled">Cancelled</option>
              <option value="no_show">No-show</option>
              <option value="expired">Expired</option>
            </select>
          </label>
          <label className="still-bookings-date-filter">
            <span>CHECK-IN FROM</span>
            <input type="date" value={checkInFrom} max={checkInTo || undefined} onChange={(event) => setCheckInFrom(event.target.value)} />
          </label>
          <label className="still-bookings-date-filter">
            <span>CHECK-IN TO</span>
            <input type="date" value={checkInTo} min={checkInFrom || undefined} onChange={(event) => setCheckInTo(event.target.value)} />
          </label>
          {areBookingFiltersActive && <button type="button" onClick={clearBookingFilters} className="still-bookings-clear-all">Clear filters</button>}
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={fetchBookings} disabled={refreshing} className="still-bookings-refresh" title="Refresh bookings" aria-label="Refresh bookings">
            <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} />
          </motion.button>
        </div>

        {actionMessage && <p role="status" className="still-bookings-feedback is-success">{actionMessage}</p>}
        {bookingsError && (
          <div role="alert" className="still-bookings-feedback is-error">
            <span>{bookingsError}</span>
            <button type="button" onClick={fetchBookings} disabled={refreshing} className="still-bookings-retry">{refreshing ? "Retrying…" : "Try again"}</button>
          </div>
        )}

        {/* Bookings list */}
        {bookingsError ? null : filteredBookings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="still-bookings-empty"
          >
            <span className="still-bookings-empty-icon"><Calendar size={24} aria-hidden="true" /></span>
            <p className="still-bookings-empty-copy">
              {!areBookingFiltersActive
                ? "No reservations yet. Discover a room and plan your next stay."
                : "No reservations match your filters."}
            </p>
            {areBookingFiltersActive ? (
              <button type="button" onClick={clearBookingFilters} className="still-bookings-clear-filter">Clear filters</button>
            ) : (
              <Link href="/rooms" className="still-bookings-discover-link">Discover rooms <span aria-hidden="true">↗</span></Link>
            )}
          </motion.div>
        ) : (
          <div className="guest-booking-list space-y-5">
            <AnimatePresence mode="popLayout">
              {filteredBookings.map((booking, index) => (
                <motion.div
                  key={booking._id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05, duration: 0.3 }}
                  whileHover={{ y: -2, boxShadow: "0 12px 24px rgba(0,0,0,0.08)" }}
                  className="still-booking-list-card"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="still-booking-list-room-title">
                        {booking.roomName || "Room"}
                      </h3>
                      <div className="still-booking-list-facts">
                        <div className="flex items-center gap-2">
                          <Calendar size={16} className="still-booking-list-fact-icon" />
                          <span>
                            {formatStayDate(booking.checkIn)} –{" "}
                            {formatStayDate(booking.checkOut)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users size={16} className="still-booking-list-fact-icon" />
                          <span>
                            {booking.guests} guest{booking.guests > 1 ? "s" : ""}
                          </span>
                        </div>
                        {booking.children !== undefined && booking.children > 0 && (
                          <div className="flex items-center gap-2">
                            <Baby size={16} className="still-booking-list-fact-icon" />
                            <span>
                              {booking.children} child{booking.children > 1 ? "ren" : ""}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <DollarSign size={16} className="still-booking-list-fact-icon" />
                          <span className="still-booking-list-total">
                            {formatCurrency(booking.totalPrice, booking.currency || "USD")}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock size={16} className="still-booking-list-fact-icon" />
                          <span>
                            Booked {new Date(booking.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {booking.specialRequests && (
                          <div className="flex items-start gap-2 col-span-2 mt-1">
                            <MessageSquare
                              size={16}
                              className="still-booking-list-fact-icon mt-0.5"
                            />
                            <span className="still-booking-list-note">
                              {booking.specialRequests}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="still-booking-list-actions">
                      <a href={`/my-bookings/${booking._id}`} className="still-booking-action">Booking details</a>
                      <a href={`/api/bookings/${booking._id}/invoice`} className="still-booking-action">Invoice PDF</a>
                      {["confirmed", "checked_in", "checked_out"].includes(booking.status) && (
                        <a href={`/my-bookings/${booking._id}/voucher`} target="_blank" rel="noreferrer" className="still-booking-action">
                          <Ticket size={14} /> Voucher
                        </a>
                      )}
                      <motion.span
                        whileHover={{ scale: 1.05 }}
                        className={"still-booking-status-pill " + (["confirmed", "checked_in", "checked_out"].includes(booking.status) ? "is-confirmed" : ["cancelled", "no_show", "expired"].includes(booking.status) ? "is-cancelled" : "is-pending")}
                      >{booking.status}</motion.span>
                      {booking.cancellationRequest?.status === "pending" && <span className="still-booking-request-status is-pending">Cancellation pending</span>}
                      {booking.cancellationRequest?.status === "rejected" && <span className="still-booking-request-status is-rejected">Request declined</span>}
                      {(booking.status === "confirmed" || booking.status === "pending") && propertyTodayKey && new Date(booking.checkIn).toISOString().slice(0, 10) > propertyTodayKey && (!booking.cancellationRequest || booking.cancellationRequest.status === "rejected") && <button type="button" onClick={() => { setCancellationId(booking._id); setCancellationReason(""); setActionMessage(""); }} className="still-booking-action is-danger">Request cancellation</button>}
                    </div>
                    {cancellationId === booking._id && <div className="still-booking-cancellation-editor">
                      <label className="still-booking-cancellation-label">Reason for cancellation request<textarea rows={2} maxLength={500} value={cancellationReason} onChange={(event) => setCancellationReason(event.target.value)} placeholder="Please tell us why you need to cancel." className="still-booking-cancellation-textarea"/></label>
                      <div className="still-booking-cancellation-actions"><button type="button" onClick={() => setCancellationId(null)} className="still-booking-cancel-edit">Keep booking</button><button type="button" disabled={cancellationBusy || !cancellationReason.trim()} onClick={async () => { setCancellationBusy(true); setActionMessage(""); try { const response = await fetch(`/api/bookings/${booking._id}/cancellation`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reason: cancellationReason }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Unable to submit request."); setActionMessage("Cancellation request submitted for property review."); setCancellationId(null); await fetchBookings(); } catch (cause) { setActionMessage(cause instanceof Error ? cause.message : "Unable to submit request."); } finally { setCancellationBusy(false); } }} className="still-booking-submit-cancellation">{cancellationBusy ? "Submitting…" : "Submit request"}</button></div>
                    </div>}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
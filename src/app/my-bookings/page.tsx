"use client";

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
    <>
      {(
    <div className={`page min-w-0 isolate still-my-bookings-page page-shell min-h-screen py-16`} data-sola-screen="my-bookings">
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
      )}
      <style jsx global>{`.still-my-bookings-page{width:100%;max-width:100%;overflow:clip;background:radial-gradient(ellipse at 95% 0%,rgba(168,178,164,.12),transparent 32%),var(--st-warm-paper);color:var(--st-forest-ink)}
.still-my-bookings-page>div{width:min(100%,960px)}
.still-my-bookings-page h1{color:var(--st-forest-ink)!important;font:400 clamp(36px,5vw,54px)/1.02 var(--st-serif)!important;letter-spacing:-.05em}
.still-my-bookings-page h1 span{color:var(--st-clay-coral)!important}
.still-my-bookings-page :where(.bg-white\\/70,.bg-white\\/80,.bg-white\\/50,.bg-white){background:var(--st-soft-surface)!important;border-color:var(--st-line)!important}
.still-my-bookings-page :where(.text-gray-800,.text-gray-700,.text-slate-900){color:var(--st-forest-ink)!important}
.still-my-bookings-page :where(.text-gray-600,.text-gray-500,.text-slate-600,.text-slate-500){color:var(--st-muted-ink)!important}
.still-my-bookings-page :where(.text-teal-600,.text-teal-700,.text-cyan-700,.text-cyan-800){color:var(--st-forest-ink)!important}
.still-my-bookings-page :where(.border-white\\/80,.border-slate-200,.border-cyan-200,.border-teal-200){border-color:var(--st-line)!important}
.still-my-bookings-page :where(select,textarea){max-width:100%;background:var(--st-warm-paper)!important;color:var(--st-forest-ink)!important;border-color:var(--st-line)!important}
.still-my-bookings-page :where(.bg-cyan-50,.bg-teal-50){background:var(--st-paper-muted)!important}
.still-my-bookings-page :where(.bg-cyan-700,.bg-cyan-800,.bg-teal-600,.bg-teal-700){background:var(--st-deep-forest)!important;color:var(--st-warm-paper)!important}
.still-my-bookings-page :where(.bg-green-100,.bg-emerald-100){background:rgba(217,251,98,.24)!important;color:var(--st-forest-ink)!important}
.still-my-bookings-page :where(.bg-yellow-100){background:rgba(217,251,98,.18)!important;color:var(--st-forest-ink)!important}
.still-my-bookings-page :where(.bg-red-100){background:rgba(228,122,95,.14)!important;color:var(--st-forest-ink)!important}
.still-my-bookings-page :where(button,a){-webkit-tap-highlight-color:transparent;transition:transform .2s,border-color .2s,background .2s,color .2s}
.still-my-bookings-page :where(button:focus-visible,a:focus-visible,select:focus-visible,textarea:focus-visible){outline:2px solid var(--st-clay-coral);outline-offset:3px}
.still-my-bookings-page :where(textarea){min-height:76px}
html[data-theme="dark"] .still-my-bookings-page{background:var(--st-warm-paper)!important;color:var(--st-forest-ink)}
html[data-theme="dark"] .still-my-bookings-page :where(.bg-white\\/70,.bg-white\\/80,.bg-white,.bg-cyan-50,.bg-teal-50,.bg-slate-50){background:var(--st-soft-surface)!important;color:var(--st-forest-ink)!important}
html[data-theme="dark"] .still-my-bookings-page :where(.text-gray-800,.text-gray-700,.text-gray-600,.text-gray-500,.text-slate-700,.text-slate-600,.text-slate-500,.text-teal-600,.text-teal-700,.text-cyan-700,.text-cyan-800){color:var(--st-muted-ink)!important}
@media(max-width:640px){.still-my-bookings-page{padding-top:42px!important;padding-bottom:58px!important}
.still-my-bookings-page>div{width:calc(100% - 32px)}
.still-my-bookings-page h1{font-size:39px!important}
.still-my-bookings-page .flex.items-center.gap-3{flex-wrap:wrap}}
.still-interior-main .still-my-bookings-page{
  padding-top:calc(var(--header,86px) + 34px)!important;
}
.still-my-bookings-page{ width: 100%; min-width: 0; color: var(--text); }
.still-my-bookings-page .guest-booking{ max-width: 1100px; }
.still-my-bookings-page .guest-booking-list{ display: grid; gap: 18px; }
.still-my-bookings-page .guest-booking-list > *{ min-width: 0; }
.still-my-bookings-page .guest-booking-list > article{
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  background: var(--panel);
  box-shadow: var(--shadow-sm);
}
.still-my-bookings-page .guest-booking-list :where(.flex.items-center.gap-3){ min-width: 0; }
.still-my-bookings-page .guest-booking-list :where(a, button){ max-width: 100%; }
@media (max-width: 767px){.still-my-bookings-page{ padding-top: calc(var(--header) + 26px) !important; }
.still-my-bookings-page .guest-booking{ width: calc(100% - 32px); }
.still-my-bookings-page .guest-booking-list > *{ padding: 18px !important; }
.still-my-bookings-page .guest-booking-list .flex.items-center.gap-3{ flex-wrap: wrap; }}
@media (max-width: 420px){.still-my-bookings-page .guest-booking-list > *{ padding: 15px !important; }}
.still-my-bookings-page{width:100%;min-width:0}
.still-my-bookings-page .still-bookings-inner{width:100%}
.still-my-bookings-page .page-top{align-items:flex-end}
.still-my-bookings-page .page-top h1{font:400 clamp(46px,6vw,74px)/.92 var(--display)!important;color:var(--text)!important;letter-spacing:-.06em}
.still-my-bookings-page .guest-booking-list{display:grid;gap:15px}
.still-my-bookings-page .guest-booking-list>*{min-width:0;padding:22px!important;border:1px solid var(--border)!important;border-radius:var(--radius-lg)!important;background:var(--panel)!important;color:var(--text);box-shadow:var(--shadow-sm)}
.still-my-bookings-page .guest-booking-list h3{color:var(--text)!important;font:400 26px/1.04 var(--display)!important}
.still-my-bookings-page .guest-booking-list :where(.text-gray-600,.text-gray-500){color:var(--sub)!important}
.still-my-bookings-page .guest-booking-list :where(.text-teal-500,.text-teal-600,.text-teal-700){color:var(--coral)!important}
.still-my-bookings-page .guest-booking-list>* >div{min-width:0}
.still-my-bookings-page .guest-booking-list>* >div:last-child{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.still-my-bookings-page .guest-booking-list :where(a,button){max-width:100%;min-height:38px;padding:9px 12px;border-radius:999px;border:1px solid var(--border);background:transparent;color:var(--text);font:8px var(--mono);letter-spacing:.04em}
.still-my-bookings-page .guest-booking-list :where(a,button):hover{background:var(--volt);color:var(--forest);border-color:var(--volt)}
.still-my-bookings-page .guest-booking-list .bg-green-100{background:color-mix(in srgb,var(--moss) 25%,var(--panel))!important;color:var(--text)!important}
.still-my-bookings-page .guest-booking-list .bg-red-100{background:color-mix(in srgb,var(--coral) 18%,var(--panel))!important;color:var(--coral)!important}
.still-my-bookings-page .guest-booking-list .bg-yellow-100{background:color-mix(in srgb,var(--volt) 18%,var(--panel))!important;color:var(--text)!important}
@media(max-width:767px){.still-my-bookings-page .still-bookings-inner{width:calc(100% - 32px)}
.still-my-bookings-page .guest-booking-list>*{padding:17px!important}
.still-my-bookings-page .guest-booking-list>* >div:last-child{justify-content:flex-start}}
.still-interior-main .still-my-bookings-page{padding-top:calc(var(--header,68px) + 32px)!important;padding-bottom:76px}
.still-my-bookings-page .still-bookings-inner{ width:min(1180px,calc(100% - 64px));max-width:none; }
.still-my-bookings-page .page-top h1{ font:400 clamp(42px,5.6vw,72px)/.95 var(--st-serif)!important;letter-spacing:-.055em; }
.still-my-bookings-page .guest-booking-list>*{ border:1px solid var(--st-line)!important;border-radius:20px!important;background:var(--st-soft-surface)!important;box-shadow:0 12px 32px rgba(23,33,27,.05); }
@media(max-width:767px){.still-my-bookings-page .still-bookings-inner{ width:calc(100% - 32px); }
.still-my-bookings-page .still-bookings-toolbar{ display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-bottom:18px; }
.still-my-bookings-page .still-bookings-filter{ min-width:0; }
.still-my-bookings-page .still-bookings-date-filter{ min-width:0;padding:0 5px; }
.still-my-bookings-page .still-bookings-clear-all{ grid-column:1/-1; }}
@media(max-width:420px){.still-my-bookings-page .still-bookings-inner{ width:calc(100% - 24px); }}
.still-my-bookings-page{ padding-block:clamp(44px,6vw,78px);background:var(--st-warm-paper); }
.still-my-bookings-page .still-bookings-inner{ width:min(1180px,calc(100% - 64px));max-width:none; }
.still-my-bookings-page .page-top{ align-items:end;gap:24px;margin-bottom:28px; }
.still-my-bookings-page .still-bookings-heading{ min-width:0; }
.still-my-bookings-page .still-bookings-heading h1{
  margin:9px 0 10px;
  color:var(--st-forest-ink);
  font:400 clamp(44px,6vw,78px)/.94 var(--st-serif);
  letter-spacing:-.06em;
}
.still-my-bookings-page .still-bookings-heading h1 em{ color:var(--st-clay-coral);font-style:normal; }
.still-my-bookings-page .still-bookings-heading>p:last-child{ max-width:52ch;margin:0;color:var(--st-muted-ink);font-size:12px;line-height:1.7; }
.still-my-bookings-page .still-bookings-filter{
  display:flex;
  align-items:center;
  gap:9px;
  min-height:44px;
  padding:0 13px;
  border:1px solid var(--st-line);
  border-radius:999px;
  background:var(--st-soft-surface);
  color:var(--st-muted-ink);
  box-shadow:0 4px 14px rgba(23,33,27,.035);
}
.still-my-bookings-page .still-bookings-filter>svg{ flex:none;color:var(--st-clay-coral); }
.still-my-bookings-page .still-bookings-filter select{
  min-width:118px;
  max-width:170px;
  border:0!important;
  background:transparent!important;
  color:var(--st-forest-ink)!important;
  outline:none;
  font-size:11px;
  font-weight:650;
}
.still-my-bookings-page .still-bookings-refresh{
  display:grid;
  place-items:center;
  width:44px;
  height:44px;
  border:1px solid var(--st-line);
  border-radius:50%;
  background:var(--st-soft-surface);
  color:var(--st-forest-ink);
  box-shadow:0 4px 14px rgba(23,33,27,.035);
  transition:background .18s,border-color .18s,transform .18s;
}
.still-my-bookings-page .still-bookings-refresh:hover:not(:disabled){ border-color:var(--st-moss-mineral);background:var(--st-paper-muted);transform:translateY(-1px); }
.still-my-bookings-page .still-bookings-refresh:disabled{ opacity:.55;cursor:wait; }
.still-my-bookings-page .still-bookings-feedback{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:14px;
  margin:0 0 18px;
  padding:13px 16px;
  border:1px solid var(--st-line);
  border-radius:13px;
  font-size:11px;
  line-height:1.55;
}
.still-my-bookings-page .still-bookings-feedback.is-success{ background:color-mix(in srgb,var(--st-moss-mineral) 18%,var(--st-soft-surface));color:var(--st-forest-ink); }
.still-my-bookings-page .still-bookings-feedback.is-error{ border-color:#E7B8A9;background:#FBEEE9;color:#8A3829; }
.still-my-bookings-page .still-bookings-retry{
  flex:none;
  min-height:34px;
  padding:7px 13px;
  border:1px solid currentColor;
  border-radius:999px;
  background:transparent;
  color:inherit;
  font-size:10px;
  font-weight:700;
}
.still-my-bookings-page .still-bookings-empty{
  display:grid;
  justify-items:center;
  gap:14px;
  padding:clamp(46px,8vw,82px) 20px;
  border:1px solid var(--st-line);
  border-radius:22px;
  background:var(--st-soft-surface);
  text-align:center;
  box-shadow:0 12px 34px rgba(23,33,27,.045);
}
.still-my-bookings-page .still-bookings-empty-icon{
  display:grid;
  place-items:center;
  width:58px;
  height:58px;
  border:1px solid var(--st-line);
  border-radius:50%;
  background:var(--st-paper-muted);
  color:var(--st-clay-coral);
}
.still-my-bookings-page .still-bookings-empty-copy{ max-width:48ch;margin:0;color:var(--st-muted-ink);font-size:12px;line-height:1.65; }
.still-my-bookings-page .still-bookings-clear-filter{
  color:var(--st-forest-ink);
  font-size:10px;
  font-weight:700;
  text-decoration:underline;
  text-decoration-color:var(--st-clay-coral);
  text-underline-offset:4px;
}
.still-my-bookings-page .guest-booking-list{ display:grid;gap:14px; }
.still-my-bookings-page .still-booking-list-card{
  min-width:0;
  padding:clamp(18px,2.5vw,28px);
  border:1px solid var(--st-line)!important;
  border-radius:20px!important;
  background:var(--st-soft-surface)!important;
  color:var(--st-forest-ink);
  box-shadow:0 10px 28px rgba(23,33,27,.045);
  transition:border-color .18s,box-shadow .18s,transform .18s;
}
.still-my-bookings-page .still-booking-list-card:hover{ border-color:var(--st-moss-mineral)!important;box-shadow:0 15px 38px rgba(23,33,27,.075); }
.still-my-bookings-page .still-booking-list-room-title{
  margin:0 0 14px;
  color:var(--st-forest-ink);
  font:400 clamp(24px,2.7vw,33px)/1.04 var(--st-serif);
  letter-spacing:-.04em;
  overflow-wrap:anywhere;
}
.still-my-bookings-page .still-booking-list-facts{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:11px 20px;
  color:var(--st-muted-ink);
  font-size:11px;
  line-height:1.55;
}
.still-my-bookings-page .still-booking-list-facts>div{ display:flex;align-items:flex-start;gap:8px;min-width:0; }
.still-my-bookings-page .still-booking-list-fact-icon{ flex:none;margin-top:1px;color:var(--st-clay-coral); }
.still-my-bookings-page .still-booking-list-total{ color:var(--st-forest-ink);font-weight:750;font-variant-numeric:tabular-nums; }
.still-my-bookings-page .still-booking-list-note{ color:var(--st-muted-ink);font-size:11px;line-height:1.65;overflow-wrap:anywhere; }
.still-my-bookings-page .still-booking-list-actions{
  display:flex;
  align-items:center;
  justify-content:flex-start;
  flex-wrap:wrap;
  gap:8px;
  max-width:100%;
}
.still-my-bookings-page .still-booking-action{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:7px;
  min-height:36px;
  padding:8px 12px;
  border:1px solid var(--st-line);
  border-radius:999px;
  background:var(--st-soft-surface);
  color:var(--st-forest-ink);
  font-size:9px;
  font-weight:700;
  letter-spacing:.035em;
  transition:background .16s,border-color .16s,transform .16s;
}
.still-my-bookings-page .still-booking-action:hover{ border-color:var(--st-moss-mineral);background:var(--st-paper-muted);transform:translateY(-1px); }
.still-my-bookings-page .still-booking-action.is-danger{ border-color:#E7B8A9;background:#FBEEE9;color:#8A3829; }
.still-my-bookings-page .still-booking-status-pill,.still-my-bookings-page .still-booking-request-status{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  min-height:32px;
  padding:7px 11px;
  border:1px solid transparent;
  border-radius:999px;
  font:8px/1.2 var(--st-mono);
  letter-spacing:.07em;
  text-align:center;
  text-transform:uppercase;
  white-space:normal;
}
.still-my-bookings-page .still-booking-status-pill.is-confirmed{ border-color:#A8C5AC;background:#EDF4EA;color:#31533A; }
.still-my-bookings-page .still-booking-status-pill.is-cancelled{ border-color:#E7B8A9;background:#FBEEE9;color:#8A3829; }
.still-my-bookings-page .still-booking-status-pill.is-pending{ border-color:#C7D4A3;background:#F1F5DF;color:#46522A; }
.still-my-bookings-page .still-booking-request-status.is-pending{ border-color:#C7D4A3;background:#F1F5DF;color:#46522A; }
.still-my-bookings-page .still-booking-request-status.is-rejected{ border-color:var(--st-line);background:var(--st-paper-muted);color:var(--st-muted-ink); }
.still-my-bookings-page .still-booking-cancellation-editor{
  display:grid;
  gap:12px;
  width:100%;
  margin-top:14px;
  padding:16px;
  border:1px solid color-mix(in srgb,var(--st-clay-coral) 30%,var(--st-line));
  border-radius:15px;
  background:color-mix(in srgb,var(--st-clay-coral) 9%,var(--st-soft-surface));
}
.still-my-bookings-page .still-booking-cancellation-label{ display:grid;gap:8px;color:var(--st-forest-ink);font-size:10px;font-weight:700; }
.still-my-bookings-page .still-booking-cancellation-textarea{
  display:block;
  width:100%;
  min-height:84px;
  resize:vertical;
  padding:11px 13px;
  border:1px solid var(--st-line);
  border-radius:11px;
  background:var(--st-soft-surface);
  color:var(--st-forest-ink);
  font:12px/1.6 var(--st-sans);
  outline:none;
}
.still-my-bookings-page .still-booking-cancellation-textarea:focus{ border-color:var(--st-moss-mineral);box-shadow:0 0 0 3px color-mix(in srgb,var(--st-volt-citron) 32%,transparent); }
.still-my-bookings-page .still-booking-cancellation-actions{ display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px; }
.still-my-bookings-page .still-booking-cancel-edit,.still-my-bookings-page .still-booking-submit-cancellation{
  min-height:37px;
  padding:9px 14px;
  border:1px solid var(--st-line);
  border-radius:999px;
  background:var(--st-soft-surface);
  color:var(--st-forest-ink);
  font-size:10px;
  font-weight:700;
}
.still-my-bookings-page .still-booking-submit-cancellation{ border-color:var(--st-volt-citron);background:var(--st-volt-citron); }
.still-my-bookings-page .still-booking-submit-cancellation:disabled{ opacity:.5;cursor:not-allowed; }
.still-my-bookings-page .still-bookings-skeleton-card{
  width:100%;
  height:96px;
  border:1px solid var(--st-line);
  border-radius:18px;
  background:linear-gradient(100deg,var(--st-paper-muted) 25%,var(--st-soft-surface) 45%,var(--st-paper-muted) 65%);
  background-size:220% 100%;
  animation:still-booking-shimmer 1.4s ease-in-out infinite;
}
html[data-theme="dark"] .still-my-bookings-page .still-bookings-feedback.is-error,html[data-theme="dark"] .still-my-bookings-page .still-booking-action.is-danger,html[data-theme="dark"] .still-my-bookings-page .still-booking-status-pill.is-cancelled{ border-color:#624139;background:#2C1D19;color:#F1B9A8; }
html[data-theme="dark"] .still-my-bookings-page .still-booking-status-pill.is-confirmed,html[data-theme="dark"] .still-my-bookings-page .still-booking-request-status.is-pending{ border-color:#425746;background:#1A2A20;color:#C4DCC6; }
html[data-theme="dark"] .still-my-bookings-page .still-booking-status-pill.is-pending{ border-color:#59643A;background:#27301D;color:#D9E7A0; }
@media (max-width:760px){.still-my-bookings-page .still-bookings-inner{ width:calc(100% - 32px); }
.still-my-bookings-page .page-top{ display:block;align-items:start; }
.still-my-bookings-page .still-bookings-heading h1{ font-size:clamp(40px,11vw,60px); }
.still-my-bookings-page .still-booking-list-actions{ width:100%; }}
@media (max-width:520px){.still-my-bookings-page .still-bookings-filter{ flex:1;min-width:0; }
.still-my-bookings-page .still-bookings-filter select{ min-width:0;width:100%; }
.still-my-bookings-page .still-booking-list-card{ padding:17px; }
.still-my-bookings-page .still-booking-list-facts{ grid-template-columns:minmax(0,1fr);gap:9px; }
.still-my-bookings-page .still-booking-list-actions>*{ flex:1 1 auto; }
.still-my-bookings-page .still-booking-status-pill{ flex:1 1 100%; }
.still-my-bookings-page .still-booking-cancellation-actions>*{ flex:1 1 auto; }}
.still-my-bookings-page .still-bookings-toolbar{
  display:flex;align-items:center;flex-wrap:wrap;gap:10px;
  margin:0 0 22px;padding:13px;
  border:1px solid var(--st-line);border-radius:17px;
  background:var(--st-paper-muted);
}
.still-my-bookings-page .still-bookings-date-filter{
  display:grid;gap:5px;min-width:165px;flex:1 1 165px;
  padding:0 11px;color:var(--st-muted-ink);
}
.still-my-bookings-page .still-bookings-date-filter>span{
  font:8px var(--st-mono);letter-spacing:.12em;text-transform:uppercase;
}
.still-my-bookings-page .still-bookings-date-filter input{
  width:100%;min-height:36px;padding:8px 10px;
  border:1px solid var(--st-line);border-radius:9px;
  background:var(--st-soft-surface);color:var(--st-forest-ink);
  font:10px var(--st-sans);
}
.still-my-bookings-page .still-bookings-clear-all{
  min-height:37px;padding:8px 12px;border:1px solid var(--st-line);
  border-radius:999px;background:transparent;color:var(--st-muted-ink);
  font:8px var(--st-mono);letter-spacing:.08em;text-transform:uppercase;
}
.still-my-bookings-page .still-bookings-clear-all:hover{
  border-color:var(--st-clay-coral);background:color-mix(in srgb,var(--st-clay-coral) 12%,var(--st-soft-surface));color:var(--st-clay-coral);
}
.still-my-bookings-page .still-bookings-discover-link{
  display:inline-flex;align-items:center;gap:7px;min-height:38px;
  padding:9px 16px;border:1px solid var(--st-volt-citron);
  border-radius:999px;background:var(--st-volt-citron);color:var(--st-forest-ink);
  font:9px var(--st-mono);font-weight:700;letter-spacing:.08em;text-transform:uppercase;
}
.still-my-bookings-page .still-bookings-discover-link:hover{ background:var(--st-forest-ink);border-color:var(--st-forest-ink);color:var(--st-warm-paper); }
@media (max-width:760px){.still-my-bookings-page .still-bookings-page-top{ display:block;align-items:flex-start;margin-bottom:18px; }
.still-my-bookings-page .still-bookings-toolbar{
    display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch;
  }
.still-my-bookings-page .still-bookings-filter{ grid-column:1/-1;min-width:0; }
.still-my-bookings-page .still-bookings-date-filter{ min-width:0; }
.still-my-bookings-page .still-bookings-clear-all{ grid-column:1/-1; }
.still-my-bookings-page .still-bookings-refresh{ justify-self:end; }}
@media (max-width:520px){.still-my-bookings-page .still-bookings-toolbar{ grid-template-columns:repeat(2,minmax(0,1fr));padding:11px;gap:8px; }
.still-my-bookings-page .still-bookings-date-filter{ min-width:0;padding:0 3px; }
.still-my-bookings-page .still-bookings-date-filter input{ min-width:0;padding:8px 6px;font-size:9px; }
.still-my-bookings-page .still-bookings-clear-all{ width:100%; }
.still-my-bookings-page .still-bookings-refresh{ width:100%;height:38px;border-radius:999px; }}
.still-my-bookings-page .still-bookings-inner{width:calc(100% - (var(--st-ux-gutter)*2))!important;max-width:none!important;margin-inline:auto}
.still-my-bookings-page{min-width:0;max-width:100%}


/* Route-owned STILL / SOLA rules. Migrated from the legacy global cascade. */
.page{min-width:0;isolation:isolate}
`}</style>
    </>
  );
}
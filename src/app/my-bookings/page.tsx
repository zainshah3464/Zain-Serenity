"use client";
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
  const [cancellationId, setCancellationId] = useState<string | null>(null);
  const [cancellationReason, setCancellationReason] = useState("");
  const [cancellationBusy, setCancellationBusy] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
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
    try {
      const res = await fetch("/api/bookings");
      const data = await res.json();
      const list = Array.isArray(data) ? data : [];
      setBookings(list);
      setLoading(false);
    } catch {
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
        const response = await fetch("/api/bookings", { cache: "no-store", signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load bookings.");
        if (!controller.signal.aborted) setBookings(Array.isArray(data) ? data : []);
      } catch {
        if (!controller.signal.aborted) setBookings([]);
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
  const filteredBookings = useMemo(() => {
    if (statusFilter === "all") return bookings;
    return bookings.filter((b) => b.status === statusFilter);
  }, [bookings, statusFilter]);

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
              className="w-full h-24 bg-white/60 backdrop-blur-lg border border-white/80 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="still-my-bookings-page page-shell min-h-screen py-16" data-sola-screen="my-bookings">
      <div className="wrap guest-booking max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="page-top flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold text-gray-800"
          >
            My <span className="text-teal-600">Bookings</span>
          </motion.h1>

          <div className="flex items-center gap-3">
            {/* Status filter */}
            <div className="flex items-center gap-2 bg-white/70 backdrop-blur-md border border-white/80 rounded-xl px-4 py-2 text-sm text-gray-700 shadow-sm">
              <Filter size={16} className="text-teal-600" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent outline-none text-sm font-medium cursor-pointer"
              >
                <option value="all">All Bookings</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
                <option value="pending">Pending</option>
                <option value="checked_in">Checked in</option>
                <option value="checked_out">Checked out</option>
                <option value="no_show">No-show</option>
                <option value="expired">Expired</option>
              </select>
            </div>

            {/* Refresh button – only spins during fetch */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={fetchBookings}
              disabled={refreshing}
              className="p-3 bg-white/70 backdrop-blur-md border border-white/80 rounded-xl text-teal-600 shadow-sm hover:shadow-md transition-shadow disabled:opacity-70"
              title="Refresh bookings"
            >
              <RefreshCw
                size={18}
                className={`${refreshing ? "animate-spin" : ""}`}
              />
            </motion.button>
          </div>
        </div>

        {actionMessage && <p role="status" className="mb-4 rounded-xl border border-cyan-100 bg-cyan-50 px-4 py-3 text-sm text-cyan-900">{actionMessage}</p>}

        {/* Bookings list */}
        {filteredBookings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 bg-white/50 backdrop-blur-lg rounded-3xl border border-white/80"
          >
            <Calendar className="w-12 h-12 text-teal-300 mx-auto mb-4" />
            <p className="text-gray-500">
              {statusFilter === "all"
                ? "No bookings yet. Start exploring our rooms!"
                : "No bookings match this filter."}
            </p>
            {statusFilter !== "all" && (
              <button
                onClick={() => setStatusFilter("all")}
                className="mt-3 text-teal-600 text-sm underline"
              >
                Clear filter
              </button>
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
                  className="bg-white/80 backdrop-blur-xl border border-white/80 rounded-2xl p-6 shadow-md"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">
                        {booking.roomName || "Room"}
                      </h3>
                      <div className="grid sm:grid-cols-2 gap-2 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Calendar size={16} className="text-teal-500" />
                          <span>
                            {formatStayDate(booking.checkIn)} –{" "}
                            {formatStayDate(booking.checkOut)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users size={16} className="text-teal-500" />
                          <span>
                            {booking.guests} guest{booking.guests > 1 ? "s" : ""}
                          </span>
                        </div>
                        {booking.children !== undefined && booking.children > 0 && (
                          <div className="flex items-center gap-2">
                            <Baby size={16} className="text-teal-500" />
                            <span>
                              {booking.children} child{booking.children > 1 ? "ren" : ""}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <DollarSign size={16} className="text-teal-500" />
                          <span className="font-bold text-teal-700">
                            {formatCurrency(booking.totalPrice, booking.currency || "USD")}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock size={16} className="text-teal-500" />
                          <span>
                            Booked {new Date(booking.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {booking.specialRequests && (
                          <div className="flex items-start gap-2 col-span-2 mt-1">
                            <MessageSquare
                              size={16}
                              className="text-teal-500 mt-0.5"
                            />
                            <span className="text-gray-500">
                              {booking.specialRequests}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <a href={`/my-bookings/${booking._id}`} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50">Booking details</a>
                      <a href={`/api/bookings/${booking._id}/invoice`} className="inline-flex items-center gap-2 rounded-full border border-cyan-200 px-3 py-2 text-xs font-semibold text-cyan-800 transition hover:bg-cyan-50">Invoice PDF</a>
                      {["confirmed", "checked_in", "checked_out"].includes(booking.status) && (
                        <a href={`/my-bookings/${booking._id}/voucher`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-teal-200 px-3 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-50">
                          <Ticket size={14} /> Voucher
                        </a>
                      )}
                      <motion.span
                        whileHover={{ scale: 1.05 }}
                        className={`px-4 py-2 rounded-full text-xs font-bold capitalize tracking-wide ${
                          ["confirmed", "checked_in", "checked_out"].includes(booking.status) ? "bg-green-100 text-green-700" : ["cancelled", "no_show", "expired"].includes(booking.status) ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"
                        }`}
                      >{booking.status}</motion.span>
                      {booking.cancellationRequest?.status === "pending" && <span className="rounded-full bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">Cancellation pending</span>}
                      {booking.cancellationRequest?.status === "rejected" && <span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">Request declined</span>}
                      {(booking.status === "confirmed" || booking.status === "pending") && propertyTodayKey && new Date(booking.checkIn).toISOString().slice(0, 10) > propertyTodayKey && (!booking.cancellationRequest || booking.cancellationRequest.status === "rejected") && <button type="button" onClick={() => { setCancellationId(booking._id); setCancellationReason(""); setActionMessage(""); }} className="rounded-full border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50">Request cancellation</button>}
                    </div>
                    {cancellationId === booking._id && <div className="mt-4 space-y-2 rounded-xl border border-rose-100 bg-rose-50/50 p-4">
                      <label className="block text-xs font-semibold text-slate-700">Reason for cancellation request<textarea rows={2} maxLength={500} value={cancellationReason} onChange={(event) => setCancellationReason(event.target.value)} placeholder="Please tell us why you need to cancel." className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-500"/></label>
                      <div className="flex justify-end gap-2"><button type="button" onClick={() => setCancellationId(null)} className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600">Keep booking</button><button type="button" disabled={cancellationBusy || !cancellationReason.trim()} onClick={async () => { setCancellationBusy(true); setActionMessage(""); try { const response = await fetch(`/api/bookings/${booking._id}/cancellation`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reason: cancellationReason }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Unable to submit request."); setActionMessage("Cancellation request submitted for property review."); setCancellationId(null); await fetchBookings(); } catch (cause) { setActionMessage(cause instanceof Error ? cause.message : "Unable to submit request."); } finally { setCancellationBusy(false); } }} className="rounded-lg bg-cyan-800 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{cancellationBusy ? "Submitting…" : "Submit request"}</button></div>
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
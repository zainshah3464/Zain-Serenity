"use client";

import styles from "./page.module.css";
import { useEffect, useState } from "react";
import BookingMessages from "@/components/BookingMessages";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import { MessageCircle, Search, RefreshCw, ArrowLeft } from "lucide-react";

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
      if (!response.ok) throw new Error("Unable to load booking conversations.");
      const rows = await response.json();
      if (!Array.isArray(rows)) throw new Error("The booking inbox returned an invalid response.");
      setItems(rows);
      setSelected((current) => current && rows.some((row: Booking) => row._id === current) ? current : rows[0]?._id || "");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load booking conversations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { const task = window.setTimeout(() => void load(), 0); return () => window.clearTimeout(task); }, []);

  const filtered = items.filter((item) =>
    (item.roomName + " " + item.userEmail + " " + (item.guestName || item.user?.name || "") + " " + (item.user?.email || "") + " " + item._id).toLowerCase().includes(q.toLowerCase())
  );
  const current = items.find((item) => item._id === selected);

  if (loading) return <AdminPageSkeleton />;
  if (error && !items.length) {
    return (
      <section className="mx-auto max-w-3xl rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 sm:p-8" role="alert">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-clay-coral)]">GUEST OPERATIONS / MESSAGES</p>
        <h1 className="mt-3 text-3xl text-[var(--st-forest-ink)] font-serif tracking-[-0.04em]">Booking inbox unavailable</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--st-muted-ink)]">{error}</p>
        <button type="button" onClick={() => void load()} className="mt-5 rounded-full bg-[var(--st-deep-forest)] px-5 py-3 text-sm font-semibold text-white">Try again</button>
      </section>
    );
  }

  return (
    <div className={`${styles.page} admin-route sola-page-messages mx-auto w-full !max-w-[1560px] space-y-8 !px-4 !py-7 sm:px-7 lg:px-10`} data-sola-screen="admin-messages" data-mobile-thread={mobileThreadOpen ? "true" : "false"}>
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error} <button type="button" onClick={() => void load()} className="ml-2 font-semibold underline">Retry</button></p>}
      <header className="admin-header">
        <div><p className="text-xs font-semibold uppercase tracking-[.2em] text-[var(--st-clay-coral)]">Guest communications</p>
        <h1 className="mt-1 flex items-center gap-2 text-3xl font-normal font-serif tracking-[-0.04em]"><MessageCircle/> Booking inbox</h1>
        <p className="mt-1 text-sm text-[var(--st-muted-ink)]">Private conversations stay attached to their reservation.</p></div>
      </header>
      <div className="inbox-layout grid gap-4 lg:grid-cols-[minmax(260px,340px)_1fr]">
        <section className="inbox-list sola-panel overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)]">
          <div className="flex items-center gap-2 border-b border-[var(--st-line)] p-3">
            <Search size={16} className="text-[var(--st-moss-mineral)]"/>
            <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Find guest, room or booking" className="w-full min-w-0 text-sm outline-none"/>
            <button type="button" aria-label="Refresh booking inbox" onClick={() => void load()} className="rounded-lg border border-[var(--st-line)] p-2"><RefreshCw size={15}/></button>
          </div>
          <div className="max-h-[70vh] overflow-y-auto">
            {filtered.map((item) => (
              <button key={item._id} onClick={() => { setSelected(item._id); setMobileThreadOpen(true); }} className={"block w-full border-b border-[var(--st-line)] p-4 text-left hover:bg-[var(--st-paper-muted)] "+(selected===item._id?"bg-[var(--st-paper-muted)]":"")}>
                <p className="font-semibold text-[var(--st-forest-ink)]">{item.guestName || item.user?.name || item.userEmail}</p>
                <p className="mt-1 truncate text-xs text-[var(--st-muted-ink)]">{item.roomName} · {item.userEmail}</p>
                <p className="mt-1 text-[11px] text-[var(--st-moss-mineral)]">{item._id.slice(-8)} · {item.status}</p>
              </button>
            ))}
            {!filtered.length && <p className="p-6 text-sm text-[var(--st-muted-ink)]">{items.length ? "No matching reservations." : "No bookings yet. New guest conversations appear when a reservation exists."}</p>}
          </div>
        </section>
        <div className="inbox-thread min-w-0">
          <button type="button" onClick={() => setMobileThreadOpen(false)} className="inbox-mobile-back mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--st-line)] px-4 py-2 text-xs font-semibold"><ArrowLeft size={15}/> All conversations</button>
          {current ? <BookingMessages bookingId={current._id} admin/> : <div className="rounded-2xl border border-dashed p-12 text-center text-sm text-[var(--st-muted-ink)]">Select a booking to open its conversation.</div>}
        </div>
      </div>
    </div>
  );
}

"use client";
import styles from "./page.module.css";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Check, MessageSquareText, RefreshCw, Search, X } from "lucide-react";

type ReviewItem = {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  moderationStatus: "pending" | "approved" | "rejected";
  guest?: { name?: string; email?: string } | null;
  roomName: string;
};
type Pagination = { page: number; limit: number; total: number; pages: number; hasNext: boolean; hasPrevious: boolean };

export default function ReviewModerationPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [status, setStatus] = useState("pending");
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 30, total: 0, pages: 0, hasNext: false, hasPrevious: false });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async (page: number, filter: string, search: string, signal?: AbortSignal) => {
    try {
      const params = new URLSearchParams({ page: String(page), limit: "30", status: filter });
      if (search) params.set("q", search);
      const response = await fetch("/api/admin/reviews?" + params.toString(), { cache: "no-store", signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to load reviews.");
      setError("");
      setReviews(data.reviews || []);
      setPagination(data.pagination || { page, limit: 30, total: 0, pages: 0, hasNext: false, hasPrevious: false });
    } catch (cause) {
      if (cause instanceof Error && cause.name === "AbortError") return;
      setError(cause instanceof Error ? cause.message : "Unable to load reviews.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function fetchReviews() {
      try {
        const params = new URLSearchParams({ page: String(pagination.page), limit: "30", status });
        if (appliedQuery) params.set("q", appliedQuery);
        const response = await fetch("/api/admin/reviews?" + params.toString(), { cache: "no-store", signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load reviews.");
        if (controller.signal.aborted) return;
        setError("");
        setReviews(data.reviews || []);
        setPagination(data.pagination || { page: pagination.page, limit: 30, total: 0, pages: 0, hasNext: false, hasPrevious: false });
      } catch (cause) {
        if (controller.signal.aborted || (cause instanceof Error && cause.name === "AbortError")) return;
        setError(cause instanceof Error ? cause.message : "Unable to load reviews.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void fetchReviews();
    return () => controller.abort();
  }, [pagination.page, status, appliedQuery]);

  async function moderate(id: string, nextStatus: "approved" | "rejected") {
    setBusy(id);
    setNotice("");
    setError("");
    try {
      const response = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to update review.");
      setNotice(nextStatus === "approved" ? "Review approved and published." : "Review rejected and hidden.");
      setLoading(true);
      await load(pagination.page, status, appliedQuery);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update review.");
    } finally {
      setBusy("");
    }
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setPagination((current) => ({ ...current, page: 1 }));
    setAppliedQuery(query.trim());
  }

  if (loading && reviews.length === 0) return <AdminPageSkeleton />;
  return (
    <div className={`${styles.page} admin-route sola-page-reviews mx-auto w-full !max-w-[1320px] space-y-8 !px-4 !py-7 sm:px-7 lg:px-10`} data-sola-screen="admin-reviews">
      <header className="admin-header">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--st-clay-coral)]">Guest experience</p>
        <h1 className="mt-2 text-3xl font-normal text-[var(--st-forest-ink)] font-serif tracking-[-0.04em]">Review moderation</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--st-muted-ink)]">Review guest-submitted feedback before it appears publicly. Every moderation decision is recorded in Activity History.</p>
      </header>

      <div className="admin-toolbar flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="review-status">Review status</label>
        <select id="review-status" value={status} onChange={(event) => { setLoading(true); setError(""); setStatus(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-2.5 text-sm text-[var(--st-forest-ink)]">
          <option value="pending">Pending approval</option>
          <option value="approved">Published</option>
          <option value="rejected">Rejected</option>
          <option value="all">All reviews</option>
        </select>
        <form onSubmit={submitSearch} className="flex min-w-0 flex-1 gap-2">
          <label className="sr-only" htmlFor="review-search">Search reviews</label>
          <input id="review-search" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={80} placeholder="Search guest feedback…" className="min-w-0 flex-1 rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-2.5 text-sm outline-none focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/30" />
          <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"><Search size={16}/> Search</button>
        </form>
      </div>

      {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      <section className="overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)]">
        <div className="flex items-center justify-between border-b border-[var(--st-line)] px-5 py-4">
          <div className="flex items-center gap-2"><MessageSquareText size={18} className="text-[var(--st-clay-coral)]"/><h2 className="text-sm font-semibold text-[var(--st-forest-ink)]">Guest reviews</h2></div>
          <span className="text-xs text-[var(--st-muted-ink)]">{pagination.total.toLocaleString()} records</span>
        </div>
        {loading ? <p className="p-10 text-center text-sm text-[var(--st-muted-ink)]">Loading reviews…</p> : reviews.length ? (
          <div className="divide-y divide-slate-100">
            {reviews.map((review) => (
              <article key={review._id} className="space-y-3 px-5 py-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-[var(--st-forest-ink)]">{review.guest?.name || "Guest"}</h3>
                      <span className="text-xs text-[var(--st-muted-ink)]">{review.guest?.email || "No email"}</span>
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">{review.rating}/5</span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--st-muted-ink)]">{review.roomName} · {new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(review.createdAt))}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${review.moderationStatus === "approved" ? "bg-emerald-50 text-emerald-700" : review.moderationStatus === "rejected" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-800"}`}>{review.moderationStatus}</span>
                </div>
                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-[var(--st-forest-ink)]">{review.comment}</p>
                <div className="flex flex-wrap justify-end gap-2">
                  {review.moderationStatus !== "approved" && <button disabled={busy === review._id} onClick={() => void moderate(review._id, "approved")} className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"><Check size={15}/> Approve & publish</button>}
                  {review.moderationStatus !== "rejected" && <button disabled={busy === review._id} onClick={() => void moderate(review._id, "rejected")} className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"><X size={15}/> Reject</button>}
                  {busy === review._id && <RefreshCw size={16} className="animate-spin text-[var(--st-moss-mineral)]"/>}
                </div>
              </article>
            ))}
          </div>
        ) : <p className="p-10 text-center text-sm text-[var(--st-muted-ink)]">{appliedQuery ? "No reviews match this search." : "No reviews in this queue."}</p>}
        <div className="flex items-center justify-between border-t border-[var(--st-line)] px-5 py-4">
          <p className="text-xs text-[var(--st-muted-ink)]">Page {pagination.page} of {Math.max(1, pagination.pages)}</p>
          <div className="flex gap-2">
            <button type="button" disabled={!pagination.hasPrevious || loading} onClick={() => { setLoading(true); setPagination((current) => ({ ...current, page: Math.max(1, current.page - 1) })); }} className="rounded-lg border border-[var(--st-line)] px-4 py-2 text-sm disabled:opacity-40">Previous</button>
            <button type="button" disabled={!pagination.hasNext || loading} onClick={() => { setLoading(true); setPagination((current) => ({ ...current, page: current.page + 1 })); }} className="rounded-lg border border-[var(--st-line)] px-4 py-2 text-sm disabled:opacity-40">Next</button>
          </div>
        </div>
      </section>
    </div>
  );
}

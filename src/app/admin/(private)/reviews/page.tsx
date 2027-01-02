"use client";

import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import AdminAtAGlance from "@/components/admin/AdminAtAGlance";
import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  Check,
  MessageSquareText,
  RefreshCw,
  Search,
  X,
  X as XIcon,
  Star,
  Clock,
  BadgeCheck,
  AlertTriangle,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type ReviewItem = {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  moderationStatus: "pending" | "approved" | "rejected";
  guest?: { name?: string; email?: string } | null;
  roomName: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNext: boolean;
  hasPrevious: boolean;
};

const moderationTone: Record<
  ReviewItem["moderationStatus"],
  { bg: string; fg: string; label: string; icon: React.ReactNode }
> = {
  pending: {
    bg: "var(--st-paper-muted)",
    fg: "var(--st-forest-ink)",
    label: "Pending",
    icon: <Clock size={13} aria-hidden="true" />,
  },
  approved: {
    bg: "color-mix(in srgb, var(--st-volt-citron) 45%, transparent)",
    fg: "#17211B",
    label: "Approved",
    icon: <BadgeCheck size={13} aria-hidden="true" />,
  },
  rejected: {
    bg: "color-mix(in srgb, var(--st-clay-coral) 20%, transparent)",
    fg: "var(--st-clay-coral)",
    label: "Rejected",
    icon: <AlertTriangle size={13} aria-hidden="true" />,
  },
};

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function ReviewModerationPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [status, setStatus] = useState("pending");
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 30,
    total: 0,
    pages: 0,
    hasNext: false,
    hasPrevious: false,
  });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(
    async (
      page: number,
      filter: string,
      search: string,
      signal?: AbortSignal
    ) => {
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "30",
          status: filter,
        });
        if (search) params.set("q", search);
        const response = await fetch(
          "/api/admin/reviews?" + params.toString(),
          { cache: "no-store", signal }
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Unable to load reviews.");
        }
        setError("");
        setReviews(data.reviews || []);
        setPagination(
          data.pagination || {
            page,
            limit: 30,
            total: 0,
            pages: 0,
            hasNext: false,
            hasPrevious: false,
          }
        );
      } catch (cause) {
        if (cause instanceof Error && cause.name === "AbortError") return;
        setError(
          cause instanceof Error ? cause.message : "Unable to load reviews."
        );
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    async function fetchReviews() {
      try {
        const params = new URLSearchParams({
          page: String(pagination.page),
          limit: "30",
          status,
        });
        if (appliedQuery) params.set("q", appliedQuery);
        const response = await fetch(
          "/api/admin/reviews?" + params.toString(),
          { cache: "no-store", signal: controller.signal }
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Unable to load reviews.");
        }
        if (controller.signal.aborted) return;
        setError("");
        setReviews(data.reviews || []);
        setPagination(
          data.pagination || {
            page: pagination.page,
            limit: 30,
            total: 0,
            pages: 0,
            hasNext: false,
            hasPrevious: false,
          }
        );
      } catch (cause) {
        if (
          controller.signal.aborted ||
          (cause instanceof Error && cause.name === "AbortError")
        ) {
          return;
        }
        setError(
          cause instanceof Error ? cause.message : "Unable to load reviews."
        );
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
      if (!response.ok) {
        throw new Error(data.error || "Unable to update review.");
      }
      setNotice(
        nextStatus === "approved"
          ? "Review approved and published."
          : "Review rejected and hidden."
      );
      setLoading(true);
      await load(pagination.page, status, appliedQuery);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to update review."
      );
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

  function clearSearch() {
    setQuery("");
    setLoading(true);
    setError("");
    setPagination((current) => ({ ...current, page: 1 }));
    setAppliedQuery("");
  }

  /* ---------- Initial loading ---------- */
  if (loading && reviews.length === 0) return <AdminPageSkeleton />;

  const totalPages = Math.max(1, pagination.pages);
  const hasQuery = appliedQuery.trim().length > 0;

  return (
    <>
      <style jsx global>{`/* ==========================================================================
   STILL / SOLA — Review moderation page
   ========================================================================== */

.page[data-sola-screen="admin-reviews"].page[data-sola-screen="admin-reviews"] {
  min-width: 0;
  width: 100%;
  font-variant-numeric: tabular-nums;
  color: var(--st-forest-ink, #17211b);
}

.page[data-sola-screen="admin-reviews"].page[data-sola-screen="admin-reviews"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

.page[data-sola-screen="admin-reviews"].page[data-sola-screen="admin-reviews"] button,
.page[data-sola-screen="admin-reviews"].page[data-sola-screen="admin-reviews"] input,
.page[data-sola-screen="admin-reviews"].page[data-sola-screen="admin-reviews"] select {
  min-height: 42px;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page[data-sola-screen="admin-reviews"].page[data-sola-screen="admin-reviews"] {
  color: #f0f0e7;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-reviews"].page[data-sola-screen="admin-reviews"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* admin-reviews: migrated page-specific rules from legacy global layers. */
.admin-theme .admin-route[data-sola-screen=admin-reviews] article{min-width:0}
.admin-theme [data-admin-route="/admin/reviews"] .admin-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
`}</style>
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-route sola-page-reviews mx-auto w-full max-w-[1320px] space-y-4 px-2 py-3 sm:space-y-5 sm:px-5 sm:py-5 lg:px-8`}
        data-sola-screen="admin-reviews"
      >
        {/* Header */}
        

        <header className="admin-header border-b border-[var(--st-line)] pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
            Guest experience
          </p>
          <h1 className="mt-2 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
            Review moderation
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm leading-6 text-[var(--st-muted-ink)]">
            Review guest-submitted feedback before it appears publicly. Every
            moderation decision is recorded in Activity History.
          </p>
        </header>

        <AdminAtAGlance
          title="Moderation snapshot"
          description="The total reflects the selected moderation queue; rating distribution uses the records loaded on this page."
          metrics={[
            { label: "Queue records", value: pagination.total, detail: "Matching the selected status" },
            { label: "Average rating", value: reviews.length ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1) + " / 5" : "—", detail: "Current page average" },
            { label: "Visible reviews", value: reviews.length, detail: "Records available for review" },
            { label: "Page", value: pagination.page + " / " + Math.max(1, pagination.pages), detail: "Current moderation segment" },
          ]}
          breakdownTitle="Rating distribution · current page"
          breakdown={[5, 4, 3, 2, 1].map((rating) => ({
            label: rating + " stars",
            value: reviews.filter((review) => review.rating === rating).length,
          }))}
        />

        {/* Toolbar */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label htmlFor="review-status" className="sr-only">
            Review status
          </label>
          <select
            id="review-status"
            value={status}
            onChange={(event) => {
              setLoading(true);
              setError("");
              setStatus(event.target.value);
              setPagination((current) => ({ ...current, page: 1 }));
            }}
            className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2.5 text-sm text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
          >
            <option value="pending">Pending approval</option>
            <option value="approved">Published</option>
            <option value="rejected">Rejected</option>
            <option value="all">All reviews</option>
          </select>

          <form
            onSubmit={submitSearch}
            className="flex min-w-0 flex-1 gap-2"
            role="search"
          >
            <div className="relative min-w-0 flex-1">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--st-muted-ink)]"
                aria-hidden="true"
              />
              <label htmlFor="review-search" className="sr-only">
                Search reviews
              </label>
              <input
                id="review-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                maxLength={80}
                placeholder="Search guest feedback…"
                className="w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] py-2.5 pl-9 pr-10 text-sm text-[var(--st-forest-ink)] outline-none placeholder:text-[var(--st-muted-ink)] focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40"
              />
              {query && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-[var(--st-muted-ink)] hover:bg-[var(--st-paper-muted)] hover:text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                >
                  <XIcon size={14} aria-hidden="true" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--st-action-primary-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
            >
              <Search size={16} aria-hidden="true" />
              Search
            </button>
          </form>
        </div>

        {/* Feedback */}
        {notice && (
          <p
            role="status"
            aria-live="polite"
            className="rounded-xl border border-[var(--st-volt-citron)]/50 bg-[var(--st-volt-citron)]/25 px-4 py-3 text-sm text-[#17211B]"
          >
            {notice}
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm text-[var(--st-forest-ink)]"
          >
            {error}
          </p>
        )}

        {/* List */}
        <section
          className="overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)]"
          aria-labelledby="reviews-heading"
        >
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--st-line)] bg-[var(--st-paper-muted)]/50 px-5 py-3">
            <div className="flex items-center gap-2">
              <MessageSquareText
                size={16}
                className="text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              <h2
                id="reviews-heading"
                className="font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]"
              >
                Guest reviews
              </h2>
            </div>
            <span
              className="text-xs text-[var(--st-muted-ink)]"
              aria-live="polite"
            >
              {pagination.total.toLocaleString()}{" "}
              {pagination.total === 1 ? "record" : "records"}
            </span>
          </header>

          {reviews.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center"
              role="status"
            >
              <MessageSquareText
                size={36}
                className="text-[var(--st-muted-ink)]"
                aria-hidden="true"
              />
              <p className="font-serif text-lg text-[var(--st-forest-ink)]">
                {hasQuery
                  ? "No reviews match this search"
                  : "No reviews in this queue"}
              </p>
              {hasQuery && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="mt-2 rounded-full border border-[var(--st-line)] px-4 py-1.5 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <ul className="divide-y divide-[var(--st-line)]" role="list">
              {reviews.map((review) => {
                const tone = moderationTone[review.moderationStatus];
                const isBusy = busy === review._id;
                const createdLabel = new Intl.DateTimeFormat(undefined, {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(review.createdAt));

                return (
                  <li key={review._id} className="px-5 py-5">
                    <article>
                      {/* Meta row */}
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-[var(--st-forest-ink)]">
                              {review.guest?.name || "Guest"}
                            </h3>
                            <span className="text-xs text-[var(--st-muted-ink)]">
                              {review.guest?.email || "No email"}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--st-volt-citron)]/30 px-2.5 py-1 text-xs font-semibold text-[#17211B]">
                              <Star
                                size={12}
                                fill="currentColor"
                                aria-hidden="true"
                              />
                              {review.rating}/5
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[var(--st-muted-ink)]">
                            {review.roomName} ·{" "}
                            <time dateTime={review.createdAt}>
                              {createdLabel}
                            </time>
                          </p>
                        </div>

                        <span
                          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold leading-none"
                          style={{ backgroundColor: tone.bg, color: tone.fg }}
                          aria-label={`Moderation status: ${tone.label}`}
                        >
                          {tone.icon}
                          {tone.label}
                        </span>
                      </div>

                      {/* Comment */}
                      <p className="mt-3 whitespace-pre-wrap break-words rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 p-4 text-sm leading-relaxed text-[var(--st-forest-ink)]">
                        {review.comment}
                      </p>

                      {/* Actions */}
                      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                        {isBusy && (
                          <RefreshCw
                            size={16}
                            className="animate-spin text-[var(--st-muted-ink)]"
                            aria-hidden="true"
                          />
                        )}
                        {review.moderationStatus !== "approved" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              void moderate(review._id, "approved")
                            }
                            className="inline-flex items-center gap-2 rounded-xl bg-[var(--st-action-primary-bg)] px-4 py-2 text-xs font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)] disabled:opacity-50"
                          >
                            <Check size={15} aria-hidden="true" />
                            Approve &amp; publish
                          </button>
                        )}
                        {review.moderationStatus !== "rejected" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              void moderate(review._id, "rejected")
                            }
                            className="inline-flex items-center gap-2 rounded-xl border border-[var(--st-clay-coral)] bg-[var(--st-soft-surface)] px-4 py-2 text-xs font-semibold text-[var(--st-coral-ink)] transition hover:bg-[var(--st-clay-coral)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-coral-ink)] disabled:opacity-50"
                          >
                            <X size={15} aria-hidden="true" />
                            Reject
                          </button>
                        )}
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Pagination */}
          {reviews.length > 0 && (
            <footer className="flex flex-col gap-3 border-t border-[var(--st-line)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[var(--st-muted-ink)]">
                Page{" "}
                <span className="font-semibold text-[var(--st-forest-ink)]">
                  {pagination.page}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-[var(--st-forest-ink)]">
                  {totalPages}
                </span>
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!pagination.hasPrevious || loading}
                  onClick={() => {
                    setLoading(true);
                    setPagination((current) => ({
                      ...current,
                      page: Math.max(1, current.page - 1),
                    }));
                  }}
                  className="rounded-lg border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-2 text-sm font-medium text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={!pagination.hasNext || loading}
                  onClick={() => {
                    setLoading(true);
                    setPagination((current) => ({
                      ...current,
                      page: current.page + 1,
                    }));
                  }}
                  className="rounded-lg border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-2 text-sm font-medium text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </footer>
          )}
        </section>
      </div>
    </DashboardEntryAnimation>
    </>
  );
}
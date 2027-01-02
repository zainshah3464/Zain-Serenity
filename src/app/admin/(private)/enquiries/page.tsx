"use client";

import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import AdminAtAGlance from "@/components/admin/AdminAtAGlance";
import { useCallback, useEffect, useState } from "react";
import {
  Inbox,
  Search,
  X,
  Clock,
  MessageSquare,
  RefreshCw,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Enquiry = {
  _id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  status: "new" | "contacted" | "qualified" | "closed";
  internalNotes?: string;
  createdAt: string;
};

const statusLabels: Record<Enquiry["status"], string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  closed: "Closed",
};

const statusStyles: Record<Enquiry["status"], { bg: string; fg: string }> = {
  new: {
    bg: "color-mix(in srgb, var(--st-volt-citron) 45%, transparent)",
    fg: "var(--st-forest-ink)",
  },
  contacted: {
    bg: "var(--st-paper-muted)",
    fg: "var(--st-forest-ink)",
  },
  qualified: {
    bg: "color-mix(in srgb, var(--st-moss-mineral) 30%, transparent)",
    fg: "var(--st-forest-ink)",
  },
  closed: {
    bg: "color-mix(in srgb, var(--st-clay-coral) 20%, transparent)",
    fg: "var(--st-clay-coral)",
  },
};

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function EnquiriesPage() {
  const [items, setItems] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const r = await fetch("/api/admin/enquiries?limit=100", {
        cache: "no-store",
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Unable to load enquiries.");
      setItems(d.items || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load enquiries.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const task = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(task);
  }, [refresh]);

  async function update(
    item: Enquiry,
    patch: Partial<Pick<Enquiry, "status" | "internalNotes">>
  ) {
    setSaving(item._id);
    setError("");
    try {
      const r = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item._id, ...patch }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Update failed.");
      setItems((current) =>
        current.map((row) => (row._id === item._id ? d : row))
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed.");
    } finally {
      setSaving(null);
    }
  }

  const filtered = items.filter(
    (item) =>
      (statusFilter === "all" || item.status === statusFilter) &&
      (
        item.name +
        " " +
        item.email +
        " " +
        (item.subject || "") +
        " " +
        item.message
      )
        .toLowerCase()
        .includes(query.trim().toLowerCase())
  );

  const clearFilters = () => {
    setQuery("");
    setStatusFilter("all");
  };

  if (loading && items.length === 0) return <AdminPageSkeleton />;

  const isFiltering = statusFilter !== "all" || query.trim() !== "";

  return (
    <>
      <style jsx global>{`/* ==========================================================================
   STILL / SOLA — Enquiries page
   ========================================================================== */

.page[data-sola-screen="admin-enquiries"].page[data-sola-screen="admin-enquiries"] {
  min-width: 0;
  width: 100%;
  font-variant-numeric: tabular-nums;
  color: var(--st-forest-ink, #17211b);
}

.page[data-sola-screen="admin-enquiries"].page[data-sola-screen="admin-enquiries"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

.page[data-sola-screen="admin-enquiries"].page[data-sola-screen="admin-enquiries"] button,
.page[data-sola-screen="admin-enquiries"].page[data-sola-screen="admin-enquiries"] input,
.page[data-sola-screen="admin-enquiries"].page[data-sola-screen="admin-enquiries"] select,
.page[data-sola-screen="admin-enquiries"].page[data-sola-screen="admin-enquiries"] textarea {
  min-height: 42px;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page[data-sola-screen="admin-enquiries"].page[data-sola-screen="admin-enquiries"] {
  color: #f0f0e7;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-enquiries"].page[data-sola-screen="admin-enquiries"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* admin-enquiries: migrated page-specific rules from legacy global layers. */
.admin-theme .admin-route[data-sola-screen=admin-enquiries] article{min-width:0}
`}</style>
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-route sola-page-enquiries mx-auto w-full max-w-[1320px] space-y-4 px-2 py-3 sm:space-y-5 sm:px-5 sm:py-5 lg:px-8`}
        data-sola-screen="admin-enquiries"
      >
        {/* Header */}
        

        <header className="admin-header border-b border-[var(--st-line)] pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
            Guest relationships
          </p>
          <h1 className="mt-2 flex items-center gap-3 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
            <Inbox
              className="h-7 w-7 text-[var(--st-coral-ink)]"
              aria-hidden="true"
            />
            Enquiry inbox
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm leading-6 text-[var(--st-muted-ink)]">
            Review contact requests, track follow-ups and keep internal notes.
          </p>
        </header>

        <AdminAtAGlance
          title="Enquiry pipeline"
          description="A snapshot of the current inbox, with open follow-ups called out first."
          metrics={[
            { label: "Visible enquiries", value: filtered.length, detail: "Current inbox and filter scope" },
            { label: "New", value: filtered.filter((item) => item.status === "new").length, detail: "Not yet triaged", tone: "attention" },
            { label: "Qualified", value: filtered.filter((item) => item.status === "qualified").length, detail: "Potentially ready to convert", tone: "positive" },
            { label: "Closed", value: filtered.filter((item) => item.status === "closed").length, detail: "Follow-up completed" },
          ]}
          breakdownTitle="Enquiry stage"
          breakdown={Object.entries(statusLabels).map(([value, label]) => ({
            label,
            value: filtered.filter((item) => item.status === value).length,
          }))}
        />

        {/* Toolbar */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--st-muted-ink)]"
              aria-hidden="true"
            />
            <label htmlFor="enquiry-search" className="sr-only">
              Search enquiries
            </label>
            <input
              id="enquiry-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sender, subject or message"
              className="w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] py-2.5 pl-9 pr-10 text-sm text-[var(--st-forest-ink)] outline-none transition placeholder:text-[var(--st-muted-ink)] focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-[var(--st-muted-ink)] transition hover:bg-[var(--st-paper-muted)] hover:text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          <label htmlFor="enquiry-status" className="sr-only">
            Filter enquiry status
          </label>
          <select
            id="enquiry-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2.5 text-sm text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
          >
            <option value="all">All statuses</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading}
            aria-label="Refresh enquiries"
            className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Error */}
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm text-[var(--st-forest-ink)]"
          >
            {error}
          </p>
        )}

        {/* List */}
        {filtered.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--st-line)] bg-[var(--st-soft-surface)] px-6 py-16 text-center"
            role="status"
          >
            <Inbox
              size={36}
              className="text-[var(--st-muted-ink)]"
              aria-hidden="true"
            />
            <p className="font-serif text-lg text-[var(--st-forest-ink)]">
              {items.length
                ? "No enquiries match these filters"
                : "No enquiries yet"}
            </p>
            <p className="max-w-sm text-sm text-[var(--st-muted-ink)]">
              {items.length
                ? "Try adjusting the search or status filter."
                : "Website contact submissions will appear here."}
            </p>
            {items.length > 0 && isFiltering && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-2 rounded-full border border-[var(--st-line)] px-4 py-1.5 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <ul className="space-y-4" role="list">
            {filtered.map((item) => {
              const isBusy = saving === item._id;
              const tone = statusStyles[item.status];

              return (
                <li key={item._id}>
                  <article className="sola-panel rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm">
                    <header className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 text-xs text-[var(--st-muted-ink)]">
                          <Clock size={12} aria-hidden="true" />
                          <time dateTime={item.createdAt}>
                            {new Date(item.createdAt).toLocaleString()}
                          </time>
                        </p>
                        <h2 className="mt-1 font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]">
                          {item.subject || "Website enquiry"}
                        </h2>
                        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--st-muted-ink)]">
                          <span className="font-medium text-[var(--st-forest-ink)]">
                            {item.name}
                          </span>
                          <span aria-hidden="true">·</span>
                          <a
                            href={`mailto:${item.email}`}
                            className="break-all text-[var(--st-coral-ink)] underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                          >
                            {item.email}
                          </a>
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <span
                          className="rounded-full px-2.5 py-1 text-xs font-semibold"
                          style={{
                            backgroundColor: tone.bg,
                            color: tone.fg,
                          }}
                        >
                          {statusLabels[item.status]}
                        </span>
                        <label className="sr-only" htmlFor={`status-${item._id}`}>
                          Update status for enquiry from {item.name}
                        </label>
                        <select
                          id={`status-${item._id}`}
                          value={item.status}
                          disabled={isBusy}
                          onChange={(e) =>
                            void update(item, {
                              status: e.target.value as Enquiry["status"],
                            })
                          }
                          className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2 text-xs text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-50"
                        >
                          {Object.entries(statusLabels).map(
                            ([value, label]) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                    </header>

                    {/* Message body */}
                    <p className="mt-4 whitespace-pre-wrap rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 p-4 text-sm leading-relaxed text-[var(--st-forest-ink)]">
                      {item.message}
                    </p>

                    {/* Internal notes */}
                    <label className="mt-4 block">
                      <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
                        <MessageSquare size={12} aria-hidden="true" />
                        Internal notes
                      </span>
                      <textarea
                        key={item._id + String(item.internalNotes || "")}
                        defaultValue={item.internalNotes || ""}
                        maxLength={5000}
                        rows={2}
                        onBlur={(e) => {
                          if (e.target.value !== (item.internalNotes || "")) {
                            void update(item, {
                              internalNotes: e.target.value,
                            });
                          }
                        }}
                        placeholder="Record follow-up details for the property team…"
                        className="mt-2 w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-3 text-sm font-normal normal-case tracking-normal text-[var(--st-forest-ink)] outline-none focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40"
                      />
                    </label>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </DashboardEntryAnimation>
    </>
  );
}
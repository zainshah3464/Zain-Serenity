"use client";

import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  CalendarCheck,
  CreditCard,
  DoorOpen,
  Image as ImageIcon,
  MessageSquare,
  Search,
  Settings,
  Star,
  Users,
  X,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Log = {
  _id: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
  actor?: { name?: string; email?: string } | null;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNext: boolean;
  hasPrevious: boolean;
};

/* ------------------------------------------------------------------ */
/*  Presentation helpers                                               */
/* ------------------------------------------------------------------ */

const ENTITY_ICON: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  booking: CalendarCheck,
  bookings: CalendarCheck,
  reservation: CalendarCheck,
  reservations: CalendarCheck,
  room: DoorOpen,
  rooms: DoorOpen,
  user: Users,
  users: Users,
  guest: Users,
  guests: Users,
  review: Star,
  reviews: Star,
  setting: Settings,
  settings: Settings,
  payment: CreditCard,
  payments: CreditCard,
  message: MessageSquare,
  messages: MessageSquare,
  gallery: ImageIcon,
};

const ENTITY_LABEL: Record<string, string> = {
  booking: "Booking",
  bookings: "Booking",
  reservation: "Reservation",
  reservations: "Reservation",
  room: "Room",
  rooms: "Room",
  user: "Guest",
  users: "Guest",
  guest: "Guest",
  guests: "Guest",
  review: "Review",
  reviews: "Review",
  setting: "Setting",
  settings: "Setting",
  payment: "Payment",
  payments: "Payment",
  message: "Message",
  messages: "Message",
  gallery: "Gallery",
};

function getEntityIcon(entityType: string) {
  const key = entityType?.toLowerCase?.() ?? "";
  return ENTITY_ICON[key] ?? Activity;
}

function getEntityLabel(entityType: string) {
  const key = entityType?.toLowerCase?.() ?? "";
  return ENTITY_LABEL[key] ?? (entityType || "Activity");
}

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

function formatLoggedAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return dateFormatter.format(date);
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function AuditPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 30,
    total: 0,
    pages: 0,
    hasNext: false,
    hasPrevious: false,
  });
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(
    async (page: number, search: string, signal?: AbortSignal) => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({ page: String(page), limit: "30" });
        if (search) params.set("q", search);

        const response = await fetch(
          "/api/admin/audit-logs?" + params.toString(),
          { cache: "no-store", signal }
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Unable to load audit history.");
        }

        setLogs(data.logs || []);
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
          cause instanceof Error
            ? cause.message
            : "Unable to load audit history."
        );
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    const task = window.setTimeout(
      () => void load(pagination.page, appliedQuery, controller.signal),
      0
    );
    return () => {
      window.clearTimeout(task);
      controller.abort();
    };
  }, [load, pagination.page, appliedQuery]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPagination((current) => ({ ...current, page: 1 }));
    setAppliedQuery(query.trim());
  }

  function clearSearch() {
    setQuery("");
    setAppliedQuery("");
    setPagination((current) => ({ ...current, page: 1 }));
  }

  const totalPages = Math.max(1, pagination.pages);
  const hasQuery = useMemo(() => appliedQuery.length > 0, [appliedQuery]);
  const uniqueActors = useMemo(
    () => new Set(logs.map((item) => item.actor?.email || item.actor?.name).filter(Boolean)).size,
    [logs]
  );
  const entityKinds = useMemo(() => new Set(logs.map((item) => item.entityType || "other")).size, [logs]);
  const actionBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    logs.forEach((item) => counts.set(item.action || "other", (counts.get(item.action || "other") || 0) + 1));
    return Array.from(counts.entries()).map(([action, count]) => ({ action, count })).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [logs]);
  const maxActionCount = Math.max(1, ...actionBreakdown.map((item) => item.count));

  if (loading && logs.length === 0) return <AdminPageSkeleton />;

  return (
    <>
      <style jsx global>{`/* ==========================================================================
   STILL / SOLA — Audit history page
   Minimal module. Layout is handled by Tailwind + tokens in the component.
   ========================================================================== */

.page[data-sola-screen="admin-audit-logs"].page[data-sola-screen="admin-audit-logs"] {
  min-width: 0;
  width: 100%;
  font-variant-numeric: tabular-nums;
  color: var(--st-forest-ink, #17211b);
}

/* Table scroll wrapper used elsewhere in the admin */
.page[data-sola-screen="admin-audit-logs"].page[data-sola-screen="admin-audit-logs"] .table-wrap {
  border-radius: 18px;
  background: var(--st-soft-surface, #fbfaf5);
  border: 1px solid var(--st-line, #d8d6cb);
}

.page[data-sola-screen="admin-audit-logs"].page[data-sola-screen="admin-audit-logs"] code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

/* Header keeps the editorial accent from the rest of the admin */
.page[data-sola-screen="admin-audit-logs"].page[data-sola-screen="admin-audit-logs"] .admin-header {
  border-left: 3px solid var(--st-clay-coral, #e47a5f);
  padding-left: 18px;
}

/* Minimum hit target for buttons and inputs on mobile */
.page[data-sola-screen="admin-audit-logs"].page[data-sola-screen="admin-audit-logs"] button,
.page[data-sola-screen="admin-audit-logs"].page[data-sola-screen="admin-audit-logs"] input,
.page[data-sola-screen="admin-audit-logs"].page[data-sola-screen="admin-audit-logs"] select {
  min-height: 42px;
}

/* Accessibility */
.page[data-sola-screen="admin-audit-logs"].page[data-sola-screen="admin-audit-logs"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page[data-sola-screen="admin-audit-logs"].page[data-sola-screen="admin-audit-logs"] {
  color: #f0f0e7;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-audit-logs"].page[data-sola-screen="admin-audit-logs"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* admin-audit-logs: migrated page-specific rules from legacy global layers. */
.admin-theme .admin-route[data-sola-screen=admin-audit-logs] table{font-variant-numeric:tabular-nums}
.admin-theme [data-admin-route="/admin/audit-logs"] .admin-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.admin-theme [data-admin-route="/admin/audit-logs"] .table-wrap{overflow:hidden}
`}</style>
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-route sola-page-audit mx-auto w-full max-w-[1480px] space-y-4 px-2 py-3 sm:space-y-5 sm:px-5 sm:py-5 lg:px-8`}
        data-sola-screen="admin-audit-logs"
      >
        {/* ------------------------------------------------------------ */}
        {/* Header                                                        */}
        {/* ------------------------------------------------------------ */}
        <header className="admin-header border-b border-[var(--st-line)] pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
            Security &amp; accountability
          </p>
          <h1 className="mt-2 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
            Activity history
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm leading-6 text-[var(--st-muted-ink)]">
            A chronological, searchable record of sensitive administrative
            changes.
          </p>
        </header>

        <section className="grid grid-cols-2 gap-2.5 xl:grid-cols-4" aria-label="Audit summary">
          {[
            { label: "Total events", value: pagination.total, note: "Matching search scope", icon: Activity },
            { label: "Visible records", value: logs.length, note: "On this page", icon: CalendarCheck },
            { label: "Actors represented", value: uniqueActors, note: "Distinct visible identities", icon: Users },
            { label: "Entity categories", value: entityKinds, note: "Across visible records", icon: Settings },
          ].map(({ label, value, note, icon: Icon }) => (
            <article key={label} className="min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-3.5 shadow-[var(--st-shadow-sm)] sm:p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 text-[9px] font-semibold uppercase tracking-[.12em] text-[var(--st-muted-ink)]">{label}</p>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--st-paper-muted)] text-[var(--st-coral-ink)]"><Icon size={15} aria-hidden="true" /></span>
              </div>
              <p className="mt-3 font-serif text-[clamp(22px,3vw,30px)] leading-none tabular-nums text-[var(--st-forest-ink)]">{value.toLocaleString()}</p>
              <p className="mt-2 text-[9px] text-[var(--st-muted-ink)]">{note}</p>
            </article>
          ))}
        </section>

        {/* ------------------------------------------------------------ */}
        {/* Search                                                        */}
        {/* ------------------------------------------------------------ */}
        <form
          onSubmit={submitSearch}
          className="flex flex-col gap-2 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-3 sm:flex-row sm:items-center"
          role="search"
          aria-label="Search activity history"
        >
          <label htmlFor="audit-search" className="sr-only">
            Search activity
          </label>

          <div className="relative flex min-w-0 flex-1 items-center">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 text-[var(--st-muted-ink)]"
              aria-hidden="true"
            />
            <input
              id="audit-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              maxLength={80}
              placeholder="Search action, record, or summary…"
              className="min-w-0 w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] py-2.5 pl-9 pr-10 text-sm text-[var(--st-forest-ink)] outline-none transition placeholder:text-[var(--st-muted-ink)] focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40"
            />
            {query && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute right-2 grid h-7 w-7 place-items-center rounded-full text-[var(--st-muted-ink)] transition hover:bg-[var(--st-paper-muted)] hover:text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="submit"
            className="rounded-xl bg-[var(--st-action-primary-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
          >
            Search activity
          </button>
        </form>

        <section className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 shadow-[var(--st-shadow-sm)] sm:p-5" aria-labelledby="audit-mix-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><p className="font-mono text-[8px] uppercase tracking-[.15em] text-[var(--st-coral-ink)]">Visible page / current filter</p><h2 id="audit-mix-heading" className="mt-1 font-serif text-xl text-[var(--st-forest-ink)]">Action mix</h2></div>
            <span className="text-[9px] text-[var(--st-muted-ink)]">Based on the {logs.length} records currently loaded</span>
          </div>
          {actionBreakdown.length ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {actionBreakdown.map((item) => (
                <div key={item.action} className="min-w-0 rounded-xl border border-[var(--st-line)] bg-[var(--st-warm-paper)] p-3">
                  <div className="flex items-center justify-between gap-2"><span className="min-w-0 truncate text-[10px] font-semibold capitalize text-[var(--st-forest-ink)]">{item.action.replaceAll("_", " ")}</span><span className="font-mono text-[10px] tabular-nums text-[var(--st-muted-ink)]">{item.count}</span></div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--st-paper-muted)]"><span className="block h-full rounded-full bg-[var(--st-clay-coral)]" style={{ width: ((item.count / maxActionCount) * 100) + "%" }} /></div>
                </div>
              ))}
            </div>
          ) : <p className="mt-4 text-xs text-[var(--st-muted-ink)]">Action patterns will appear when records are available.</p>}
        </section>

        {/* ------------------------------------------------------------ */}
        {/* Error                                                         */}
        {/* ------------------------------------------------------------ */}
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm text-[var(--st-forest-ink)]"
          >
            {error}
          </p>
        )}

        {/* ------------------------------------------------------------ */}
        {/* Log list                                                      */}
        {/* ------------------------------------------------------------ */}
        <section
          className="overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)]"
          aria-labelledby="audit-list-heading"
        >
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--st-line)] bg-[var(--st-paper-muted)]/50 px-5 py-3">
            <h2
              id="audit-list-heading"
              className="text-sm font-semibold text-[var(--st-forest-ink)]"
            >
              Recorded activity
            </h2>
            <p
              className="text-xs text-[var(--st-muted-ink)]"
              aria-live="polite"
            >
              {pagination.total.toLocaleString()}{" "}
              {pagination.total === 1 ? "event" : "events"}
            </p>
          </header>

          {logs.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center"
              role="status"
            >
              <Activity
                size={36}
                className="text-[var(--st-muted-ink)]"
                aria-hidden="true"
              />
              <p className="font-serif text-lg text-[var(--st-forest-ink)]">
                {hasQuery
                  ? "No activity matches this search"
                  : "No recorded admin activity yet"}
              </p>
              <p className="max-w-sm text-sm text-[var(--st-muted-ink)]">
                {hasQuery
                  ? "Try a different keyword, or clear the search to see the full history."
                  : "New supported changes will appear here as they happen."}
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
              {logs.map((log) => {
                const Icon = getEntityIcon(log.entityType);
                const entityLabel = getEntityLabel(log.entityType);
                const actor =
                  log.actor?.name || log.actor?.email || "Administrator";

                return (
                  <li
                    key={log._id}
                    className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-[var(--st-paper-muted)]/40 sm:flex-row sm:items-start sm:gap-4"
                  >
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--st-paper-muted)] text-[var(--st-forest-ink)]"
                      aria-hidden="true"
                    >
                      <Icon size={18} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-snug text-[var(--st-forest-ink)]">
                        {log.summary}
                      </p>

                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--st-muted-ink)]">
                        <span className="font-medium text-[var(--st-forest-ink)]">
                          {actor}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="rounded-full bg-[var(--st-paper-muted)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-[var(--st-forest-ink)]">
                          {log.action}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="break-all">
                          {entityLabel}{" "}
                          <code className="font-mono text-[10px] text-[var(--st-muted-ink)]">
                            #{log.entityId}
                          </code>
                        </span>
                      </p>
                    </div>

                    <time
                      dateTime={log.createdAt}
                      className="shrink-0 whitespace-nowrap text-xs text-[var(--st-muted-ink)] sm:pt-1"
                    >
                      {formatLoggedAt(log.createdAt)}
                    </time>
                  </li>
                );
              })}
            </ul>
          )}

          {/* ------------------------------------------------------------ */}
          {/* Pagination                                                    */}
          {/* ------------------------------------------------------------ */}
          {logs.length > 0 && (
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
                  onClick={() =>
                    setPagination((current) => ({
                      ...current,
                      page: Math.max(1, current.page - 1),
                    }))
                  }
                  className="rounded-lg border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-2 text-sm font-medium text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={!pagination.hasNext || loading}
                  onClick={() =>
                    setPagination((current) => ({
                      ...current,
                      page: current.page + 1,
                    }))
                  }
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
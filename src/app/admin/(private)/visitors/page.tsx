"use client";

import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Monitor,
  Smartphone,
  Tablet,
  RefreshCw,
  Users,
  Eye,
  Activity,
  ArrowUpRight,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Session = {
  sessionId: string;
  visitorId: string;
  startedAt: string;
  lastSeenAt: string;
  entryPage: string;
  pages: string[];
  referrer: string;
  device: string;
  browser: string;
  operatingSystem: string;
  pageViews: number;
  engagementMs: number;
};

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function VisitorsPage() {
  const [items, setItems] = useState<Session[]>([]);
  const [range, setRange] = useState("30d");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/visitors?range=" + range, {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("Unable to load visitor sessions.");
      }
      const data = await response.json();
      if (!Array.isArray(data.sessions)) {
        throw new Error("The visitor service returned an invalid response.");
      }
      setItems(data.sessions);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to load visitor sessions."
      );
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    const task = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(task);
  }, [load]);

  const summary = useMemo(
    () => ({
      sessions: items.length,
      visitors: new Set(items.map((item) => item.visitorId)).size,
      pageViews: items.reduce((total, item) => total + item.pageViews, 0),
    }),
    [items]
  );

  /* ---------- Initial loading ---------- */
  if (loading && items.length === 0) return <AdminPageSkeleton />;

  const metrics = [
    { label: "Unique visitors", value: summary.visitors, icon: Users },
    { label: "Sessions", value: summary.sessions, icon: Activity },
    { label: "Page views", value: summary.pageViews, icon: Eye },
  ];

  return (
    <>
      <style jsx global>{`/* ==========================================================================
   STILL / SOLA — Visitors page
   ========================================================================== */

.page[data-sola-screen="admin-visitors"].page[data-sola-screen="admin-visitors"] {
  min-width: 0;
  width: 100%;
  font-variant-numeric: tabular-nums;
  color: var(--st-forest-ink, #17211b);
}

.page[data-sola-screen="admin-visitors"].page[data-sola-screen="admin-visitors"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

.page[data-sola-screen="admin-visitors"].page[data-sola-screen="admin-visitors"] button,
.page[data-sola-screen="admin-visitors"].page[data-sola-screen="admin-visitors"] select {
  min-height: 42px;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page[data-sola-screen="admin-visitors"].page[data-sola-screen="admin-visitors"] {
  color: #f0f0e7;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-visitors"].page[data-sola-screen="admin-visitors"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* admin-visitors: migrated page-specific rules from legacy global layers. */
[data-sola-screen="admin-visitors"] .table-wrap{background:var(--panel,#FBFAF5)!important;border-color:var(--border,#D9DED3)!important;color:var(--text,#17211B)!important}
[data-sola-screen="admin-visitors"] .bg-white{background:var(--panel,#FBFAF5)!important}
[data-sola-screen="admin-visitors"] .bg-slate-50{background:var(--panel-2,#E8E7DC)!important}
[data-sola-screen="admin-visitors"] :where(th,td,p,h1,h2,span,b){color:var(--text,#17211B)}
[data-sola-screen="admin-visitors"] .text-slate-500{color:var(--sub,#58635A)!important}
[data-sola-screen="admin-visitors"] .border-slate-100{border-color:var(--border,#D9DED3)!important}
[data-sola-screen="admin-visitors"] .border-cyan-100{border-color:var(--border,#D9DED3)!important}
.admin-theme .admin-route[data-sola-screen=admin-visitors] table{font-variant-numeric:tabular-nums}
.admin-theme [data-admin-route="/admin/visitors"] .table-wrap{overflow:hidden}
`}</style>
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-route sola-page-visitors mx-auto w-full max-w-[1480px] space-y-8 px-4 py-7 sm:px-7 lg:px-10`}
        data-sola-screen="admin-visitors"
      >
        {error && (
          <section
            role="alert"
            aria-live="assertive"
            className="rounded-xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm text-[var(--st-forest-ink)]"
          >
            <h2 className="font-semibold">Visitor sessions unavailable</h2>
            <p className="mt-1">{error}</p>
            <button
              type="button"
              onClick={() => void load()}
              className="mt-2 font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
            >
              Retry
            </button>
          </section>
        )}

        {/* Header */}
        <header className="admin-header flex flex-wrap items-end justify-between gap-3 border-b border-[var(--st-line)] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-clay-coral)]">
              Session explorer / First-party insights
            </p>
            <h1 className="mt-2 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
              Visitors
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-6 text-[var(--st-muted-ink)]">
              Recent pseudonymous sessions. No raw IP addresses or account
              identities are exposed here.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="visitors-range" className="sr-only">
              Visitor reporting period
            </label>
            <select
              id="visitors-range"
              value={range}
              onChange={(event) => setRange(event.target.value)}
              className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2.5 text-sm text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>

            <button
              type="button"
              onClick={() => void load()}
              disabled={loading}
              aria-label="Refresh visitors"
              className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
                aria-hidden="true"
              />
            </button>
          </div>
        </header>

        {/* Summary cards */}
        <section
          className="grid gap-3 sm:grid-cols-3"
          aria-label="Session summary"
        >
          {metrics.map(({ label, value, icon: Icon }) => (
            <article
              key={label}
              className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--st-muted-ink)]">
                  {label}
                </p>
                <span
                  className="grid h-9 w-9 place-items-center rounded-full bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)]"
                  aria-hidden="true"
                >
                  <Icon size={16} />
                </span>
              </div>
              <p className="mt-3 font-serif text-3xl leading-none tabular-nums tracking-[-0.03em] text-[var(--st-forest-ink)]">
                {value.toLocaleString()}
              </p>
            </article>
          ))}
        </section>

        {/* Sessions table */}
        <section
          className="overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)]"
          aria-labelledby="sessions-heading"
        >
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--st-line)] bg-[var(--st-paper-muted)]/50 px-5 py-4">
            <div>
              <h2
                id="sessions-heading"
                className="font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]"
              >
                Recent sessions
              </h2>
              <p className="mt-1 text-xs text-[var(--st-muted-ink)]">
                Visitor identifiers are random and cannot identify a person.
              </p>
            </div>
            {loading && items.length > 0 && (
              <span className="text-xs text-[var(--st-muted-ink)]">
                Refreshing…
              </span>
            )}
          </header>

          {items.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-[820px] w-full text-left text-sm">
                <caption className="sr-only">
                  Visitor sessions with device, entry page, engagement and last
                  seen time.
                </caption>
                <thead className="bg-[var(--st-paper-muted)] text-[11px] uppercase tracking-wide text-[var(--st-muted-ink)]">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Visitor / Session
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Device
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Entry page
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">
                      Pages viewed
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">
                      Engagement
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Last seen
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => {
                    const DeviceIcon =
                      item.device === "mobile"
                        ? Smartphone
                        : item.device === "tablet"
                          ? Tablet
                          : Monitor;
                    return (
                      <tr
                        key={item.sessionId}
                        className="border-t border-[var(--st-line)] align-top transition-colors hover:bg-[var(--st-paper-muted)]/40"
                      >
                        <td className="px-4 py-3">
                          <span className="block font-mono text-xs text-[var(--st-forest-ink)]">
                            {item.visitorId.slice(0, 8)}…
                          </span>
                          <span className="mt-1 block font-mono text-[10px] text-[var(--st-muted-ink)]">
                            {item.sessionId.slice(0, 8)}…
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-2 text-[var(--st-forest-ink)]">
                            <DeviceIcon size={14} aria-hidden="true" />
                            <span className="capitalize">
                              {item.device}
                            </span>
                          </span>
                          <span className="mt-1 block text-xs text-[var(--st-muted-ink)]">
                            {item.browser} · {item.operatingSystem}
                          </span>
                        </td>
                        <td
                          className="max-w-[200px] truncate px-4 py-3 text-[var(--st-forest-ink)]"
                          title={item.entryPage}
                        >
                          {item.entryPage}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-[var(--st-forest-ink)]">
                          {item.pageViews}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-[var(--st-forest-ink)]">
                          {Math.round(item.engagementMs / 1000)}s
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs text-[var(--st-muted-ink)]">
                          <time dateTime={item.lastSeenAt}>
                            {new Date(item.lastSeenAt).toLocaleString()}
                          </time>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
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
                No visitor sessions recorded yet
              </p>
              <p className="max-w-xl text-sm leading-6 text-[var(--st-muted-ink)]">
                Visitor measurement is optional and starts only after a guest
                accepts analytics cookies. Open the public site, choose
                “Accept analytics”, then browse a few pages. New sessions will
                appear here after the event is saved.
              </p>
              <Link
                href="/cookie-preferences"
                className="mt-2 inline-flex items-center gap-1 rounded-full border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-1.5 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
              >
                Review cookie preferences
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>
      </div>
    </DashboardEntryAnimation>
    </>
  );
}
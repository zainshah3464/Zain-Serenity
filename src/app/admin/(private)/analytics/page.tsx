"use client";

import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Eye,
  Users,
  MousePointerClick,
  RefreshCw,
  TrendingUp,
  Globe,
  Smartphone,
  Layers,
  CalendarCheck,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Data = {
  summary: {
    events: number;
    pageViews: number;
    sessions: number;
    visitors: number;
    bookingStarts: number;
    bookingsCreated: number;
    engagementMs: number;
  };
  daily: { date: string; pageViews: number; sessions: number }[];
  topPages: { path: string; views: number; visitors: number }[];
  referrers: { source: string; sessions: number }[];
  devices: { device: string; sessions: number }[];
  events: { eventName: string; count: number }[];
};

const panelClass =
  "min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 text-[var(--st-forest-ink)] shadow-[var(--st-shadow-sm)] sm:p-5";

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function AnalyticsPage() {
  const [data, setData] = useState<Data | null>(null);
  const [range, setRange] = useState("30d");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/analytics?range=" + range, {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("Unable to load analytics for this period.");
      }
      const payload = await response.json();
      if (
        !payload ||
        typeof payload !== "object" ||
        !payload.summary ||
        !Array.isArray(payload.daily)
      ) {
        throw new Error("The analytics service returned an invalid response.");
      }
      setData(payload);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to load analytics for this period."
      );
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    const task = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(task);
  }, [load]);

  /* First load only — subsequent range changes keep the current data
     visible while the new payload loads (no full-page flash). */
  if (loading && !data) return <AdminPageSkeleton />;

  if (error && !data) {
    return (
      <DashboardEntryAnimation>
        <section
          className="mx-auto max-w-3xl rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 sm:p-8"
          role="alert"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
            Insights / Analytics
          </p>
          <h1 className="mt-3 font-serif text-3xl tracking-[-0.04em] text-[var(--st-forest-ink)]">
            Analytics unavailable
          </h1>
          <p className="mt-3 text-sm leading-6 text-[var(--st-muted-ink)]">
            {error}
          </p>
          <button
            type="button"
            onClick={() => void load()}
            className="mt-5 rounded-full bg-[var(--st-action-primary-bg)] px-5 py-3 text-sm font-semibold text-[var(--st-action-primary-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
          >
            Try again
          </button>
        </section>
      </DashboardEntryAnimation>
    );
  }

  const summary = data?.summary;
  const conversion = summary?.bookingStarts
    ? ((100 * summary.bookingsCreated) / summary.bookingStarts).toFixed(1)
    : "0.0";
  const avgEngagement = Math.round(
    (summary?.engagementMs || 0) /
      Math.max(1, summary?.pageViews || 1) /
      1000
  );

  const cards = [
    { label: "Unique visitors", value: summary?.visitors ?? 0, icon: Users },
    { label: "Sessions", value: summary?.sessions ?? 0, icon: Activity },
    { label: "Page views", value: summary?.pageViews ?? 0, icon: Eye },
    {
      label: "Booking starts",
      value: summary?.bookingStarts ?? 0,
      icon: MousePointerClick,
    },
    {
      label: "Bookings created",
      value: summary?.bookingsCreated ?? 0,
      icon: CalendarCheck,
    },
    { label: "Events captured", value: summary?.events ?? 0, icon: Layers },
    { label: "Booking conversion", value: `${conversion}%`, icon: TrendingUp },
    { label: "Avg. engagement / view", value: `${avgEngagement}s`, icon: Activity },
  ];

  return (
    <DashboardEntryAnimation>
      <div
        className={`page admin-route sola-page-analytics mx-auto w-full max-w-[1480px] space-y-4 px-2 py-3 sm:space-y-5 sm:px-5 sm:py-5 lg:px-8`}
        data-sola-screen="admin-analytics"
      >
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm text-[var(--st-forest-ink)]"
          >
            {error}{" "}
            <button
              type="button"
              onClick={() => void load()}
              className="ml-2 font-semibold underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
            >
              Retry
            </button>
          </p>
        )}

        {/* Header */}
        <header className="admin-header flex flex-wrap items-end justify-between gap-3 border-b border-[var(--st-line)] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
              First-party measurement
            </p>
            <h1 className="mt-2 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
              Analytics
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-6 text-[var(--st-muted-ink)]">
              Consent-based sessions, visitor trends and booking conversion.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="analytics-range" className="sr-only">
              Analytics date range
            </label>
            <select
              id="analytics-range"
              value={range}
              onChange={(event) => setRange(event.target.value)}
              className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2 text-sm text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
            >
              <option value="7d">7 days</option>
              <option value="30d">30 days</option>
              <option value="90d">90 days</option>
              <option value="all">12 months</option>
            </select>

            <button
              type="button"
              onClick={() => void load()}
              disabled={loading}
              aria-label="Refresh analytics"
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
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
          aria-label="Period summary"
        >
          {cards.map(({ label, value, icon: Icon }) => (
            <article key={label} className={panelClass}>
              <div className="flex items-center justify-between text-[var(--st-muted-ink)]">
                <span className="text-xs font-semibold uppercase tracking-[0.16em]">
                  {label}
                </span>
                <span
                  className="grid h-9 w-9 place-items-center rounded-full bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)]"
                  aria-hidden="true"
                >
                  <Icon size={16} />
                </span>
              </div>
              <p className="mt-3 font-serif text-[clamp(22px,3vw,30px)] font-normal tabular-nums tracking-[-0.03em] text-[var(--st-forest-ink)]">
                {value.toLocaleString()}
              </p>
            </article>
          ))}
        </section>

        {/* Traffic chart */}
        <section className={panelClass} aria-labelledby="traffic-heading">
          <h2
            id="traffic-heading"
            className="font-serif text-xl tracking-[-0.02em] text-[var(--st-forest-ink)]"
          >
            Traffic and engagement
          </h2>
          <p className="mt-1 text-xs text-[var(--st-muted-ink)]">
            Average engagement {avgEngagement}s per page view · booking start
            conversion {conversion}%
          </p>

          <div className="mt-4 h-72">
            {data?.daily.length ? (
              <div
                role="img"
                aria-label="Page views and sessions over time"
                className="h-full w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.daily}>
                    <defs>
                      <linearGradient
                        id="pageViewsGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="var(--st-volt-citron, #D9FB62)"
                          stopOpacity={0.28}
                        />
                        <stop
                          offset="95%"
                          stopColor="var(--st-volt-citron, #D9FB62)"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      stroke="var(--st-line, #D8D6CB)"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      tick={{
                        fontSize: 11,
                        fill: "var(--st-muted-ink, #58635A)",
                      }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{
                        fontSize: 11,
                        fill: "var(--st-muted-ink, #58635A)",
                      }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "var(--st-soft-surface, #FBFAF5)",
                        border: "1px solid var(--st-line, #D8D6CB)",
                        borderRadius: 12,
                        color: "var(--st-forest-ink, #17211B)",
                      }}
                      labelStyle={{ color: "var(--st-forest-ink, #17211B)" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="pageViews"
                      stroke="var(--st-forest-ink, #17211B)"
                      fill="url(#pageViewsGradient)"
                    />
                    <Area
                      type="monotone"
                      dataKey="sessions"
                      stroke="var(--st-coral-ink, #8C4132)"
                      fill="transparent"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-sm text-[var(--st-muted-ink)]">
                <TrendingUp
                  size={32}
                  className="text-[var(--st-muted-ink)]"
                  aria-hidden="true"
                />
                <p className="max-w-md">
                  No analytics data yet. First-party measurement records public
                  visits only after a visitor opts in. Enable analytics consent
                  in cookie preferences, then browse the public site to create
                  real events.{" "}
                  <Link
                    href="/cookie-preferences"
                    className="font-semibold text-[var(--st-forest-ink)] underline underline-offset-4"
                  >
                    Open cookie preferences
                  </Link>
                  .
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Top pages + referrers */}
        <div className="grid gap-4 xl:grid-cols-2">
          <section className={panelClass} aria-labelledby="top-pages-heading">
            <div className="mb-3 flex items-center gap-2">
              <Globe
                size={16}
                className="text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              <h2
                id="top-pages-heading"
                className="font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]"
              >
                Top pages
              </h2>
            </div>
            {data?.topPages.length ? (
              <ul className="divide-y divide-[var(--st-line)]" role="list">
                {data.topPages.map((item) => (
                  <li
                    key={item.path}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <span className="truncate font-mono text-xs text-[var(--st-forest-ink)]">
                      {item.path}
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums text-[var(--st-forest-ink)]">
                      {item.views.toLocaleString()} views
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--st-muted-ink)]">
                No pages recorded in this range.
              </p>
            )}
          </section>

          <section className={panelClass} aria-labelledby="sources-heading">
            <div className="mb-3 flex items-center gap-2">
              <Globe
                size={16}
                className="text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              <h2
                id="sources-heading"
                className="font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]"
              >
                Traffic sources
              </h2>
            </div>
            {data?.referrers.length ? (
              <ul className="divide-y divide-[var(--st-line)]" role="list">
                {data.referrers.map((item) => (
                  <li
                    key={item.source}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <span className="truncate text-[var(--st-forest-ink)]">
                      {item.source}
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums text-[var(--st-forest-ink)]">
                      {item.sessions.toLocaleString()} sessions
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--st-muted-ink)]">
                No referral source recorded.
              </p>
            )}
          </section>
        </div>

        {/* Devices + events */}
        <div className="grid gap-4 xl:grid-cols-2">
          <section className={panelClass} aria-labelledby="devices-heading">
            <div className="mb-3 flex items-center gap-2">
              <Smartphone
                size={16}
                className="text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              <h2
                id="devices-heading"
                className="font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]"
              >
                Devices
              </h2>
            </div>
            {data?.devices.length ? (
              <ul className="divide-y divide-[var(--st-line)]" role="list">
                {data.devices.map((item) => (
                  <li
                    key={item.device}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <span className="capitalize text-[var(--st-forest-ink)]">
                      {item.device}
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums text-[var(--st-forest-ink)]">
                      {item.sessions.toLocaleString()} sessions
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--st-muted-ink)]">
                No device data recorded in this range.
              </p>
            )}
          </section>

          <section className={panelClass} aria-labelledby="events-heading">
            <div className="mb-3 flex items-center gap-2">
              <Layers
                size={16}
                className="text-[var(--st-coral-ink)]"
                aria-hidden="true"
              />
              <h2
                id="events-heading"
                className="font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]"
              >
                Event mix
              </h2>
            </div>
            {data?.events.length ? (
              <ul className="divide-y divide-[var(--st-line)]" role="list">
                {data.events.slice(0, 10).map((item) => (
                  <li
                    key={item.eventName}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <span className="capitalize text-[var(--st-forest-ink)]">
                      {item.eventName.replaceAll("_", " ")}
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums text-[var(--st-forest-ink)]">
                      {item.count.toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--st-muted-ink)]">
                No events recorded in this range.
              </p>
            )}
          </section>
        </div>

        {/* Privacy note */}
        <p className="rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 px-4 py-3 text-xs leading-relaxed text-[var(--st-muted-ink)]">
          First-party analytics is enabled only after a visitor opts into
          analytics cookies. IP addresses are not stored in raw form; paths
          exclude query strings and private/admin areas. Visitor IDs are
          pseudonymous, not identities.
        </p>
        <style jsx>{`
          .page {
            min-width: 0;
            width: 100%;
            font-variant-numeric: tabular-nums;
            color: var(--st-forest-ink, #17211b);
          }
          .page :global(.admin-header) {
            border-bottom: 1px solid var(--st-line, #d8d6cb);
            padding-bottom: 18px;
          }
          .page :focus-visible {
            outline: 2px solid var(--st-volt-citron, #d9fb62);
            outline-offset: 2px;
          }
          .page button,
          .page select,
          .page input { min-height: 42px; }
          :global(html[data-theme="dark"]) .page { color: #f0f0e7; }
          :global(.admin-theme) .page[data-sola-screen="admin-analytics"] table {
            font-variant-numeric: tabular-nums;
          }
          :global(.admin-theme [data-admin-route="/admin/analytics"] .recharts-responsive-container) {
            min-width: 0;
            max-width: 100%;
          }
          @media (prefers-reduced-motion: reduce) {
            .page * {
              animation-duration: 0.01ms !important;
              transition-duration: 0.01ms !important;
            }
          }
        `}</style>
      </div>
    </DashboardEntryAnimation>
  );
}
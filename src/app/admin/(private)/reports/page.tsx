"use client";

import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import { useCallback, useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Download,
  FileBarChart,
  RefreshCw,
  Users,
  Activity,
  Eye,
  Inbox,
  CalendarCheck,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";

type Reports = {
  period: string;
  bookingStatuses: { _id: string; count: number }[];
  revenueByCurrency: { _id: string; bookings: number; total: number }[];
  payments: { _id: string; count: number; paid: number; refunded: number }[];
  traffic: { pageViews: number; sessions: number; visitors: number };
  newEnquiries: number;
  dailyActivity?: { date: string; bookings: number; confirmed: number; pageViews: number; sessions: number }[];
};

const STATUS_SWATCHES = [
  "var(--st-clay-coral)",
  "var(--st-volt-citron)",
  "var(--st-moss-mineral)",
  "var(--st-deep-forest-2)",
  "var(--st-muted-ink)",
  "var(--st-coral-ink)",
];

function formatAmount(value: number): string {
  return Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function humanize(value: string): string {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function ReportsPage() {
  const [data, setData] = useState<Reports | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/reports", { cache: "no-store" });
      if (!response.ok) throw new Error("Unable to load property reports.");
      setData(await response.json());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load property reports.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const task = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(task);
  }, [load]);

  if (loading && !data) return <AdminPageSkeleton />;

  if (error && !data) {
    return (
      <DashboardEntryAnimation>
        <section className="mx-auto max-w-3xl rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 sm:p-8" role="alert">
          <p className="font-mono text-[9px] font-semibold uppercase tracking-[.16em] text-[var(--st-coral-ink)]">Insights / Reports</p>
          <h1 className="mt-3 font-serif text-3xl tracking-[-.04em] text-[var(--st-forest-ink)]">Reports unavailable</h1>
          <p className="mt-3 text-xs leading-6 text-[var(--st-muted-ink)]">{error}</p>
          <button type="button" onClick={() => void load()} className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-[var(--st-action-primary-bg)] px-5 py-2.5 text-xs font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]">
            <RefreshCw size={14} aria-hidden="true" /> Try again
          </button>
        </section>
      </DashboardEntryAnimation>
    );
  }

  const statusTotal = data?.bookingStatuses.reduce((total, item) => total + item.count, 0) || 0;
  const bookingTotal = statusTotal;
  const confirmedBookings = data?.revenueByCurrency.reduce((total, item) => total + item.bookings, 0) || 0;
  const paymentEntries = data?.payments.reduce((total, item) => total + item.count, 0) || 0;
  const traffic = data?.traffic || { visitors: 0, sessions: 0, pageViews: 0 };
  const viewRate = traffic.sessions ? traffic.pageViews / traffic.sessions : 0;
  const sessionRate = traffic.visitors ? traffic.sessions / traffic.visitors : 0;
  const periodLabel = data?.period === "last_30_days" ? "Last 30 days" : humanize(data?.period || "reporting period");

  const metrics = [
    { label: "Unique visitors", value: traffic.visitors, note: "Consented, pseudonymous IDs", icon: Users, accent: "text-[var(--st-coral-ink)]" },
    { label: "Sessions", value: traffic.sessions, note: "Distinct visitor sessions", icon: Activity, accent: "text-[var(--st-forest-ink)]" },
    { label: "Page views", value: traffic.pageViews, note: viewRate.toFixed(1) + " views per session", icon: Eye, accent: "text-[var(--st-coral-ink)]" },
    { label: "New enquiries", value: data?.newEnquiries ?? 0, note: "Submitted in this period", icon: Inbox, accent: "text-[var(--st-forest-ink)]" },
    { label: "Confirmed bookings", value: confirmedBookings, note: "Confirmed and completed stays", icon: CalendarCheck, accent: "text-[var(--st-coral-ink)]" },
  ];

  const statusBreakdown = (data?.bookingStatuses || []).map((item, index) => ({
    ...item,
    percent: statusTotal ? Math.round((item.count / statusTotal) * 100) : 0,
    color: STATUS_SWATCHES[index % STATUS_SWATCHES.length],
  }));
  const dailyActivity = data?.dailyActivity || [];
  const hasBookingTrend = dailyActivity.some((item) => item.bookings > 0 || item.confirmed > 0);
  const hasTrafficTrend = dailyActivity.some((item) => item.pageViews > 0 || item.sessions > 0);


  return (
    <DashboardEntryAnimation>
      <style jsx>{`
        .sola-page-reports { color: var(--st-forest-ink); }
        .sola-page-reports :global(h1),
        .sola-page-reports :global(h2),
        .sola-page-reports :global(h3),
        .sola-page-reports :global(p),
        .sola-page-reports :global(span),
        .sola-page-reports :global(a) { text-shadow: none; }
        .sola-page-reports :global(.recharts-cartesian-axis-tick-value) { fill: var(--st-muted-ink); }
      `}</style>
      <div className="page admin-route sola-page-reports mx-auto w-full max-w-[1480px] min-w-0 space-y-4 px-2 py-3 sm:space-y-5 sm:px-5 sm:py-4" data-sola-screen="admin-reports">
        {error && (
          <p role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--st-clay-coral)]/35 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-xs text-[var(--st-forest-ink)]">
            {error}
            <button type="button" onClick={() => void load()} className="font-semibold underline underline-offset-4">Retry</button>
          </p>
        )}

        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--st-line)] pb-4">
          <div className="min-w-0">
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[.17em] text-[var(--st-coral-ink)]">Insights / Management intelligence</p>
            <h1 className="mt-2 font-serif text-[clamp(2.1rem,4vw,3.25rem)] leading-[.98] tracking-[-.05em] text-[var(--st-forest-ink)]">
              Reports <em className="font-normal text-[var(--st-coral-ink)]">& performance.</em>
            </h1>
            <p className="mt-2 max-w-[62ch] text-xs leading-6 text-[var(--st-muted-ink)]">
              A clear operating snapshot across reservations, recorded payments and consented guest activity.
            </p>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <span className="mr-auto rounded-full border border-[var(--st-line)] bg-[var(--st-paper-muted)]/60 px-3 py-2 font-mono text-[9px] uppercase tracking-[.12em] text-[var(--st-muted-ink)] sm:mr-0">{periodLabel}</span>
            <button type="button" onClick={() => void load()} disabled={loading} aria-label="Refresh reports" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] transition hover:border-[var(--st-moss-mineral)] hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-50">
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} aria-hidden="true" />
            </button>
            <a href="/api/admin/reports?format=csv" className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--st-action-primary-bg)] px-4 py-2.5 text-[10px] font-semibold !text-[var(--st-action-primary-fg)] transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]">
              <Download size={14} aria-hidden="true" /> Export CSV
            </a>
          </div>
        </header>

        <section className="grid grid-cols-2 gap-2.5 xl:grid-cols-5" aria-label="Traffic, booking and enquiry metrics">
          {metrics.map(({ label, value, note, icon: Icon, accent }) => (
            <article key={label} className="min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-3.5 shadow-[var(--st-shadow-sm)] sm:p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 text-[9px] font-semibold uppercase tracking-[.12em] text-[var(--st-muted-ink)]">{label}</p>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--st-paper-muted)]">
                  <Icon size={15} className={accent} strokeWidth={1.8} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 break-words font-serif text-[clamp(22px,3vw,30px)] leading-none tracking-[-.03em] text-[var(--st-forest-ink)] tabular-nums">{value.toLocaleString()}</p>
              <p className="mt-2 text-[9px] leading-4 text-[var(--st-muted-ink)]">{note}</p>
            </article>
          ))}
        </section>

        <section className="grid min-w-0 gap-3 xl:grid-cols-2" aria-label="Daily property performance trends">
          <article className="min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 shadow-[var(--st-shadow-sm)] sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[8px] uppercase tracking-[.15em] text-[var(--st-coral-ink)]">Reservation activity</p>
                <h2 className="mt-1 font-serif text-xl tracking-[-.03em] text-[var(--st-forest-ink)]">Daily bookings</h2>
                <p className="mt-1 text-[9px] text-[var(--st-muted-ink)]">Requests created and confirmed / completed stays</p>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--st-paper-muted)] text-[var(--st-coral-ink)]"><CalendarCheck size={17} aria-hidden="true" /></span>
            </div>
            {hasBookingTrend ? (
              <div className="mt-4 h-56 min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyActivity} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
                    <defs><linearGradient id="reportBookingsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--st-clay-coral)" stopOpacity={0.28} /><stop offset="95%" stopColor="var(--st-clay-coral)" stopOpacity={0} /></linearGradient></defs>
                    <CartesianGrid stroke="var(--st-line)" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" tickFormatter={(value) => String(value).slice(5)} tick={{ fontSize: 9, fill: "var(--st-muted-ink)" }} tickLine={false} axisLine={false} minTickGap={18} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 9, fill: "var(--st-muted-ink)" }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ background: "var(--st-soft-surface)", border: "1px solid var(--st-line)", borderRadius: 12, color: "var(--st-forest-ink)", fontSize: 10 }} />
                    <Area type="monotone" dataKey="bookings" name="Bookings created" stroke="var(--st-clay-coral)" strokeWidth={2} fill="url(#reportBookingsFill)" />
                    <Area type="monotone" dataKey="confirmed" name="Confirmed / completed" stroke="var(--st-moss-mineral)" strokeWidth={2} fill="transparent" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : <p className="mt-4 grid h-56 place-items-center rounded-xl border border-dashed border-[var(--st-line)] px-4 text-center text-xs text-[var(--st-muted-ink)]">Daily reservation trends will appear when booking records are created.</p>}
          </article>

          <article className="min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 shadow-[var(--st-shadow-sm)] sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[8px] uppercase tracking-[.15em] text-[var(--st-coral-ink)]">Guest activity</p>
                <h2 className="mt-1 font-serif text-xl tracking-[-.03em] text-[var(--st-forest-ink)]">Daily traffic</h2>
                <p className="mt-1 text-[9px] text-[var(--st-muted-ink)]">Consented page views and distinct sessions</p>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--st-paper-muted)] text-[var(--st-coral-ink)]"><Activity size={17} aria-hidden="true" /></span>
            </div>
            {hasTrafficTrend ? (
              <div className="mt-4 h-56 min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyActivity} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
                    <defs><linearGradient id="reportTrafficFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--st-volt-citron)" stopOpacity={0.34} /><stop offset="95%" stopColor="var(--st-volt-citron)" stopOpacity={0} /></linearGradient></defs>
                    <CartesianGrid stroke="var(--st-line)" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" tickFormatter={(value) => String(value).slice(5)} tick={{ fontSize: 9, fill: "var(--st-muted-ink)" }} tickLine={false} axisLine={false} minTickGap={18} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 9, fill: "var(--st-muted-ink)" }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ background: "var(--st-soft-surface)", border: "1px solid var(--st-line)", borderRadius: 12, color: "var(--st-forest-ink)", fontSize: 10 }} />
                    <Area type="monotone" dataKey="pageViews" name="Page views" stroke="var(--st-forest-ink)" strokeWidth={2} fill="url(#reportTrafficFill)" />
                    <Area type="monotone" dataKey="sessions" name="Sessions" stroke="var(--st-coral-ink)" strokeWidth={2} fill="transparent" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : <p className="mt-4 grid h-56 place-items-center rounded-xl border border-dashed border-[var(--st-line)] px-4 text-center text-xs text-[var(--st-muted-ink)]">Traffic trends will appear after visitors consent to analytics measurement.</p>}
          </article>
        </section>

        <section className="grid min-w-0 gap-3 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)]" aria-label="Reservation and revenue reports">
          <article className="min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 shadow-[var(--st-shadow-sm)] sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[8px] uppercase tracking-[.15em] text-[var(--st-coral-ink)]">Reservation mix</p>
                <h2 className="mt-1 font-serif text-xl tracking-[-.03em] text-[var(--st-forest-ink)]">Booking status</h2>
                <p className="mt-1 text-[9px] text-[var(--st-muted-ink)]">{bookingTotal.toLocaleString()} reservations created in this period</p>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--st-paper-muted)] text-[var(--st-coral-ink)]"><CalendarCheck size={17} aria-hidden="true" /></span>
            </div>
            {statusBreakdown.length ? (
              <>
                <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-[var(--st-paper-muted)]" role="img" aria-label="Stacked booking status distribution">
                  {statusBreakdown.map((item) => (
                    <span key={item._id} title={humanize(item._id) + ": " + item.count} className="h-full transition-[width] duration-500" style={{ width: item.percent + "%", backgroundColor: item.color }} />
                  ))}
                </div>
                <div className="mt-4 space-y-3">
                  {statusBreakdown.map((item) => (
                    <div key={item._id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="h-2 w-2 shrink-0 rounded-sm" style={{ backgroundColor: item.color }} />
                        <span className="truncate text-[10px] font-medium text-[var(--st-forest-ink)]">{humanize(item._id)}</span>
                      </div>
                      <span className="font-mono text-[10px] tabular-nums text-[var(--st-forest-ink)]">{item.count.toLocaleString()} <span className="text-[var(--st-muted-ink)]">· {item.percent}%</span></span>
                      <div className="col-span-2 h-1 overflow-hidden rounded-full bg-[var(--st-paper-muted)]">
                        <span className="block h-full rounded-full" style={{ width: item.percent + "%", backgroundColor: item.color }} />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="mt-5 rounded-xl border border-dashed border-[var(--st-line)] bg-[var(--st-paper-muted)]/25 px-4 py-8 text-center">
                <FileBarChart size={22} className="mx-auto text-[var(--st-muted-ink)]" aria-hidden="true" />
                <p className="mt-2 text-xs text-[var(--st-muted-ink)]">No booking records in this reporting window.</p>
              </div>
            )}
          </article>

          <article className="min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 shadow-[var(--st-shadow-sm)] sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[8px] uppercase tracking-[.15em] text-[var(--st-coral-ink)]">Confirmed stays</p>
                <h2 className="mt-1 font-serif text-xl tracking-[-.03em] text-[var(--st-forest-ink)]">Reservation value</h2>
                <p className="mt-1 text-[9px] text-[var(--st-muted-ink)]">{confirmedBookings.toLocaleString()} confirmed / completed bookings</p>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--st-paper-muted)] text-[var(--st-coral-ink)]"><TrendingUp size={17} aria-hidden="true" /></span>
            </div>
            {data?.revenueByCurrency.length ? (
              <div className="mt-4 space-y-2">
                {data.revenueByCurrency.map((item) => (
                  <div key={item._id} className="rounded-xl border border-[var(--st-line)] bg-[var(--st-warm-paper)] p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex rounded-full border border-[var(--st-line)] bg-[var(--st-paper-muted)] px-2.5 py-1 font-mono text-[9px] font-semibold tracking-[.12em] text-[var(--st-forest-ink)]">{item._id || "Unspecified"}</span>
                      <span className="text-[9px] text-[var(--st-muted-ink)]">{item.bookings} {item.bookings === 1 ? "booking" : "bookings"}</span>
                    </div>
                    <p className="mt-2 break-words font-serif text-[clamp(22px,3vw,30px)] leading-none tracking-[-.03em] text-[var(--st-forest-ink)] tabular-nums">
                      {formatAmount(item.total)} <span className="font-sans text-xs tracking-normal text-[var(--st-muted-ink)]">{item._id}</span>
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-5 rounded-xl border border-dashed border-[var(--st-line)] px-4 py-8 text-center text-xs text-[var(--st-muted-ink)]">Confirmed reservation value will appear when bookings are recorded.</p>
            )}
            <p className="mt-3 text-[9px] leading-5 text-[var(--st-muted-ink)]">Values remain separated by currency; unlike-currency totals are not combined.</p>
          </article>
        </section>

        <section className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 shadow-[var(--st-shadow-sm)] sm:p-5" aria-labelledby="ledger-heading">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--st-line)] pb-3">
            <div>
              <p className="font-mono text-[8px] uppercase tracking-[.15em] text-[var(--st-coral-ink)]">Offline records</p>
              <h2 id="ledger-heading" className="mt-1 font-serif text-xl tracking-[-.03em] text-[var(--st-forest-ink)]">Payment ledger</h2>
              <p className="mt-1 text-[9px] text-[var(--st-muted-ink)]">{paymentEntries.toLocaleString()} ledger entries · manually recorded amounts</p>
            </div>
            <a href="/admin/payments" className="inline-flex min-h-8 items-center gap-1 text-[9px] font-semibold text-[var(--st-forest-ink)] underline decoration-[var(--st-line)] underline-offset-4 hover:text-[var(--st-coral-ink)]">
              Open ledger <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </div>
          {data?.payments.length ? (
            <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {data.payments.map((item) => (
                <article key={item._id} className="min-w-0 rounded-xl border border-[var(--st-line)] bg-[var(--st-warm-paper)] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold text-[var(--st-forest-ink)]">{humanize(item._id)}</span>
                    <span className="rounded-full bg-[var(--st-paper-muted)] px-2 py-1 font-mono text-[8px] text-[var(--st-muted-ink)]">{item.count} entries</span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div><p className="text-[8px] uppercase tracking-[.1em] text-[var(--st-muted-ink)]">Paid recorded</p><p className="mt-1 break-words text-sm font-semibold tabular-nums text-[var(--st-forest-ink)]">{formatAmount(item.paid)}</p></div>
                    <div><p className="text-[8px] uppercase tracking-[.1em] text-[var(--st-muted-ink)]">Refunded recorded</p><p className="mt-1 break-words text-sm font-semibold tabular-nums text-[var(--st-coral-ink)]">{formatAmount(item.refunded)}</p></div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="py-7 text-center text-xs text-[var(--st-muted-ink)]">No payment ledger entries were recorded in this period.</p>
          )}
          <p className="mt-3 rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/35 px-3 py-2.5 text-[9px] leading-5 text-[var(--st-muted-ink)]">
            Ledger values are manually recorded offline amounts. They do not indicate payment-gateway settlement, bank reconciliation or an issued refund.
          </p>
        </section>

        <section className="grid gap-3 sm:grid-cols-2" aria-label="Additional operating signals">
          <article className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 p-4">
            <div className="flex items-center gap-2 text-[var(--st-coral-ink)]"><Activity size={16} aria-hidden="true" /><p className="font-mono text-[8px] font-semibold uppercase tracking-[.14em]">Engagement signal</p></div>
            <p className="mt-3 font-serif text-3xl leading-none text-[var(--st-forest-ink)] tabular-nums">{viewRate.toFixed(1)}</p>
            <p className="mt-1 text-[10px] text-[var(--st-muted-ink)]">Page views per session</p>
          </article>
          <article className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 p-4">
            <div className="flex items-center gap-2 text-[var(--st-coral-ink)]"><Users size={16} aria-hidden="true" /><p className="font-mono text-[8px] font-semibold uppercase tracking-[.14em]">Repeat activity</p></div>
            <p className="mt-3 font-serif text-3xl leading-none text-[var(--st-forest-ink)] tabular-nums">{sessionRate.toFixed(1)}</p>
            <p className="mt-1 text-[10px] text-[var(--st-muted-ink)]">Sessions per unique visitor</p>
          </article>
        </section>
      </div>
    </DashboardEntryAnimation>
  );
}

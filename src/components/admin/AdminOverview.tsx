"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BedDouble,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Clock3,
  DoorOpen,
  Mail,
  MessageCircle,
  RefreshCw,
  Star,
  Wrench,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type TrendPoint = { date: string; count: number };
type StatusPoint = { status: string; count: number };
type AttentionItem = {
  key: string;
  title: string;
  description: string;
  count: number;
  href: string;
};
type UpcomingItem = {
  reference: string;
  roomName: string;
  date: string | null;
  status: string;
};
type PaymentMethod = { method: string; amount: number; count: number };

type OverviewData = {
  generatedAt: string;
  timezone: string;
  currency: string;
  range: string;
  reservations: {
    total: number;
    pending: number;
    confirmed: number;
    arrivalsToday: number;
    departuresToday: number;
    statusDistribution: StatusPoint[];
  };
  rooms: {
    active: number;
    occupied: number;
    available: number;
    occupancyRate: number;
    requiringAttention: number;
    maintenance: number;
    blockedByHousekeeping: number;
  };
  housekeeping: { open: number; overdue: number; completed: number };
  guests: {
    newEnquiries: number;
    unreadConversations: number;
    reviewsAwaitingModeration: number;
  };
  payments: {
    label: string;
    amountDue: number;
    amountPaid: number;
    refundedAmount: number;
    outstandingBalance: number;
    transactionCount: number;
    methods: PaymentMethod[];
  };
  dailyReservations: TrendPoint[];
  upcomingArrivals: UpcomingItem[];
  upcomingDepartures: UpcomingItem[];
  operationalAttention: AttentionItem[];
};

const STATUS_COLORS = [
  "var(--st-clay-coral)",
  "var(--st-volt-citron)",
  "var(--st-moss-mineral)",
  "var(--st-deep-forest-2)",
  "var(--st-muted-ink)",
  "var(--st-forest-ink)",
];

function formatCurrency(value: number, currency: string): string {
  const safeCurrency = /^[A-Z]{3}$/.test(currency) ? currency : "USD";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: safeCurrency,
    }).format(Number.isFinite(value) ? value : 0);
  } catch {
    return safeCurrency + " " + Math.round(value || 0).toLocaleString("en-US");
  }
}

function formatDay(date: string, timezone: string, includeYear = false): string {
  const parsed = new Date(date.length === 10 ? date + "T12:00:00.000Z" : date);
  if (!Number.isFinite(parsed.getTime())) return date;
  try {
    return new Intl.DateTimeFormat("en", {
      timeZone: timezone || "UTC",
      day: "numeric",
      month: "short",
      ...(includeYear ? { year: "numeric" } : {}),
    }).format(parsed);
  } catch {
    return parsed.toLocaleDateString();
  }
}

function formatDateTime(value: string, timezone: string): string {
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime())) return "Recently";
  try {
    return new Intl.DateTimeFormat("en", {
      timeZone: timezone || "UTC",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(parsed);
  } catch {
    return parsed.toLocaleString();
  }
}

function humanize(value: string): string {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function methodLabel(value: string): string {
  const labels: Record<string, string> = {
    cash: "Cash",
    bank_transfer: "Bank transfer",
    card_terminal: "Card terminal",
    other: "Other",
  };
  return labels[value] || humanize(value);
}

function OverviewSkeleton() {
  return (
    <div className="space-y-5" aria-label="Loading property overview" role="status">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4">
            <div className="h-3 w-24 animate-pulse rounded bg-[var(--st-paper-muted)]" />
            <div className="mt-4 h-8 w-20 animate-pulse rounded bg-[var(--st-paper-muted)]" />
            <div className="mt-3 h-2 w-32 max-w-full animate-pulse rounded bg-[var(--st-paper-muted)]" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <div className="h-[330px] animate-pulse rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5">
          <div className="h-4 w-40 rounded bg-[var(--st-paper-muted)]" />
          <div className="mt-6 h-[250px] rounded-xl bg-[var(--st-paper-muted)]" />
        </div>
        <div className="h-[330px] animate-pulse rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5">
          <div className="h-4 w-36 rounded bg-[var(--st-paper-muted)]" />
          <div className="mt-6 h-[250px] rounded-xl bg-[var(--st-paper-muted)]" />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-52 animate-pulse rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)]" />
        ))}
      </div>
      <span className="sr-only">Loading real property data.</span>
    </div>
  );
}

function MetricCard({
  label,
  value,
  note,
  href,
  icon: Icon,
  accent = "coral",
}: {
  label: string;
  value: string | number;
  note: string;
  href: string;
  icon: typeof Activity;
  accent?: "coral" | "citron" | "moss" | "forest";
}) {
  const accentClasses: Record<string, string> = {
    coral: "bg-[color:color-mix(in_srgb,var(--st-clay-coral)_14%,transparent)] text-[var(--st-coral-ink)]",
    citron: "bg-[color:color-mix(in_srgb,var(--st-volt-citron)_28%,transparent)] text-[var(--st-forest-ink)]",
    moss: "bg-[color:color-mix(in_srgb,var(--st-moss-mineral)_24%,transparent)] text-[var(--st-forest-ink)]",
    forest: "bg-[var(--st-paper-muted)] text-[var(--st-forest-ink)]",
  };
  return (
    <Link
      href={href}
      className="group flex min-w-0 flex-col rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 shadow-[var(--st-shadow-sm)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--st-moss-mineral)] hover:shadow-[var(--st-shadow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-coral-ink)] sm:p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 text-[9px] font-semibold uppercase tracking-[0.15em] text-[var(--st-muted-ink)]">{label}</p>
        <span className={"grid h-9 w-9 shrink-0 place-items-center rounded-xl " + accentClasses[accent]}>
          <Icon size={17} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 text-[clamp(25px,3vw,34px)] font-semibold leading-none tracking-tight text-[var(--st-forest-ink)] tabular-nums">{value}</p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <p className="min-w-0 text-[10px] leading-relaxed text-[var(--st-muted-ink)]">{note}</p>
        <ArrowUpRight size={14} className="shrink-0 text-[var(--st-muted-ink)] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--st-coral-ink)]" aria-hidden="true" />
      </div>
    </Link>
  );
}

function PanelHeading({ eyebrow, title, href, linkLabel }: { eyebrow: string; title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-[var(--st-coral-ink)]">{eyebrow}</p>
        <h2 className="mt-2 text-[25px] font-normal leading-tight tracking-tight text-[var(--st-forest-ink)]" style={{ fontFamily: "var(--st-serif)" }}>{title}</h2>
      </div>
      {href && linkLabel && (
        <Link href={href} className="inline-flex min-h-9 shrink-0 items-center gap-1 text-[8px] font-semibold uppercase tracking-[0.1em] text-[var(--st-muted-ink)] underline decoration-[var(--st-line)] underline-offset-4 transition hover:text-[var(--st-coral-ink)]">
          {linkLabel}<ArrowUpRight size={12} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="grid h-[240px] place-items-center rounded-xl border border-dashed border-[var(--st-line)] bg-[var(--st-paper-muted)]/35 px-5 text-center text-xs text-[var(--st-muted-ink)]">
      {message}
    </div>
  );
}

export default function AdminOverview() {
  const [range, setRange] = useState("30d");
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const hasDataRef = useRef(false);

  const fetchOverview = useCallback(async (signal?: AbortSignal) => {
    if (hasDataRef.current) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/overview?range=" + encodeURIComponent(range), {
        cache: "no-store",
        signal,
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error || "Unable to load the property overview.");
      setData(payload as OverviewData);
      hasDataRef.current = true;
    } catch (cause) {
      if (cause instanceof Error && cause.name === "AbortError") return;
      setError(cause instanceof Error ? cause.message : "Unable to load the property overview.");
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [range]);

  useEffect(() => {
    const controller = new AbortController();
    queueMicrotask(() => {
      if (!controller.signal.aborted) void fetchOverview(controller.signal);
    });
    return () => controller.abort();
  }, [fetchOverview]);

  const currency = data?.currency || "USD";
  const trendHasData = Boolean(data?.dailyReservations.some((point) => point.count > 0));
  const statusesHaveData = Boolean(data?.reservations.statusDistribution.some((point) => point.count > 0));
  const paymentMethodsHaveData = Boolean(data?.payments.methods.length);

  return (
    <div className="admin-overview mx-auto w-full max-w-[1680px] min-w-0 space-y-4 sm:space-y-5">
      <header className="flex flex-col justify-between gap-3 border-b border-[var(--st-line)] pb-4 sm:flex-row sm:items-end sm:gap-4 sm:pb-5">
        <div className="min-w-0">
          <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">Property operations / Overview</p>
          <h1 className="mt-3 text-[clamp(38px,5vw,60px)] font-normal leading-[0.95] tracking-[-0.055em] text-[var(--st-forest-ink)]" style={{ fontFamily: "var(--st-serif)" }}>The property, <em className="text-[var(--st-coral-ink)]">at a glance.</em></h1>
          <p className="mt-3 max-w-[62ch] text-xs leading-relaxed text-[var(--st-muted-ink)]">A consolidated operational brief from current reservations, room inventory, guest activity and the property ledger.</p>
          {data && <p className="mt-2 text-[8px] uppercase tracking-[0.12em] text-[var(--st-muted-ink)]">Updated {formatDateTime(data.generatedAt, data.timezone)} · {data.timezone}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <label className="grid gap-1 text-[8px] font-semibold uppercase tracking-[0.12em] text-[var(--st-muted-ink)]">
            Trend range
            <select
              value={range}
              onChange={(event) => setRange(event.target.value)}
              className="h-10 min-w-[130px] rounded-xl border border-[var(--st-input-border)] bg-[var(--st-input-bg)] px-3 text-[11px] font-medium normal-case tracking-normal text-[var(--st-input-fg)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-coral-ink)]"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </label>
          <button
            type="button"
            onClick={() => void fetchOverview()}
            disabled={refreshing || loading}
            aria-label="Refresh property overview"
            className="mt-4 grid h-10 w-10 place-items-center rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] transition hover:border-[var(--st-moss-mineral)] hover:bg-[var(--st-paper-muted)] disabled:opacity-50"
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} aria-hidden="true" />
          </button>
        </div>
      </header>

      {loading && !data ? (
        <OverviewSkeleton />
      ) : error && !data ? (
        <section className="grid justify-items-start gap-3 rounded-2xl border border-[var(--st-clay-coral)]/35 bg-[var(--st-clay-coral)]/5 p-6" role="alert">
          <CircleAlert size={22} className="text-[var(--st-coral-ink)]" aria-hidden="true" />
          <h2 className="text-xl font-normal text-[var(--st-forest-ink)]" style={{ fontFamily: "var(--st-serif)" }}>Overview unavailable</h2>
          <p className="max-w-[58ch] text-xs leading-relaxed text-[var(--st-muted-ink)]">{error}</p>
          <button type="button" onClick={() => void fetchOverview()} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[var(--st-action-primary-border)] bg-[var(--st-action-primary-bg)] px-4 text-[8px] font-semibold uppercase tracking-[0.1em] text-[var(--st-action-primary-fg)]">
            <RefreshCw size={13} aria-hidden="true" /> Retry overview
          </button>
        </section>
      ) : data ? (
        <>
          {error && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--st-clay-coral)]/35 bg-[var(--st-clay-coral)]/5 px-4 py-3 text-[11px] text-[var(--st-muted-ink)]" role="status">
              <span>{error} Showing the last successfully loaded view.</span>
              <button type="button" onClick={() => void fetchOverview()} className="font-semibold text-[var(--st-coral-ink)] underline underline-offset-4">Retry</button>
            </div>
          )}

          <section aria-label="Property operational metrics" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <MetricCard label="Total reservations" value={data.reservations.total} note="All reservation records" href="/admin/bookings" icon={CalendarCheck} accent="coral" />
            <MetricCard label="New requests" value={data.reservations.pending} note="Awaiting a booking decision" href="/admin/bookings" icon={Clock3} accent="citron" />
            <MetricCard label="Confirmed" value={data.reservations.confirmed} note="Confirmed reservations" href="/admin/bookings" icon={CheckCircle2} accent="moss" />
            <MetricCard label="Arrivals today" value={data.reservations.arrivalsToday} note="Confirmed guests due today" href="/admin/bookings" icon={CalendarDays} accent="forest" />
            <MetricCard label="Departures today" value={data.reservations.departuresToday} note="Expected check-outs today" href="/admin/bookings" icon={CalendarDays} accent="coral" />
            <MetricCard label="Current occupancy" value={data.rooms.occupancyRate + "%"} note={data.rooms.occupied + " rooms reserved in today's stay window"} href="/admin/rooms" icon={BedDouble} accent="citron" />
            <MetricCard label="Available rooms" value={data.rooms.available} note={data.rooms.active + " active rooms in inventory"} href="/admin/rooms" icon={DoorOpen} accent="moss" />
            <MetricCard label="Rooms needing attention" value={data.rooms.requiringAttention} note={data.rooms.maintenance + " maintenance · " + data.housekeeping.open + " open housekeeping tasks"} href="/admin/housekeeping" icon={Wrench} accent="forest" />
          </section>

          <section className="grid min-w-0 gap-4 xl:grid-cols-[1.45fr_1fr]" aria-label="Reservation analytics">
            <article className="min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 shadow-[var(--st-shadow-sm)] sm:p-5">
              <PanelHeading eyebrow="Reservation trend" title="Requests over time" />
              {trendHasData ? (
                <div className="h-[260px] min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.dailyReservations} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                      <defs>
                        <linearGradient id="overviewReservationsFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--st-clay-coral)" stopOpacity={0.28} />
                          <stop offset="100%" stopColor="var(--st-clay-coral)" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="var(--st-line)" strokeDasharray="3 5" vertical={false} />
                      <XAxis dataKey="date" tickFormatter={(value) => formatDay(String(value), data.timezone)} tick={{ fill: "var(--st-muted-ink)", fontSize: 9 }} axisLine={{ stroke: "var(--st-line)" }} tickLine={false} minTickGap={24} />
                      <YAxis allowDecimals={false} width={32} tick={{ fill: "var(--st-muted-ink)", fontSize: 9 }} axisLine={false} tickLine={false} />
                      <Tooltip labelFormatter={(value) => formatDay(String(value), data.timezone, true)} contentStyle={{ background: "var(--st-soft-surface)", border: "1px solid var(--st-line)", borderRadius: 12, color: "var(--st-forest-ink)", fontSize: 11 }} />
                      <Area type="monotone" dataKey="count" name="Reservations created" stroke="var(--st-clay-coral)" strokeWidth={2.2} fill="url(#overviewReservationsFill)" activeDot={{ r: 4, fill: "var(--st-volt-citron)", stroke: "var(--st-forest-ink)" }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : <EmptyChart message="No reservation requests were created in this date range." />}
            </article>

            <article className="min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 shadow-[var(--st-shadow-sm)] sm:p-5">
              <PanelHeading eyebrow="Reservation mix" title="Status distribution" href="/admin/bookings" linkLabel="Manage" />
              {statusesHaveData ? (
                <div className="grid min-h-[260px] grid-cols-[minmax(0,1fr)_minmax(94px,.8fr)] items-center gap-2">
                  <div className="h-[230px] min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={data.reservations.statusDistribution} dataKey="count" nameKey="status" innerRadius="58%" outerRadius="82%" paddingAngle={2} stroke="none">
                          {data.reservations.statusDistribution.map((entry, index) => <Cell key={entry.status} fill={STATUS_COLORS[index % STATUS_COLORS.length]} />)}
                        </Pie>
                        <Tooltip formatter={(value) => [Number(value), "Reservations"]} contentStyle={{ background: "var(--st-soft-surface)", border: "1px solid var(--st-line)", borderRadius: 12, color: "var(--st-forest-ink)", fontSize: 11 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid gap-2">
                    {data.reservations.statusDistribution.map((item, index) => (
                      <div key={item.status} className="flex min-w-0 items-center gap-2 text-[9px]">
                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: STATUS_COLORS[index % STATUS_COLORS.length] }} />
                        <span className="min-w-0 flex-1 capitalize text-[var(--st-muted-ink)]">{item.status}</span>
                        <strong className="tabular-nums text-[var(--st-forest-ink)]">{item.count}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              ) : <EmptyChart message="Reservation statuses will appear when the property has booking records." />}
            </article>
          </section>

          <section className="grid min-w-0 gap-4 xl:grid-cols-[1fr_1.2fr]" aria-label="Room and finance overview">
            <article className="min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 shadow-[var(--st-shadow-sm)] sm:p-5">
              <PanelHeading eyebrow="Property readiness" title="Rooms & operations" href="/admin/housekeeping" linkLabel="Open tasks" />
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Active inventory", value: data.rooms.active },
                  { label: "Reserved today", value: data.rooms.occupied },
                  { label: "Available now", value: data.rooms.available },
                  { label: "Housekeeping open", value: data.housekeeping.open },
                  { label: "Overdue tasks", value: data.housekeeping.overdue },
                  { label: "Completed / inspected", value: data.housekeeping.completed },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/55 p-3">
                    <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-[var(--st-muted-ink)]">{item.label}</p>
                    <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--st-forest-ink)]">{item.value}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[9px] text-[var(--st-muted-ink)]">Occupancy for today’s stay window</p>
                  <p className="mt-1 text-2xl font-semibold text-[var(--st-forest-ink)] tabular-nums">{data.rooms.occupancyRate}%</p>
                </div>
                <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--st-paper-muted)]">
                  <div className="h-full rounded-full bg-[var(--st-clay-coral)] transition-[width] duration-500" style={{ width: Math.min(100, Math.max(0, data.rooms.occupancyRate)) + "%" }} />
                </div>
              </div>
              <p className="mt-4 text-[9px] leading-relaxed text-[var(--st-muted-ink)]">{data.rooms.blockedByHousekeeping} active rooms blocked by housekeeping · {data.rooms.maintenance} rooms marked for maintenance. Completed / inspected counts reflect tasks recorded as inspected.</p>
            </article>

            <article className="min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 shadow-[var(--st-shadow-sm)] sm:p-5">
              <PanelHeading eyebrow="Manual payment ledger" title="Recorded financial activity" href="/admin/payments" linkLabel="Open ledger" />
              <p className="mb-4 text-[9px] leading-relaxed text-[var(--st-muted-ink)]">Figures are based only on amounts entered in the property ledger. They are not gateway settlement or bank reconciliation totals.</p>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                <div className="rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/55 p-3">
                  <p className="text-[8px] uppercase tracking-[0.1em] text-[var(--st-muted-ink)]">Recorded payments</p>
                  <p className="mt-2 break-words text-xl font-semibold text-[var(--st-forest-ink)] tabular-nums">{formatCurrency(data.payments.amountPaid, currency)}</p>
                </div>
                <div className="rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/55 p-3">
                  <p className="text-[8px] uppercase tracking-[0.1em] text-[var(--st-muted-ink)]">Outstanding balance</p>
                  <p className="mt-2 break-words text-xl font-semibold text-[var(--st-forest-ink)] tabular-nums">{formatCurrency(data.payments.outstandingBalance, currency)}</p>
                </div>
                <div className="rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)]/55 p-3">
                  <p className="text-[8px] uppercase tracking-[0.1em] text-[var(--st-muted-ink)]">Recorded refunds</p>
                  <p className="mt-2 break-words text-xl font-semibold text-[var(--st-forest-ink)] tabular-nums">{formatCurrency(data.payments.refundedAmount, currency)}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--st-line)] pt-3 text-[9px] text-[var(--st-muted-ink)]">
                <span>{data.payments.transactionCount} transaction entries recorded</span>
                <span>Due in ledger: {formatCurrency(data.payments.amountDue, currency)}</span>
              </div>
              {paymentMethodsHaveData && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {data.payments.methods.map((item) => (
                    <div key={item.method} className="rounded-lg border border-[var(--st-line)] px-3 py-2 text-[8px] text-[var(--st-muted-ink)]">
                      <span>{methodLabel(item.method)} · {item.count}</span>
                      <strong className="ml-2 text-[var(--st-forest-ink)]">{formatCurrency(item.amount, currency)}</strong>
                    </div>
                  ))}
                </div>
              )}
            </article>
          </section>

          <section className="grid min-w-0 gap-4 xl:grid-cols-[1fr_1fr]" aria-label="Guest operations">
            <article className="min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 shadow-[var(--st-shadow-sm)] sm:p-5">
              <PanelHeading eyebrow="Needs attention" title="Operational queue" />
              {data.operationalAttention.length ? (
                <div className="divide-y divide-[var(--st-line)]">
                  {data.operationalAttention.map((item) => (
                    <Link key={item.key} href={item.href} className="group flex min-w-0 items-center gap-3 py-3 first:pt-0 last:pb-0">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--st-paper-muted)] text-[var(--st-coral-ink)]">
                        {item.key.includes("housekeeping") || item.key.includes("maintenance") ? <Wrench size={16} /> : item.key.includes("enquiries") ? <Mail size={16} /> : item.key.includes("conversations") ? <MessageCircle size={16} /> : item.key.includes("reviews") ? <Star size={16} /> : <CalendarCheck size={16} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <strong className="block text-[11px] font-semibold text-[var(--st-forest-ink)] group-hover:text-[var(--st-coral-ink)]">{item.title}</strong>
                        <small className="mt-1 block text-[9px] leading-relaxed text-[var(--st-muted-ink)]">{item.description}</small>
                      </span>
                      <strong className="text-lg font-semibold tabular-nums text-[var(--st-forest-ink)]">{item.count}</strong>
                      <ArrowUpRight size={14} className="shrink-0 text-[var(--st-muted-ink)]" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[var(--st-line)] bg-[var(--st-paper-muted)]/35 p-5 text-center">
                  <CheckCircle2 size={22} className="mx-auto text-[var(--st-moss-mineral)]" aria-hidden="true" />
                  <p className="mt-3 text-sm font-medium text-[var(--st-forest-ink)]">No outstanding operational items</p>
                  <p className="mt-1 text-[10px] text-[var(--st-muted-ink)]">No pending requests, unread conversations or open tasks were found.</p>
                </div>
              )}
            </article>

            <article className="min-w-0 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 shadow-[var(--st-shadow-sm)] sm:p-5">
              <PanelHeading eyebrow="Next seven days" title="Arrivals & departures" href="/admin/bookings" linkLabel="All reservations" />
              <div className="grid gap-5 md:grid-cols-2">
                <div className="min-w-0">
                  <p className="mb-3 flex items-center gap-2 text-[8px] font-semibold uppercase tracking-[0.13em] text-[var(--st-coral-ink)]"><CalendarCheck size={13} /> Upcoming arrivals</p>
                  {data.upcomingArrivals.length ? data.upcomingArrivals.map((item) => (
                    <div key={item.reference} className="border-t border-[var(--st-line)] py-3 first:border-0 first:pt-0">
                      <div className="flex items-start justify-between gap-2">
                        <strong className="text-[10px] text-[var(--st-forest-ink)]">{item.roomName}</strong>
                        <span className="text-[8px] tabular-nums text-[var(--st-muted-ink)]">{item.date ? formatDateTime(item.date, data.timezone) : "Date unavailable"}</span>
                      </div>
                      <p className="mt-1 text-[8px] uppercase tracking-[0.09em] text-[var(--st-muted-ink)]">REF / {item.reference}</p>
                    </div>
                  )) : <p className="rounded-lg bg-[var(--st-paper-muted)]/45 p-3 text-[9px] text-[var(--st-muted-ink)]">No confirmed arrivals in the next seven days.</p>}
                </div>
                <div className="min-w-0">
                  <p className="mb-3 flex items-center gap-2 text-[8px] font-semibold uppercase tracking-[0.13em] text-[var(--st-coral-ink)]"><CalendarDays size={13} /> Upcoming departures</p>
                  {data.upcomingDepartures.length ? data.upcomingDepartures.map((item) => (
                    <div key={item.reference} className="border-t border-[var(--st-line)] py-3 first:border-0 first:pt-0">
                      <div className="flex items-start justify-between gap-2">
                        <strong className="text-[10px] text-[var(--st-forest-ink)]">{item.roomName}</strong>
                        <span className="text-[8px] tabular-nums text-[var(--st-muted-ink)]">{item.date ? formatDateTime(item.date, data.timezone) : "Date unavailable"}</span>
                      </div>
                      <p className="mt-1 text-[8px] uppercase tracking-[0.09em] text-[var(--st-muted-ink)]">REF / {item.reference}</p>
                    </div>
                  )) : <p className="rounded-lg bg-[var(--st-paper-muted)]/45 p-3 text-[9px] text-[var(--st-muted-ink)]">No confirmed departures in the next seven days.</p>}
                </div>
              </div>
            </article>
          </section>
        </>
      ) : null}
    </div>
  );
}

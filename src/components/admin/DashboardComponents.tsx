"use client";

import React, { useId } from "react";
import { motion } from "framer-motion";
import { formatCurrency } from "@/lib/formatCurrency";
import {
  LineChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Star,
  Clock,
  BadgeCheck,
  AlertTriangle,
  CalendarCheck,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  type LucideIcon,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface DashboardBooking {
  _id: string;
  guestName?: string;
  guestEmail?: string;
  roomName?: string;
  roomType?: string;
  user?: { name?: string; email?: string } | null;
  checkIn: string;
  checkOut: string;
  status: string;
  totalPrice?: number;
  currency?: string;
  createdAt?: string;
}

export interface DashboardUser {
  _id?: string;
  name?: string;
  email?: string;
  createdAt: string;
}

export interface DashboardReview {
  _id?: string;
  user?: { name?: string; email?: string } | null;
  rating: number;
  comment?: string;
  createdAt: string;
  roomName?: string;
}

export interface RoomAvailabilityRow {
  roomId: string;
  roomName: string;
  status: string;
  dayStatus: string[];
}

export interface RoomRevenueRow {
  roomName: string;
  roomType?: string;
  thisMonthRevenue: number;
  lastMonthRevenue: number;
}

export interface DashboardModalRow {
  [key: string]: React.ReactNode;
}

export interface DashboardData {
  revenueData: { date: string; total: number }[];
  todayCheckins: number;
  todayCheckouts: number;
  todayRevenue: number;
  currency?: string;
  todayNewUsers: number;
  todayReviews: number;
  totalBookings: number;
  totalRevenue: number;
  statusCounts: { pending: number; confirmed: number; cancelled: number };
  totalRooms: number;
  activeRooms: number;
  inactiveRooms: number;
  maintenanceRooms: number;
  housekeepingRooms: number;
  occupiedCount: number;
  availableRooms: number;
  occupancyRate: number;
  pendingBookings: number;
  recentBookings: DashboardBooking[];
  upcomingArrivals: DashboardBooking[];
  roomRevenue: RoomRevenueRow[];
  roomAvailability: RoomAvailabilityRow[];
  lastWeekReviews: number;
  todayCheckinsList: DashboardBooking[];
  todayCheckoutsList: DashboardBooking[];
  todayNewUsersList: DashboardUser[];
  todayReviewsList: DashboardReview[];
  pendingBookingsList: DashboardBooking[];
  totalBookingsList: DashboardBooking[];
  totalRevenueBreakdown: Record<string, number>;
  totalRevenueBreakdownAll: Record<string, number>;
  totalReviewsCount: number;
  allReviewsList: DashboardReview[];
}

/* ------------------------------------------------------------------ */
/*  RatingStars                                                        */
/* ------------------------------------------------------------------ */

export const RatingStars = ({ rating }: { rating: number }) => (
  <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
    {Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        size={14}
        fill={i < rating ? "var(--st-volt-citron, #D9FB62)" : "none"}
        className={i < rating ? "text-[#17211B] dark:text-[#F1EFE6]" : "text-[var(--st-muted-ink)]"}
        strokeWidth={1.5}
        aria-hidden="true"
      />
    ))}
  </span>
);

/* ------------------------------------------------------------------ */
/*  SummaryCard                                                        */
/* ------------------------------------------------------------------ */

interface SummaryCardProps {
  title: string;
  value: React.ReactNode;
  icon: LucideIcon;
  sub?: string;
  onClick?: () => void;
  compact?: boolean;
  /** Kept for backward compatibility; visual system uses tokens. */
  color?: string;
  /** Kept for backward compatibility; visual system uses tokens. */
  bg?: string;
}

export const SummaryCard = ({
  title,
  value,
  icon: Icon,
  sub,
  onClick,
  compact = false,
}: SummaryCardProps) => {
  const interactive = Boolean(onClick);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      whileHover={interactive ? { y: -2, boxShadow: "0 14px 30px rgba(23, 33, 27, 0.10)" } : undefined}
      onClick={onClick}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? `${title}: ${typeof value === "string" || typeof value === "number" ? value : "view details"}` : undefined}
      onKeyDown={(event) => {
        if (!interactive || (event.key !== "Enter" && event.key !== " ")) return;
        event.preventDefault();
        onClick?.();
      }}
      className={[
        "group relative flex justify-between gap-3 overflow-hidden rounded-[18px] border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-left shadow-sm transition-all duration-200",
        compact ? "min-h-[88px] items-center p-4" : "min-h-[136px] items-start p-5",
        interactive
          ? "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
          : "cursor-default",
      ].join(" ")}
    >
      <div className="min-w-0 flex-1">
        <p className="still-dashboard-metric-label text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--st-muted-ink)]">
          {title}
        </p>
        <p
          className={[
            "still-dashboard-metric-value mt-2 whitespace-nowrap font-serif font-normal leading-none tracking-[-0.04em] text-[var(--st-forest-ink)]",
            compact ? "text-2xl" : "text-2xl sm:text-3xl",
          ].join(" ")}
        >
          {value}
        </p>
        {sub && (
          <p className="mt-2 text-xs font-medium text-[var(--st-muted-ink)]">{sub}</p>
        )}
      </div>

      <div
        className={[
          "grid shrink-0 place-items-center rounded-full bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)]",
          compact ? "h-9 w-9" : "h-11 w-11",
        ].join(" ")}
        aria-hidden="true"
      >
        <Icon className={compact ? "h-4 w-4" : "h-5 w-5"} />
      </div>

      {interactive && (
        <span className="absolute right-3 top-3 rounded-full bg-[var(--st-deep-forest)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--st-volt-citron)] opacity-0 transition-opacity group-hover:opacity-100">
          View
        </span>
      )}
    </motion.article>
  );
};

/* ------------------------------------------------------------------ */
/*  StatusBadge                                                        */
/* ------------------------------------------------------------------ */

const STATUS_MAP: Record<
  string,
  { bg: string; fg: string; icon: React.ReactNode; label: string }
> = {
  pending: {
    bg: "var(--st-paper-muted, #E8E7DC)",
    fg: "var(--st-forest-ink, #17211B)",
    icon: <Clock size={14} aria-hidden="true" />,
    label: "Pending",
  },
  confirmed: {
    bg: "var(--st-volt-citron, #D9FB62)",
    fg: "#17211B",
    icon: <BadgeCheck size={14} aria-hidden="true" />,
    label: "Confirmed",
  },
  cancelled: {
    bg: "var(--st-clay-coral, #E47A5F)",
    fg: "#FFFFFF",
    icon: <AlertTriangle size={14} aria-hidden="true" />,
    label: "Cancelled",
  },
  checkedin: {
    bg: "var(--st-deep-forest, #0E1510)",
    fg: "var(--st-volt-citron, #D9FB62)",
    icon: <CalendarCheck size={14} aria-hidden="true" />,
    label: "Checked in",
  },
  checkedout: {
    bg: "var(--st-paper-muted, #E8E7DC)",
    fg: "var(--st-forest-ink, #17211B)",
    icon: <BadgeCheck size={14} aria-hidden="true" />,
    label: "Checked out",
  },
  completed: {
    bg: "var(--st-paper-muted, #E8E7DC)",
    fg: "var(--st-forest-ink, #17211B)",
    icon: <TrendingUp size={14} aria-hidden="true" />,
    label: "Completed",
  },
  expired: {
    bg: "var(--st-paper-muted, #E8E7DC)",
    fg: "var(--st-muted-ink, #58635A)",
    icon: <Clock size={14} aria-hidden="true" />,
    label: "Expired",
  },
  noshow: {
    bg: "var(--st-clay-coral, #E47A5F)",
    fg: "#FFFFFF",
    icon: <AlertTriangle size={14} aria-hidden="true" />,
    label: "No-show",
  },
};

export const StatusBadge = ({ status }: { status: string }) => {
  const normalized = status.toLowerCase().replace(/[_\s-]/g, "");
  const tone = STATUS_MAP[normalized] ?? {
    bg: "var(--st-paper-muted, #E8E7DC)",
    fg: "var(--st-muted-ink, #58635A)",
    icon: null,
    label: status.replace(/[_-]+/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
  };

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold leading-none"
      style={{ backgroundColor: tone.bg, color: tone.fg }}
      aria-label={`Status: ${tone.label}`}
    >
      {tone.icon}
      {tone.label}
    </span>
  );
};

/* ------------------------------------------------------------------ */
/*  RoomAvailabilityGrid                                               */
/* ------------------------------------------------------------------ */

const DOT_COLORS: Record<string, string> = {
  available: "var(--st-volt-citron, #D9FB62)",
  booked: "var(--st-clay-coral, #E47A5F)",
  housekeeping: "var(--st-moss-mineral, #A8B2A4)",
  unavailable: "var(--st-muted-ink, #58635A)",
};

export const RoomAvailabilityGrid = ({ data }: { data: RoomAvailabilityRow[] }) => {
  if (!data || data.length === 0) {
    return (
      <p className="py-4 text-center text-sm text-[var(--st-muted-ink)]" role="status">
        No rooms data available.
      </p>
    );
  }

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--st-line)]">
      <table className="min-w-full text-xs">
        <caption className="sr-only">
          Room availability for the next 14 days. Each cell shows whether a room is available,
          booked, in housekeeping or unavailable.
        </caption>
        <thead>
          <tr className="bg-[var(--st-paper-muted)] text-[var(--st-forest-ink)]">
            <th
              scope="col"
              className="sticky left-0 z-10 bg-[var(--st-paper-muted)] px-4 py-3 text-left font-semibold"
            >
              Room
            </th>
            {days.map((day, idx) => (
              <th
                key={idx}
                scope="col"
                className="whitespace-nowrap px-1 py-3 text-center font-medium"
                title={day.toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              >
                <span className="block text-[0.7rem] uppercase tracking-wider">
                  {day.toLocaleDateString("en-US", { weekday: "short" })}
                </span>
                <span className="block text-sm font-bold">{day.getDate()}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((room) => (
            <tr
              key={room.roomId}
              className="border-t border-[var(--st-line)] transition-colors hover:bg-[var(--st-paper-muted)]/60"
            >
              <th
                scope="row"
                className="sticky left-0 z-10 max-w-[140px] truncate bg-[var(--st-soft-surface)] px-4 py-2.5 text-left font-semibold text-[var(--st-forest-ink)]"
              >
                <span title={room.roomName}>{room.roomName}</span>
              </th>
              {Array.from({ length: 14 }).map((_, idx) => {
                const status = room.dayStatus?.[idx] || "unavailable";
                const normalized = status === "available" ? "available" : status === "booked" ? "booked" : status === "housekeeping" ? "housekeeping" : "unavailable";
                return (
                  <td key={idx} className="p-1 text-center">
                    <span
                      className="mx-auto block h-5 w-5 rounded-md transition-transform hover:scale-110"
                      style={{ backgroundColor: DOT_COLORS[normalized] }}
                      title={`${room.roomName}: ${normalized}`}
                      aria-label={`${room.roomName} on ${days[idx].toLocaleDateString()}: ${normalized}`}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex flex-wrap gap-4 border-t border-[var(--st-line)] p-3 text-xs font-medium text-[var(--st-muted-ink)]">
        {(["available", "booked", "housekeeping", "unavailable"] as const).map((status) => (
          <span key={status} className="flex items-center gap-1.5">
            <span
              className="inline-block h-3 w-3 rounded-sm"
              style={{ backgroundColor: DOT_COLORS[status] }}
              aria-hidden="true"
            />
            {status === "housekeeping" ? "Maintenance" : status.charAt(0).toUpperCase() + status.slice(1)}
          </span>
        ))}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  RevenueByRoomTypeChart (table)                                     */
/* ------------------------------------------------------------------ */

export const RevenueByRoomTypeChart = ({
  data,
  currency = "USD",
}: {
  data: RoomRevenueRow[];
  currency?: string;
}) => {
  if (!data || data.length === 0) {
    return (
      <p className="py-4 text-center text-sm text-[var(--st-muted-ink)]" role="status">
        No revenue data available.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--st-line)]">
      <table className="min-w-full text-sm">
        <caption className="sr-only">
          Revenue by room type, comparing this month with last month.
        </caption>
        <thead className="bg-[var(--st-paper-muted)] text-[var(--st-forest-ink)]">
          <tr>
            <th scope="col" className="px-4 py-3 text-left font-semibold">Room type</th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">This month</th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">Last month</th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">Change</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, i) => {
            const change = item.thisMonthRevenue - item.lastMonthRevenue;
            const pct =
              item.lastMonthRevenue > 0
                ? `${((change / item.lastMonthRevenue) * 100).toFixed(0)}%`
                : change > 0
                  ? "New"
                  : "0%";
            const positive = change >= 0;

            return (
              <tr
                key={i}
                className="border-t border-[var(--st-line)] transition-colors hover:bg-[var(--st-paper-muted)]/60"
              >
                <td className="px-4 py-3 font-medium text-[var(--st-forest-ink)]">
                  {item.roomName}
                  {item.roomType && (
                    <span className="ml-1 text-xs text-[var(--st-muted-ink)]">
                      ({item.roomType})
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right text-[var(--st-forest-ink)]">
                  {formatCurrency(item.thisMonthRevenue, currency)}
                </td>
                <td className="px-4 py-3 text-right text-[var(--st-muted-ink)]">
                  {formatCurrency(item.lastMonthRevenue, currency)}
                </td>
                <td
                  className="px-4 py-3 text-right font-medium"
                  style={{ color: positive ? "var(--st-forest-ink, #17211B)" : "var(--st-clay-coral, #E47A5F)" }}
                >
                  <span className="inline-flex items-center justify-end gap-1">
                    {positive ? <ArrowUpRight size={16} aria-hidden="true" /> : <ArrowDownRight size={16} aria-hidden="true" />}
                    {pct}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  CustomTooltip                                                      */
/* ------------------------------------------------------------------ */

export const CustomTooltip = ({
  active,
  payload,
  label,
  currency = "USD",
}: {
  active?: boolean;
  payload?: { value?: number | string }[];
  label?: string;
  currency?: string;
}) => {
  if (!active || !payload || payload.length === 0 || !label) return null;

  const parsed = new Date(label);
  const formatted = Number.isNaN(parsed.getTime())
    ? label
    : parsed.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });

  return (
    <div
      className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-3 text-sm shadow-lg"
      role="tooltip"
    >
      <p className="mb-1 font-medium text-[var(--st-muted-ink)]">{formatted}</p>
      <p className="font-bold text-[var(--st-forest-ink)]">
        {formatCurrency(Number(payload[0]?.value ?? 0), currency)}
      </p>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  RevenueChart                                                       */
/* ------------------------------------------------------------------ */

export const RevenueChart = ({
  data,
  onRangeChange,
  currentRange,
  currency = "USD",
}: {
  data: { date: string; total: number }[];
  onRangeChange: (range: string, start?: string, end?: string) => void;
  currentRange: string;
  currency?: string;
}) => {
  const gradientId = useId();
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");

  React.useEffect(() => {
    if (currentRange === "custom") return;
    const task = window.setTimeout(() => {
      setStartDate("");
      setEndDate("");
    }, 0);
    return () => window.clearTimeout(task);
  }, [currentRange]);

  const applyCustomRange = () => {
    if (startDate && endDate) onRangeChange("custom", startDate, endDate);
  };

  const ranges = [
    { label: "7 days", value: "7d" },
    { label: "Month", value: "thisMonth" },
    { label: "Year", value: "thisYear" },
    { label: "Last year", value: "lastYear" },
    { label: "All", value: "all" },
  ];

  return (
    <div className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 sm:p-6">
      {/* Toolbar */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div
          className="flex flex-wrap gap-1 rounded-xl border border-[var(--st-line)] bg-[var(--st-paper-muted)] p-1"
          role="group"
          aria-label="Revenue chart range"
        >
          {ranges.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => onRangeChange(r.value)}
              aria-pressed={currentRange === r.value}
              className={[
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                currentRange === r.value
                  ? "bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)]"
                  : "text-[var(--st-muted-ink)] hover:bg-[var(--st-soft-surface)] hover:text-[var(--st-forest-ink)]",
              ].join(" ")}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          <label className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
            <span>From</span>
            <input
              type="date"
              aria-label="Custom range start date"
              value={startDate}
              max={endDate || undefined}
              onChange={(e) => {
                const nextStart = e.target.value;
                setStartDate(nextStart);
                if (endDate && nextStart > endDate) setEndDate("");
              }}
              className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-1.5 text-xs text-[var(--st-forest-ink)]"
            />
          </label>
          <label className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--st-muted-ink)]">
            <span>To</span>
            <input
              type="date"
              aria-label="Custom range end date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-1.5 text-xs text-[var(--st-forest-ink)]"
            />
          </label>
          <button
            type="button"
            onClick={applyCustomRange}
            disabled={!startDate || !endDate || startDate > endDate}
            className="rounded-xl bg-[var(--st-action-primary-bg)] px-4 py-1.5 text-xs font-bold text-[var(--st-action-primary-fg)] transition disabled:cursor-not-allowed disabled:opacity-40"
          >
            Apply dates
          </button>
        </div>
      </div>

      {/* Chart */}
      {!data || data.length === 0 ? (
        <div
          className="flex h-[280px] items-center justify-center text-sm font-medium text-[var(--st-muted-ink)]"
          role="status"
        >
          No revenue data available.
        </div>
      ) : (
        <div role="img" aria-label="Revenue over time line chart">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--st-volt-citron, #D9FB62)" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="var(--st-moss-mineral, #A8B2A4)" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="var(--st-line, #D8D6CB)" />
              <XAxis
                dataKey="date"
                tickFormatter={(dateStr) => {
                  const d = new Date(dateStr);
                  return Number.isNaN(d.getTime())
                    ? dateStr
                    : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
                }}
                tick={{ fontSize: 12, fill: "var(--st-muted-ink, #58635A)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "var(--st-muted-ink, #58635A)" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => formatCurrency(Number(value), currency)}
              />
              <Tooltip content={<CustomTooltip currency={currency} />} />

              <Area
                type="monotone"
                dataKey="total"
                stroke="none"
                fill={`url(#${gradientId})`}
                fillOpacity={1}
              />
              <Line
                type="monotone"
                dataKey="total"
                stroke="var(--st-volt-citron, #D9FB62)"
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 5, stroke: "var(--st-soft-surface, #FBFAF5)", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
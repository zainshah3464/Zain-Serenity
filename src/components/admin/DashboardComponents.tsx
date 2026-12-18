"use client";

import React, { useState, useEffect } from "react";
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

// ---------- Rating Stars ----------
export const RatingStars = ({ rating }: { rating: number }) => (
  <span className="inline-flex items-center gap-0.5">
    {Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        size={14}
        fill={i < rating ? "#f59e0b" : "none"}
        className={i < rating ? "still-dashboard-star is-active" : "still-dashboard-star"}
        strokeWidth={1.5}
      />
    ))}
  </span>
);

// ---------- SummaryCard (STILL / SOLA) ----------
export const SummaryCard = ({ title, value, icon: Icon, sub, onClick, compact = false }: { title: string; value: React.ReactNode; icon: LucideIcon; color: string; bg: string; sub?: string; onClick?: () => void; compact?: boolean }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: "easeOut" }}
    whileHover={onClick ? { scale: 1.03, boxShadow: "0 12px 24px rgba(23,33,27,0.12)" } : {}}
    onClick={onClick}
    role={onClick ? "button" : undefined}
    tabIndex={onClick ? 0 : undefined}
    onKeyDown={(event) => {
      if (!onClick || (event.key !== "Enter" && event.key !== " ")) return;
      event.preventDefault();
      onClick();
    }}
    className={`metric still-dashboard-metric sola-dashboard-kpi relative group flex ${compact ? "min-h-[76px] items-center p-3" : "min-h-[128px] items-start p-4 sm:p-5"} justify-between gap-3 overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
      onClick ? "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]" : "cursor-default"
    }`}
  >
    <div className="min-w-0 flex-1">
      <p className="still-dashboard-metric-label text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--st-muted-ink)]">{title}</p>
      <p className={`still-dashboard-metric-value font-serif font-normal leading-none tracking-[-0.04em] text-[var(--st-forest-ink)] ${compact ? "mt-1 text-xl" : "mt-3 text-2xl sm:text-3xl"}`}>{value}</p>
      {sub && <p className="mt-2 text-xs font-medium text-[var(--st-muted-ink)]">{sub}</p>}
    </div>
    <div className={`grid shrink-0 place-items-center rounded-full bg-[var(--st-forest-ink)] text-[var(--st-volt-citron)] ${compact ? "h-8 w-8" : "h-10 w-10 sm:h-11 sm:w-11"}`}><Icon className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" /></div>
    {onClick && (
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="still-dashboard-view-hint text-xs px-2 py-0.5 rounded-full">
          View
        </span>
      </div>
    )}
  </motion.div>
);

// ---------- Status Badge ----------
export const StatusBadge = ({ status }: { status: string }) => {
  const normalized = status.toLowerCase().replace(/[_\s-]/g, "");
  const config: Record<string, { tone: string; icon: React.ReactNode }> = {
    pending: { tone: "is-pending", icon: <Clock size={14} aria-hidden="true" /> },
    confirmed: { tone: "is-confirmed", icon: <BadgeCheck size={14} aria-hidden="true" /> },
    cancelled: { tone: "is-cancelled", icon: <AlertTriangle size={14} aria-hidden="true" /> },
    checkedin: { tone: "is-checked-in", icon: <CalendarCheck size={14} aria-hidden="true" /> },
    checkedout: { tone: "is-completed", icon: <BadgeCheck size={14} aria-hidden="true" /> },
    completed: { tone: "is-completed", icon: <TrendingUp size={14} aria-hidden="true" /> },
    expired: { tone: "is-expired", icon: <Clock size={14} aria-hidden="true" /> },
    noshow: { tone: "is-cancelled", icon: <AlertTriangle size={14} aria-hidden="true" /> },
  };
  const selected = config[normalized] || { tone: "is-neutral", icon: null };
  const label = status.replace(/[_-]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  return (
    <span className={"still-dashboard-status-badge inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold " + selected.tone}>
      {selected.icon}
      {label}
    </span>
  );
};

// ---------- Room Availability Grid ----------
export const RoomAvailabilityGrid = ({ data }: { data: RoomAvailabilityRow[] }) => {
  if (!data || data.length === 0)
    return <p className="still-dashboard-empty py-4 text-center">No rooms data.</p>;

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  return (
    <div className="still-dashboard-table-wrap table-wrap overflow-x-auto rounded-2xl">
      <table className="still-dashboard-table min-w-full text-xs">
        <thead>
          <tr className="still-dashboard-table-heading">
            <th className="still-dashboard-sticky-heading text-left py-3 px-4 font-semibold sticky left-0">Room</th>
            {days.map((day, idx) => (
              <th
                key={idx}
                className="text-center px-1 py-3 font-medium whitespace-nowrap"
                title={day.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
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
            <tr key={room.roomId} className="still-dashboard-table-row transition-colors">
              <td className="still-dashboard-sticky-cell py-2.5 px-4 font-semibold truncate max-w-[120px] sticky left-0">
                <span title={room.roomName}>{room.roomName}</span>
              </td>
              {Array.from({ length: 14 }).map((_, idx) => {
                const status = room.dayStatus?.[idx] || "inactive";
                return (
                  <td key={idx} className="text-center p-1">
                    <div
                      className={`still-dashboard-availability-dot mx-auto rounded-md transition-transform hover:scale-110 is-${status === "available" ? "available" : status === "booked" ? "booked" : status === "housekeeping" ? "housekeeping" : "unavailable"}`}
                      title={`${room.roomName}: ${status}`}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="still-dashboard-availability-legend flex flex-wrap gap-4 p-3 text-xs font-medium">
        <span className="flex items-center gap-1.5">
          <span className="is-available" aria-hidden="true" /> Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="is-booked" aria-hidden="true" /> Booked
        </span>
        <span className="flex items-center gap-1.5"><span className="is-housekeeping" aria-hidden="true" /> Maintenance</span>
        <span className="flex items-center gap-1.5">
          <span className="is-unavailable" aria-hidden="true" /> Unavailable
        </span>
      </div>
    </div>
  );
};

// ---------- Revenue by Room Type Table ----------
export const RevenueByRoomTypeChart = ({ data, currency = "USD" }: { data: RoomRevenueRow[]; currency?: string }) => {
  if (!data || data.length === 0)
    return <p className="still-dashboard-empty py-4 text-center">No revenue data available.</p>;

  return (
    <div className="still-dashboard-table-wrap overflow-x-auto rounded-2xl">
      <table className="still-dashboard-table min-w-full text-sm">
        <thead className="still-dashboard-table-heading">
          <tr>
            <th className="text-left py-3 px-4 font-semibold">Room Type</th>
            <th className="text-right py-3 px-4 font-semibold">This Month</th>
            <th className="text-right py-3 px-4 font-semibold">Last Month</th>
            <th className="text-right py-3 px-4 font-semibold">Change</th>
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
            return (
              <tr key={i} className="still-dashboard-table-row transition-colors">
                <td className="py-3 px-4 font-medium">
                  {item.roomName}
                  {item.roomType && <span className="still-dashboard-table-subtext text-xs ml-1">({item.roomType})</span>}
                </td>
                <td className="text-right py-3 px-4">{formatCurrency(item.thisMonthRevenue, currency)}</td>
                <td className="text-right py-3 px-4">{formatCurrency(item.lastMonthRevenue, currency)}</td>
                <td className={`text-right py-3 px-4 font-medium ${
                  change >= 0 ? "still-dashboard-positive" : "still-dashboard-negative"
                }`}>
                  <span className="inline-flex items-center justify-end gap-1">
                    {change >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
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

// ---------- Custom Tooltip for Revenue Chart ----------
export const CustomTooltip = ({ active, payload, label, currency = "USD" }: { active?: boolean; payload?: { value?: number | string }[]; label?: string; currency?: string }) => {
  if (active && payload && payload.length) {
    const date = new Date(label + "T00:00:00");
    const formatted = date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    return (
      <div className="still-dashboard-chart-tooltip chart-tooltip p-3 rounded-2xl text-sm">
        <p className="font-medium mb-1">{formatted}</p>
        <p className="still-dashboard-tooltip-value font-bold">
          {formatCurrency(Number(payload[0]?.value ?? 0), currency)}
        </p>
      </div>
    );
  }
  return null;
};

// ---------- Revenue Chart (Ocean Styled with Area Gradient) ----------
export const RevenueChart = ({ data, onRangeChange, currentRange, currency = "USD" }: { data: { date: string; total: number }[]; onRangeChange: (range: string, start?: string, end?: string) => void; currentRange: string; currency?: string }) => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    if (currentRange === "custom") return;
    const task = window.setTimeout(() => {
      setStartDate("");
      setEndDate("");
    }, 0);
    return () => window.clearTimeout(task);
  }, [currentRange]);

  const applyCustomRange = () => {
    if (startDate && endDate) {
      onRangeChange("custom", startDate, endDate);
    }
  };

  const ranges = [
    { label: "7 Days", value: "7d" },
    { label: "Month", value: "thisMonth" },
    { label: "Year", value: "thisYear" },
    { label: "Last Yr", value: "lastYear" },
    { label: "All", value: "all" },
  ];

  return (
    <div className="still-dashboard-chart chart-wrap">
      <div className="still-dashboard-chart-toolbar admin-toolbar flex flex-col sm:flex-row sm:flex-wrap gap-2 mb-5 sm:items-center">
        <div className="still-dashboard-range-switcher flex rounded-xl p-1 gap-1">
          {ranges.map((r) => (
            <button
              key={r.value}
              onClick={() => onRangeChange(r.value)}
              className={"still-dashboard-range-button px-3 py-1.5 text-xs font-semibold rounded-lg transition-all" + (currentRange === r.value ? " is-active" : "")}
            >
              {r.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 sm:ml-auto items-center">
          <label className="still-dashboard-range-field">
            <span>FROM</span>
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
              className="still-dashboard-date-input px-3 py-1.5 text-xs border rounded-xl"
            />
          </label>
          <label className="still-dashboard-range-field">
            <span>TO</span>
            <input
              type="date"
              aria-label="Custom range end date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
              className="still-dashboard-date-input px-3 py-1.5 text-xs border rounded-xl"
            />
          </label>
          <button
            type="button"
            onClick={applyCustomRange}
            disabled={!startDate || !endDate || startDate > endDate}
            className="still-dashboard-range-apply px-4 py-1.5 text-xs font-bold rounded-xl transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Apply dates
          </button>
        </div>
      </div>

      {!data || data.length === 0 ? (
        <div className="still-dashboard-chart-empty h-[280px] flex items-center justify-center font-medium">
          No revenue data available.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <defs>
              <linearGradient id="stillRevenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D9FB62" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#A8B2A4" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--st-line)" />
            <XAxis
              dataKey="date"
              tickFormatter={(dateStr) =>
                new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" })
              }
              tick={{ fontSize: 12, fill: "var(--st-muted-ink)" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: "var(--st-muted-ink)" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => formatCurrency(value, currency)}
            />
            <Tooltip content={<CustomTooltip currency={currency} />} />
            <Area
              type="monotone"
              dataKey="total"
              stroke="none"
              fill="url(#stillRevenueFill)"
              fillOpacity={1}
            />
            <Line
              type="monotone"
              dataKey="total"
              stroke="#D9FB62"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5, stroke: "var(--st-soft-surface)", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};
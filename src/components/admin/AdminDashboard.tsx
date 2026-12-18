"use client";

import styles from "./AdminDashboard.module.css";
import React, { useCallback, useEffect, useState } from "react";
import { motion, Variants } from "framer-motion";
import {
  CalendarCheck,
  DollarSign,
  Star,
  DoorOpen,
  UserPlus,
  MessageSquare,
  List,
  BedDouble,
  BadgeCheck,
  AlertTriangle,
  Building,
  Clock,
  RefreshCw,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import DetailModal from "@/components/admin/DetailModal";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import { formatCurrency } from "@/lib/formatCurrency";
import {
  DashboardData,
  DashboardModalRow,
  RatingStars,
  SummaryCard,
  StatusBadge,
  RoomAvailabilityGrid,
  RevenueByRoomTypeChart,
  RevenueChart,
} from "@/components/admin/DashboardComponents";

// ---------- Individual item variants (used by stagger container) ----------
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

// ---------- Main Dashboard Component ----------
function formatStayDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(value));
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [chartRange, setChartRange] = useState("7d");
  const [customStart, setCustomStart] = useState<string | undefined>(undefined);
  const [customEnd, setCustomEnd] = useState<string | undefined>(undefined);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalColumns, setModalColumns] = useState<{ key: string; label: string }[]>([]);
  const [modalData, setModalData] = useState<DashboardModalRow[]>([]);
  const [modalRenderCell, setModalRenderCell] = useState<((item: DashboardModalRow, columnKey: string) => React.ReactNode) | undefined>(undefined);

  const fetchDashboard = useCallback(async (
    range = chartRange,
    start?: string,
    end?: string,
    isRefresh = false
  ) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError("");
    try {
      let url = `/api/admin/dashboard?range=${range}`;
      if (range === "custom") {
        if (start) url += `&start=${start}`;
        if (end) url += `&end=${end}`;
      }
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("Unable to load the property overview.");
      const json = await res.json();
      if (!json || typeof json !== "object") throw new Error("The dashboard returned an invalid response.");
      setData(json);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Unable to load the property overview.";
      setError(message);
      console.error("Dashboard request failed:", cause);
    } finally {
      if (isRefresh) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  }, [chartRange]);

  useEffect(() => { const task = window.setTimeout(() => void fetchDashboard(), 0); return () => window.clearTimeout(task); }, [fetchDashboard]);

  const handleRangeChange = (range: string, start?: string, end?: string) => {
    setChartRange(range);
    if (range === "custom") {
      setCustomStart(start);
      setCustomEnd(end);
      if (start && end) {
        fetchDashboard("custom", start, end);
      }
    } else {
      fetchDashboard(range);
    }
  };

  const openModal = (
    title: string,
    columns: { key: string; label: string }[],
    data: DashboardModalRow[],
    renderCell?: (item: DashboardModalRow, columnKey: string) => React.ReactNode
  ) => {
    setModalTitle(title);
    setModalColumns(columns);
    setModalData(data);
    setModalRenderCell(renderCell || undefined);
    setModalOpen(true);
  };

  if (loading) return <AdminPageSkeleton />;
  if (!data) return (
    <section className="mx-auto max-w-3xl rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 sm:p-8" role="alert">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-clay-coral)]">OPERATIONS / OVERVIEW</p>
      <h1 className="mt-3 text-3xl text-[var(--st-forest-ink)]">Dashboard unavailable</h1>
      <p className="mt-3 text-sm leading-6 text-[var(--st-muted-ink)]">{error || "The property overview could not be loaded."}</p>
      <button type="button" onClick={() => void fetchDashboard(chartRange, customStart, customEnd)} className="mt-5 rounded-full bg-[var(--st-deep-forest)] px-5 py-3 text-sm font-semibold text-white">Try again</button>
    </section>
  );

  // Safe fallbacks
  const totalRevenueBreakdown = data.totalRevenueBreakdown || {};
  const totalRevenueBreakdownAll = data.totalRevenueBreakdownAll || {};
  const roomAvailability = data.roomAvailability || [];

  const pieData = [
    { name: "Pending", value: data.statusCounts.pending },
    { name: "Confirmed", value: data.statusCounts.confirmed },
    { name: "Cancelled", value: data.statusCounts.cancelled },
  ];
  const COLORS = ["#D9FB62", "#A8B2A4", "#E47A5F"];

  const roomStatusPie = [
    { name: "Active", value: data.activeRooms },
    { name: "Inactive", value: data.inactiveRooms },
    { name: "Maintenance", value: data.maintenanceRooms },
    { name: "Housekeeping", value: data.housekeepingRooms || 0 },
  ];
  const ROOM_STATUS_COLORS = ["#D9FB62", "#A8B2A4", "#E47A5F", "#58635A"];

  return (
    <DashboardEntryAnimation>
      <div className={`${styles.page} still-admin-dashboard admin-dashboard-page admin-route sola-page-dashboard mx-auto w-full !max-w-[1640px] space-y-8 !px-4 !py-7 sm:px-7 lg:px-10`} data-sola-screen="admin-dashboard">
        {error && <p className="mx-auto mb-4 max-w-7xl rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">{error} <button type="button" onClick={() => void fetchDashboard(chartRange, customStart, customEnd, true)} className="ml-2 font-semibold underline">Retry</button></p>}
        <div className="admin-content relative mx-auto w-full space-y-8 sm:space-y-10">
          {/* Header with refresh button */}
          <motion.div variants={itemVariants} className="admin-header flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="still-dashboard-heading-copy">
              <p className="eyebrow">OVERVIEW / LIVE PROPERTY PULSE</p>
              <h1 className="still-dashboard-page-heading">Good morning.<br /><em>Here&apos;s the picture.</em></h1>
              <p className="still-dashboard-page-description">
                Hotel performance, booking activity and room operations — from the current property records.
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => fetchDashboard(chartRange, customStart, customEnd, true)}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2.5 bg-[var(--st-forest-ink)] hover:bg-[var(--st-forest-ink)] text-white rounded-2xl shadow-lg shadow-slate-900/30 hover:shadow-xl hover:shadow-slate-900/40 transition disabled:opacity-60"
              title="Refresh dashboard"
            >
              <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} />
              <span className="font-semibold">Refresh</span>
            </motion.button>
          </motion.div>

          {/* Row 1: Super Summary Cards */}
          <motion.div variants={itemVariants} className="metric-grid grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
            <SummaryCard
              title="Today Revenue"
              value={formatCurrency(data.todayRevenue, data.currency || "USD")}
              icon={DollarSign}
              color="text-[var(--st-clay-coral)]"
              bg="bg-[var(--st-paper-muted)]"
              onClick={() =>
                openModal(
                  "Today's Revenue Breakdown",
                  [{ key: "room", label: "Room" }, { key: "revenue", label: "Revenue" }],
                  Object.entries(totalRevenueBreakdown).map(([room, rev]) => ({
                    room,
                    revenue: formatCurrency(rev, data.currency || "USD"),
                  }))
                )
              }
            />
            <SummaryCard
              title="Today Check‑ins"
              value={data.todayCheckins}
              icon={CalendarCheck}
              color="text-[var(--st-clay-coral)]"
              bg="bg-[var(--st-paper-muted)]"
              onClick={() =>
                openModal(
                  "Today's Check-ins",
                  [
                    { key: "guest", label: "Guest" },
                    { key: "room", label: "Room" },
                    { key: "checkIn", label: "Check-in" },
                    { key: "status", label: "Status" },
                  ],
                  data.todayCheckinsList.map((b) => ({
                    guest: b.user?.name || "Guest",
                    room: b.roomName,
                    checkIn: formatStayDate(b.checkIn),
                    status: <StatusBadge status={b.status} />,
                  }))
                )
              }
            />
            <SummaryCard
              title="Today Check‑outs"
              value={data.todayCheckouts}
              icon={DoorOpen}
              color="text-[var(--st-clay-coral)]"
              bg="bg-[var(--st-paper-muted)]"
              onClick={() =>
                openModal(
                  "Today's Check-outs",
                  [
                    { key: "guest", label: "Guest" },
                    { key: "room", label: "Room" },
                    { key: "checkOut", label: "Check-out" },
                    { key: "status", label: "Status" },
                  ],
                  data.todayCheckoutsList.map((b) => ({
                    guest: b.user?.name || "Guest",
                    room: b.roomName,
                    checkOut: formatStayDate(b.checkOut),
                    status: <StatusBadge status={b.status} />,
                  }))
                )
              }
            />
            
            
            <SummaryCard
              title="Pending Bookings"
              value={data.pendingBookings}
              icon={Clock}
              color="text-[var(--st-clay-coral)]"
              bg="bg-[var(--st-paper-muted)]"
              onClick={() =>
                openModal(
                  "Pending Bookings",
                  [
                    { key: "guest", label: "Guest" },
                    { key: "room", label: "Room" },
                    { key: "dates", label: "Dates" },
                    { key: "price", label: "Price" },
                    { key: "status", label: "Status" },
                  ],
                  data.pendingBookingsList.map((b) => ({
                    guest: b.user?.name || "Guest",
                    room: b.roomName,
                    dates: `${formatStayDate(b.checkIn)} - ${formatStayDate(b.checkOut)}`,
                    price: formatCurrency(b.totalPrice ?? 0, b.currency || data.currency || "USD"),
                    status: <StatusBadge status={b.status} />,
                  }))
                )
              }
            />
          </motion.div>

          {/* Row 2: Overall Stats */}
          <motion.div variants={itemVariants} className="admin-secondary-metrics grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-8 xl:gap-3">
<SummaryCard compact
              title="New Users"
              value={data.todayNewUsers}
              icon={UserPlus}
              color="text-[var(--st-clay-coral)]"
              bg="bg-[var(--st-paper-muted)]"
              onClick={() =>
                openModal(
                  "New Users Today",
                  [
                    { key: "name", label: "Name" },
                    { key: "email", label: "Email" },
                    { key: "joined", label: "Joined" },
                  ],
                  data.todayNewUsersList.map((u) => ({
                    name: u.name,
                    email: u.email,
                    joined: new Date(u.createdAt).toLocaleString(),
                  }))
                )
              }
            />
<SummaryCard compact
              title="Today Reviews"
              value={data.todayReviews}
              icon={Star}
              color="text-[var(--st-clay-coral)]"
              bg="bg-[var(--st-paper-muted)]"
              onClick={() =>
                openModal(
                  "Today's Reviews",
                  [
                    { key: "user", label: "User" },
                    { key: "rating", label: "Rating" },
                    { key: "comment", label: "Comment" },
                    { key: "time", label: "Time" },
                  ],
                  data.todayReviewsList.map((r) => ({
                    user: r.user?.name || "Guest",
                    rating: <RatingStars rating={r.rating} />,
                    comment: (r.comment ?? "").slice(0, 50) + ((r.comment?.length ?? 0) > 50 ? "..." : ""),
                    time: new Date(r.createdAt).toLocaleString(),
                  }))
                )
              }
            />

            <SummaryCard compact
              title="Total Bookings"
              value={data.totalBookings}
              icon={List}
              color="text-[var(--st-clay-coral)]"
              bg="bg-[var(--st-paper-muted)]"
              onClick={() =>
                openModal(
                  "Total Bookings (Recent)",
                  [
                    { key: "guest", label: "Guest" },
                    { key: "room", label: "Room" },
                    { key: "dates", label: "Dates" },
                    { key: "status", label: "Status" },
                  ],
                  data.totalBookingsList.map((b) => ({
                    guest: b.guestName,
                    room: b.roomName,
                    dates: `${new Date(b.checkIn).toLocaleDateString()} - ${new Date(b.checkOut).toLocaleDateString()}`,
                    status: <StatusBadge status={b.status} />,
                  }))
                )
              }
            />
            <SummaryCard compact
              title="Total Revenue"
              value={formatCurrency(data.totalRevenue, data.currency || "USD")}
              icon={DollarSign}
              color="text-[var(--st-clay-coral)]"
              bg="bg-[var(--st-paper-muted)]"
              onClick={() =>
                openModal(
                  "Total Revenue (All Time)",
                  [{ key: "room", label: "Room" }, { key: "revenue", label: "Revenue" }],
                  Object.entries(totalRevenueBreakdownAll).map(([room, rev]) => ({
                    room,
                    revenue: formatCurrency(rev, data.currency || "USD"),
                  }))
                )
              }
            />
            <SummaryCard compact
              title="Occupancy"
              value={`${data.occupiedCount}/${data.totalRooms} (${data.occupancyRate}%)`}
              icon={Building}
              color="text-[var(--st-clay-coral)]"
              bg="bg-[var(--st-paper-muted)]"
              onClick={() =>
                openModal(
                  "Current Occupancy Detail",
                  [
                    { key: "room", label: "Room" },
                    { key: "status", label: "Status" },
                  ],
                  roomAvailability.map((r) => ({
                    room: r.roomName,
                    status: r.status === "active" ? (r.dayStatus?.[0] === "booked" ? "Occupied" : "Available") : r.status,
                  }))
                )
              }
            />
            <SummaryCard compact
              title="Available Rooms"
              value={data.availableRooms}
              icon={BedDouble}
              color="text-[var(--st-clay-coral)]"
              bg="bg-[var(--st-paper-muted)]"
              onClick={() =>
                openModal(
                  "Available Rooms",
                  [{ key: "room", label: "Room" }, { key: "type", label: "Type" }],
                  roomAvailability
                    .filter((r) => r.dayStatus?.[0] === "available")
                    .map((r) => ({ room: r.roomName, type: "Active" }))
                )
              }
            />
            <SummaryCard compact
              title="Active Rooms"
              value={data.activeRooms}
              icon={BadgeCheck}
              color="text-[var(--st-clay-coral)]"
              bg="bg-[var(--st-paper-muted)]"
              onClick={() =>
                openModal(
                  "Active Rooms",
                  [{ key: "room", label: "Room" }],
                  roomAvailability.filter((r) => r.status === "active").map((r) => ({ room: r.roomName }))
                )
              }
            />
            <SummaryCard compact
              title="Maintenance"
              value={data.maintenanceRooms}
              icon={AlertTriangle}
              color="text-[var(--st-clay-coral)]"
              bg="bg-[var(--st-paper-muted)]"
              onClick={() =>
                openModal(
                  "Maintenance Rooms",
                  [{ key: "room", label: "Room" }],
                  roomAvailability.filter((r) => r.status === "maintenance").map((r) => ({ room: r.roomName }))
                )
              }
            />
          </motion.div>

          {/* Row 3: Revenue & Booking Status Charts */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 gap-5 xl:grid-cols-2 xl:gap-6">
            <div className="sola-panel bg-[var(--st-soft-surface)] border border-[var(--st-line)] rounded-2xl p-5 sm:p-6 shadow-xl shadow-slate-900/20 hover:shadow-2xl hover:shadow-slate-900/30 transition-shadow">
              <h2 className="text-xl font-bold text-[var(--st-forest-ink)] mb-4 flex items-center gap-2">
                <span className="h-6 w-1.5 bg-[var(--st-forest-ink)] rounded-full" />
                Revenue Over Time
              </h2>
              <RevenueChart data={data.revenueData} onRangeChange={handleRangeChange} currentRange={chartRange} currency={data.currency || "USD"} />
            </div>
            <div className="bg-[var(--st-soft-surface)] border border-[var(--st-line)] rounded-2xl p-5 sm:p-6 shadow-xl shadow-slate-900/20 hover:shadow-2xl hover:shadow-slate-900/30 transition-shadow">
              <h2 className="text-xl font-bold text-[var(--st-forest-ink)] mb-4 flex items-center gap-2">
                <span className="h-6 w-1.5 bg-[var(--st-forest-ink)] rounded-full" />
                Booking Status
              </h2>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-5 mt-4 flex-wrap">
                {pieData.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-2 text-sm font-medium">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                    {entry.name}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Row 4: Room Status Pie & Revenue by Room Type */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[var(--st-soft-surface)] border border-[var(--st-line)] rounded-2xl p-5 sm:p-6 shadow-xl shadow-slate-900/20 hover:shadow-2xl hover:shadow-slate-900/30 transition-shadow">
              <h2 className="text-xl font-bold text-[var(--st-forest-ink)] mb-4 flex items-center gap-2">
                <span className="h-6 w-1.5 bg-[var(--st-forest-ink)] rounded-full" />
                Room Status
              </h2>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={roomStatusPie} cx="50%" cy="50%" outerRadius={80} dataKey="value" label>
                    {roomStatusPie.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={ROOM_STATUS_COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-5 mt-4 flex-wrap">
                {roomStatusPie.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-2 text-sm font-medium">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: ROOM_STATUS_COLORS[index] }} />
                    {entry.name}
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-[var(--st-soft-surface)] border border-[var(--st-line)] rounded-2xl p-5 sm:p-6 shadow-xl shadow-slate-900/20 hover:shadow-2xl hover:shadow-slate-900/30 transition-shadow">
              <h2 className="text-xl font-bold text-[var(--st-forest-ink)] mb-4 flex items-center gap-2">
                <span className="h-6 w-1.5 bg-[var(--st-forest-ink)] rounded-full" />
                Revenue by Room Type
              </h2>
              <RevenueByRoomTypeChart data={data.roomRevenue} currency={data.currency || "USD"} />
            </div>
          </motion.div>

          {/* Row 5: Room Availability Grid */}
          <motion.div variants={itemVariants} className="bg-[var(--st-soft-surface)] border border-[var(--st-line)] rounded-2xl p-5 sm:p-6 shadow-xl shadow-slate-900/20 hover:shadow-2xl hover:shadow-slate-900/30 transition-shadow">
            <h2 className="text-xl font-bold text-[var(--st-forest-ink)] mb-4 flex items-center gap-2">
              <span className="h-6 w-1.5 bg-[var(--st-forest-ink)] rounded-full" />
              Room Availability (Next 14 Days)
            </h2>
            <RoomAvailabilityGrid data={roomAvailability} />
          </motion.div>

          {/* Row 6: Recent Bookings & Upcoming Arrivals */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[var(--st-soft-surface)] border border-[var(--st-line)] rounded-2xl p-5 sm:p-6 shadow-xl shadow-slate-900/20 hover:shadow-2xl hover:shadow-slate-900/30 transition-shadow">
              <h2 className="text-xl font-bold text-[var(--st-forest-ink)] mb-4 flex items-center gap-2">
                <span className="h-6 w-1.5 bg-[var(--st-forest-ink)] rounded-full" />
                Recent Bookings
              </h2>
              <div className="table-wrap overflow-x-auto rounded-2xl border border-[var(--st-line)]">
                <table className="min-w-full text-sm">
                  <thead className="bg-[var(--st-paper-muted)] text-[var(--st-forest-ink)]">
                    <tr>
                      <th className="text-left py-3 px-4 font-semibold">Guest</th>
                      <th className="text-left py-3 px-4 font-semibold">Room</th>
                      <th className="text-left py-3 px-4 font-semibold">Dates</th>
                      <th className="text-left py-3 px-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentBookings.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center py-8 text-[var(--st-muted-ink)]">No recent bookings</td>
                      </tr>
                    ) : (
                      data.recentBookings.map((b) => (
                        <tr key={b._id} className="border-t border-[var(--st-line)] hover:bg-[var(--st-paper-muted)]/60 transition-colors">
                          <td className="py-3 px-4 font-medium text-[var(--st-forest-ink)]">{b.guestName}</td>
                          <td className="py-3 px-4">{b.roomName}</td>
                          <td className="py-3 px-4 whitespace-nowrap text-[var(--st-muted-ink)]">
                            {new Date(b.checkIn).toLocaleDateString()} - {new Date(b.checkOut).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4"><StatusBadge status={b.status} /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="bg-[var(--st-soft-surface)] border border-[var(--st-line)] rounded-2xl p-5 sm:p-6 shadow-xl shadow-slate-900/20 hover:shadow-2xl hover:shadow-slate-900/30 transition-shadow">
              <h2 className="text-xl font-bold text-[var(--st-forest-ink)] mb-4 flex items-center gap-2">
                <span className="h-6 w-1.5 bg-[var(--st-forest-ink)] rounded-full" />
                Upcoming Arrivals
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-[var(--st-line)]">
                <table className="min-w-full text-sm">
                  <thead className="bg-[var(--st-paper-muted)] text-[var(--st-forest-ink)]">
                    <tr>
                      <th className="text-left py-3 px-4 font-semibold">Guest</th>
                      <th className="text-left py-3 px-4 font-semibold">Room</th>
                      <th className="text-left py-3 px-4 font-semibold">Check-in</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.upcomingArrivals.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="text-center py-8 text-[var(--st-muted-ink)]">No upcoming arrivals</td>
                      </tr>
                    ) : (
                      data.upcomingArrivals.map((a, i) => (
                        <tr key={i} className="border-t border-[var(--st-line)] hover:bg-[var(--st-paper-muted)]/60 transition-colors">
                          <td className="py-3 px-4 font-medium text-[var(--st-forest-ink)]">{a.guestName}</td>
                          <td className="py-3 px-4">{a.roomName}</td>
                          <td className="py-3 px-4 text-[var(--st-muted-ink)]">{new Date(a.checkIn).toLocaleDateString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>

          {/* Row 7: Total Reviews */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-4 gap-4">
            <SummaryCard
              title="Total Reviews"
              value={data.totalReviewsCount}
              icon={MessageSquare}
              color="text-[var(--st-clay-coral)]"
              bg="bg-[var(--st-paper-muted)]"
              sub={`Last 7 days: ${data.lastWeekReviews}`}
              onClick={() =>
                openModal(
                  "All Reviews",
                  [
                    { key: "user", label: "User" },
                    { key: "room", label: "Room" },
                    { key: "rating", label: "Rating" },
                    { key: "comment", label: "Comment" },
                    { key: "date", label: "Date" },
                  ],
                  data.allReviewsList.map((r) => ({
                    user: r.user?.name || "Guest",
                    room: r.roomName,
                    rating: <RatingStars rating={r.rating} />,
                    comment: (r.comment ?? "").slice(0, 60) + ((r.comment?.length ?? 0) > 60 ? "..." : ""),
                    date: new Date(r.createdAt).toLocaleDateString(),
                  }))
                )
              }
            />
          </motion.div>

          {/* Modal */}
          <DetailModal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            title={modalTitle}
            columns={modalColumns}
            data={modalData}
            renderCell={modalRenderCell}
          />
        </div>
      </div>
    </DashboardEntryAnimation>
  );
}
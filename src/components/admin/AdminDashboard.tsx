"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion, type Variants } from "framer-motion";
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
  type DashboardData,
  type DashboardModalRow,
  RatingStars,
  SummaryCard,
  StatusBadge,
  RoomAvailabilityGrid,
  RevenueByRoomTypeChart,
  RevenueChart,
} from "@/components/admin/DashboardComponents";

/* ------------------------------------------------------------------ */
/*  Motion variants                                                    */
/* ------------------------------------------------------------------ */

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatStayDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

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
  const [modalRenderCell, setModalRenderCell] = useState<
    ((item: DashboardModalRow, columnKey: string) => React.ReactNode) | undefined
  >(undefined);

  const fetchDashboard = useCallback(
    async (
      range = chartRange,
      start?: string,
      end?: string,
      isRefresh = false
    ) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError("");

      try {
        let url = `/api/admin/dashboard?range=${encodeURIComponent(range)}`;
        if (range === "custom") {
          if (start) url += `&start=${encodeURIComponent(start)}`;
          if (end) url += `&end=${encodeURIComponent(end)}`;
        }

        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) throw new Error("Unable to load the property overview.");

        const json = await res.json();
        if (!json || typeof json !== "object") {
          throw new Error("The dashboard returned an invalid response.");
        }
        setData(json as DashboardData);
      } catch (cause) {
        const message =
          cause instanceof Error
            ? cause.message
            : "Unable to load the property overview.";
        setError(message);
        console.error("Dashboard request failed:", cause);
      } finally {
        if (isRefresh) setRefreshing(false);
        else setLoading(false);
      }
    },
    [chartRange]
  );

  useEffect(() => {
    const task = window.setTimeout(() => void fetchDashboard(), 0);
    return () => window.clearTimeout(task);
  }, [fetchDashboard]);

  const handleRangeChange = (range: string, start?: string, end?: string) => {
    setChartRange(range);
    if (range === "custom") {
      setCustomStart(start);
      setCustomEnd(end);
      if (start && end) fetchDashboard("custom", start, end);
    } else {
      fetchDashboard(range);
    }
  };

  const openModal = (
    title: string,
    columns: { key: string; label: string }[],
    rows: DashboardModalRow[],
    renderCell?: (item: DashboardModalRow, columnKey: string) => React.ReactNode
  ) => {
    setModalTitle(title);
    setModalColumns(columns);
    setModalData(rows);
    setModalRenderCell(renderCell || undefined);
    setModalOpen(true);
  };

  /* ---------------- Loading ---------------- */

  if (loading) return <AdminPageSkeleton />;

  /* ---------------- Fatal error ---------------- */

  if (!data) {
    return (
      <section
        className="mx-auto max-w-3xl rounded-[22px] border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 sm:p-8"
        role="alert"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-clay-coral)]">
          Operations / Overview
        </p>
        <h1 className="mt-3 font-serif text-3xl tracking-[-0.04em] text-[var(--st-forest-ink)]">
          Dashboard unavailable
        </h1>
        <p className="mt-3 text-sm leading-6 text-[var(--st-muted-ink)]">
          {error || "The property overview could not be loaded."}
        </p>
        <button
          type="button"
          onClick={() => void fetchDashboard(chartRange, customStart, customEnd)}
          className="mt-5 rounded-full bg-[var(--st-action-primary-bg)] px-5 py-3 text-sm font-semibold text-[var(--st-action-primary-fg)]"
        >
          Try again
        </button>
      </section>
    );
  }

  /* ---------------- Safe fallbacks ---------------- */

  const totalRevenueBreakdown = data.totalRevenueBreakdown ?? {};
  const totalRevenueBreakdownAll = data.totalRevenueBreakdownAll ?? {};
  const roomAvailability = data.roomAvailability ?? [];
  const currency = data.currency || "USD";

  const pieData = [
    { name: "Pending", value: data.statusCounts?.pending ?? 0 },
    { name: "Confirmed", value: data.statusCounts?.confirmed ?? 0 },
    { name: "Cancelled", value: data.statusCounts?.cancelled ?? 0 },
  ];

  const PIE_COLORS = [
    "var(--st-paper-muted, #E8E7DC)",
    "var(--st-volt-citron, #D9FB62)",
    "var(--st-clay-coral, #E47A5F)",
  ];

  const roomStatusPie = [
    { name: "Active", value: data.activeRooms ?? 0 },
    { name: "Inactive", value: data.inactiveRooms ?? 0 },
    { name: "Maintenance", value: data.maintenanceRooms ?? 0 },
    { name: "Housekeeping", value: data.housekeepingRooms ?? 0 },
  ];

  const ROOM_STATUS_COLORS = [
    "var(--st-volt-citron, #D9FB62)",
    "var(--st-moss-mineral, #A8B2A4)",
    "var(--st-clay-coral, #E47A5F)",
    "var(--st-forest-ink, #17211B)",
  ];

  /* ---------------- Render ---------------- */

  return (
    <>
      {(
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-dashboard-page mx-auto w-full max-w-[1640px] space-y-6 px-0 py-3 sm:space-y-7 sm:px-0 sm:py-4`}
        data-sola-screen="admin-dashboard"
      >
        {error && (
          <p
            className="mx-auto max-w-7xl rounded-xl border border-[var(--st-line)] bg-[var(--st-status-danger-bg)] px-4 py-3 text-sm text-[var(--st-status-danger-fg)]"
            role="alert"
          >
            {error}{" "}
            <button
              type="button"
              onClick={() =>
                void fetchDashboard(chartRange, customStart, customEnd, true)
              }
              className="ml-2 font-semibold underline"
            >
              Retry
            </button>
          </p>
        )}

        <div className="admin-content space-y-6 sm:space-y-8">
          {/* ============================================================ */}
          {/* Header                                                        */}
          {/* ============================================================ */}

          <motion.header
            variants={itemVariants}
            className="admin-header flex flex-col items-start justify-between gap-4 border-b border-[var(--st-line)] pb-5 sm:flex-row sm:items-end"
          >
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-clay-coral)]">
                Overview / Live property pulse
              </p>
              <h1 className="still-dashboard-page-heading mt-2 font-serif text-[clamp(2.2rem,4vw,3.8rem)] leading-[1.05] tracking-[-0.065em] text-[var(--st-forest-ink)]">
                Good morning.
                <br />
                <em>Here&apos;s the picture.</em>
              </h1>
              <p className="still-dashboard-page-description mt-3 max-w-[52ch] text-sm leading-6 text-[var(--st-muted-ink)]">
                Hotel performance, booking activity and room operations — drawn
                from the current property records.
              </p>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() =>
                fetchDashboard(chartRange, customStart, customEnd, true)
              }
              disabled={refreshing}
              aria-label="Refresh dashboard data"
              className="flex items-center gap-2 rounded-full bg-[var(--st-action-primary-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--st-action-primary-fg)] shadow-sm transition hover:shadow-md disabled:opacity-60"
            >
              <RefreshCw
                size={18}
                className={refreshing ? "animate-spin" : ""}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </motion.button>
          </motion.header>

          {/* ============================================================ */}
          {/* Today at a glance                                             */}
          {/* ============================================================ */}

          <motion.section
            variants={itemVariants}
            aria-labelledby="today-heading"
            className="space-y-4"
          >
            <h2
              id="today-heading"
              className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-muted-ink)]"
            >
              Today at a glance
            </h2>

            <div className="metric-grid metric-grid--daily grid grid-cols-2 gap-2 sm:gap-3 xl:gap-4">
              <SummaryCard
                title="Today revenue"
                value={formatCurrency(data.todayRevenue ?? 0, currency)}
                icon={DollarSign}
                onClick={() =>
                  openModal(
                    "Today's revenue breakdown",
                    [
                      { key: "room", label: "Room" },
                      { key: "revenue", label: "Revenue" },
                    ],
                    Object.entries(totalRevenueBreakdown).map(([room, rev]) => ({
                      room,
                      revenue: formatCurrency(rev, currency),
                    }))
                  )
                }
              />
              <SummaryCard
                title="Today check-ins"
                value={data.todayCheckins ?? 0}
                icon={CalendarCheck}
                onClick={() =>
                  openModal(
                    "Today's check-ins",
                    [
                      { key: "guest", label: "Guest" },
                      { key: "room", label: "Room" },
                      { key: "checkIn", label: "Check-in" },
                      { key: "status", label: "Status" },
                    ],
                    (data.todayCheckinsList ?? []).map((b) => ({
                      guest: b.user?.name || "Guest",
                      room: b.roomName || "—",
                      checkIn: formatStayDate(b.checkIn),
                      status: <StatusBadge status={b.status} />,
                    }))
                  )
                }
              />
              <SummaryCard
                title="Today check-outs"
                value={data.todayCheckouts ?? 0}
                icon={DoorOpen}
                onClick={() =>
                  openModal(
                    "Today's check-outs",
                    [
                      { key: "guest", label: "Guest" },
                      { key: "room", label: "Room" },
                      { key: "checkOut", label: "Check-out" },
                      { key: "status", label: "Status" },
                    ],
                    (data.todayCheckoutsList ?? []).map((b) => ({
                      guest: b.user?.name || "Guest",
                      room: b.roomName || "—",
                      checkOut: formatStayDate(b.checkOut),
                      status: <StatusBadge status={b.status} />,
                    }))
                  )
                }
              />
              <SummaryCard
                title="Pending bookings"
                value={data.pendingBookings ?? 0}
                icon={Clock}
                onClick={() =>
                  openModal(
                    "Pending bookings",
                    [
                      { key: "guest", label: "Guest" },
                      { key: "room", label: "Room" },
                      { key: "dates", label: "Dates" },
                      { key: "price", label: "Price" },
                      { key: "status", label: "Status" },
                    ],
                    (data.pendingBookingsList ?? []).map((b) => ({
                      guest: b.user?.name || "Guest",
                      room: b.roomName || "—",
                      dates: `${formatStayDate(b.checkIn)} – ${formatStayDate(b.checkOut)}`,
                      price: formatCurrency(b.totalPrice ?? 0, b.currency || currency),
                      status: <StatusBadge status={b.status} />,
                    }))
                  )
                }
              />
            </div>
          </motion.section>

          {/* ============================================================ */}
          {/* Property overview                                             */}
          {/* ============================================================ */}

          <motion.section
            variants={itemVariants}
            aria-labelledby="property-heading"
            className="space-y-4"
          >
            <h2
              id="property-heading"
              className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-muted-ink)]"
            >
              Property overview
            </h2>

            <div className="metric-grid metric-grid--property grid grid-cols-2 gap-2 sm:gap-3 xl:gap-3">
              <SummaryCard
                compact
                title="New users"
                value={data.todayNewUsers ?? 0}
                icon={UserPlus}
                onClick={() =>
                  openModal(
                    "New users today",
                    [
                      { key: "name", label: "Name" },
                      { key: "email", label: "Email" },
                      { key: "joined", label: "Joined" },
                    ],
                    (data.todayNewUsersList ?? []).map((u) => ({
                      name: u.name || "Guest",
                      email: u.email || "—",
                      joined: new Date(u.createdAt).toLocaleString(),
                    }))
                  )
                }
              />
              <SummaryCard
                compact
                title="Today reviews"
                value={data.todayReviews ?? 0}
                icon={Star}
                onClick={() =>
                  openModal(
                    "Today's reviews",
                    [
                      { key: "user", label: "User" },
                      { key: "rating", label: "Rating" },
                      { key: "comment", label: "Comment" },
                      { key: "time", label: "Time" },
                    ],
                    (data.todayReviewsList ?? []).map((r) => ({
                      user: r.user?.name || "Guest",
                      rating: <RatingStars rating={r.rating} />,
                      comment:
                        (r.comment ?? "").slice(0, 50) +
                        ((r.comment?.length ?? 0) > 50 ? "…" : ""),
                      time: new Date(r.createdAt).toLocaleString(),
                    }))
                  )
                }
              />
              <SummaryCard
                compact
                title="Total bookings"
                value={data.totalBookings ?? 0}
                icon={List}
                onClick={() =>
                  openModal(
                    "Total bookings (recent)",
                    [
                      { key: "guest", label: "Guest" },
                      { key: "room", label: "Room" },
                      { key: "dates", label: "Dates" },
                      { key: "status", label: "Status" },
                    ],
                    (data.totalBookingsList ?? []).map((b) => ({
                      guest: b.guestName || "Guest",
                      room: b.roomName || "—",
                      dates: `${new Date(b.checkIn).toLocaleDateString()} – ${new Date(b.checkOut).toLocaleDateString()}`,
                      status: <StatusBadge status={b.status} />,
                    }))
                  )
                }
              />
              <SummaryCard
                compact
                title="Total revenue"
                value={formatCurrency(data.totalRevenue ?? 0, currency)}
                icon={DollarSign}
                onClick={() =>
                  openModal(
                    "Total revenue (all time)",
                    [
                      { key: "room", label: "Room" },
                      { key: "revenue", label: "Revenue" },
                    ],
                    Object.entries(totalRevenueBreakdownAll).map(
                      ([room, rev]) => ({
                        room,
                        revenue: formatCurrency(rev, currency),
                      })
                    )
                  )
                }
              />
              <SummaryCard
                compact
                title="Occupancy"
                value={`${data.occupiedCount ?? 0}/${data.totalRooms ?? 0} (${data.occupancyRate ?? 0}%)`}
                icon={Building}
                onClick={() =>
                  openModal(
                    "Current occupancy detail",
                    [
                      { key: "room", label: "Room" },
                      { key: "status", label: "Status" },
                    ],
                    roomAvailability.map((r) => ({
                      room: r.roomName,
                      status:
                        r.status === "active"
                          ? r.dayStatus?.[0] === "booked"
                            ? "Occupied"
                            : "Available"
                          : r.status,
                    }))
                  )
                }
              />
              <SummaryCard
                compact
                title="Available rooms"
                value={data.availableRooms ?? 0}
                icon={BedDouble}
                onClick={() =>
                  openModal(
                    "Available rooms",
                    [
                      { key: "room", label: "Room" },
                      { key: "type", label: "Type" },
                    ],
                    roomAvailability
                      .filter((r) => r.dayStatus?.[0] === "available")
                      .map((r) => ({ room: r.roomName, type: "Active" }))
                  )
                }
              />
              <SummaryCard
                compact
                title="Active rooms"
                value={data.activeRooms ?? 0}
                icon={BadgeCheck}
                onClick={() =>
                  openModal(
                    "Active rooms",
                    [{ key: "room", label: "Room" }],
                    roomAvailability
                      .filter((r) => r.status === "active")
                      .map((r) => ({ room: r.roomName }))
                  )
                }
              />
              <SummaryCard
                compact
                title="Maintenance"
                value={data.maintenanceRooms ?? 0}
                icon={AlertTriangle}
                onClick={() =>
                  openModal(
                    "Maintenance rooms",
                    [{ key: "room", label: "Room" }],
                    roomAvailability
                      .filter((r) => r.status === "maintenance")
                      .map((r) => ({ room: r.roomName }))
                  )
                }
              />
            </div>
          </motion.section>

          {/* ============================================================ */}
          {/* Revenue & booking status                                      */}
          {/* ============================================================ */}

          <motion.section
            variants={itemVariants}
            className="grid grid-cols-1 gap-5 xl:grid-cols-2 xl:gap-6"
            aria-label="Revenue and booking status"
          >
            <RevenueChart
              data={data.revenueData ?? []}
              onRangeChange={handleRangeChange}
              currentRange={chartRange}
              currency={currency}
            />

            <div className="sola-panel rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm sm:p-6">
              <h2 className="mb-4 flex items-center gap-2 font-serif text-xl text-[var(--st-forest-ink)]">
                <span
                  className="inline-block h-6 w-1.5 rounded-full bg-[var(--st-forest-ink)]"
                  aria-hidden="true"
                />
                Booking status
              </h2>

              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              <div className="mt-4 flex flex-wrap justify-center gap-5">
                {pieData.map((entry, index) => (
                  <div
                    key={entry.name}
                    className="flex items-center gap-2 text-sm font-medium text-[var(--st-forest-ink)]"
                  >
                    <span
                      className="inline-block h-3 w-3 rounded-full"
                      style={{
                        backgroundColor: PIE_COLORS[index % PIE_COLORS.length],
                      }}
                      aria-hidden="true"
                    />
                    {entry.name}
                  </div>
                ))}
              </div>
            </div>
          </motion.section>

          {/* ============================================================ */}
          {/* Room status & revenue by room type                            */}
          {/* ============================================================ */}

          <motion.section
            variants={itemVariants}
            className="grid grid-cols-1 gap-6 lg:grid-cols-2"
            aria-label="Room status and revenue by room type"
          >
            <div className="sola-panel rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm sm:p-6">
              <h2 className="mb-4 flex items-center gap-2 font-serif text-xl text-[var(--st-forest-ink)]">
                <span
                  className="inline-block h-6 w-1.5 rounded-full bg-[var(--st-forest-ink)]"
                  aria-hidden="true"
                />
                Room status
              </h2>

              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={roomStatusPie}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label
                  >
                    {roomStatusPie.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={ROOM_STATUS_COLORS[index]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              <div className="mt-4 flex flex-wrap justify-center gap-5">
                {roomStatusPie.map((entry, index) => (
                  <div
                    key={entry.name}
                    className="flex items-center gap-2 text-sm font-medium text-[var(--st-forest-ink)]"
                  >
                    <span
                      className="inline-block h-3 w-3 rounded-full"
                      style={{ backgroundColor: ROOM_STATUS_COLORS[index] }}
                      aria-hidden="true"
                    />
                    {entry.name}
                  </div>
                ))}
              </div>
            </div>

            <div className="sola-panel rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm sm:p-6">
              <h2 className="mb-4 flex items-center gap-2 font-serif text-xl text-[var(--st-forest-ink)]">
                <span
                  className="inline-block h-6 w-1.5 rounded-full bg-[var(--st-forest-ink)]"
                  aria-hidden="true"
                />
                Revenue by room type
              </h2>
              <RevenueByRoomTypeChart
                data={data.roomRevenue ?? []}
                currency={currency}
              />
            </div>
          </motion.section>

          {/* ============================================================ */}
          {/* Room availability                                             */}
          {/* ============================================================ */}

          <motion.section
            variants={itemVariants}
            className="sola-panel rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm sm:p-6"
            aria-labelledby="availability-heading"
          >
            <h2
              id="availability-heading"
              className="mb-4 flex items-center gap-2 font-serif text-xl text-[var(--st-forest-ink)]"
            >
              <span
                className="inline-block h-6 w-1.5 rounded-full bg-[var(--st-forest-ink)]"
                aria-hidden="true"
              />
              Room availability (next 14 days)
            </h2>
            <RoomAvailabilityGrid data={roomAvailability} />
          </motion.section>

          {/* ============================================================ */}
          {/* Recent bookings & upcoming arrivals                           */}
          {/* ============================================================ */}

          <motion.section
            variants={itemVariants}
            className="grid grid-cols-1 gap-6 lg:grid-cols-2"
            aria-label="Recent bookings and upcoming arrivals"
          >
            <div className="sola-panel rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm sm:p-6">
              <h2 className="mb-4 flex items-center gap-2 font-serif text-xl text-[var(--st-forest-ink)]">
                <span
                  className="inline-block h-6 w-1.5 rounded-full bg-[var(--st-forest-ink)]"
                  aria-hidden="true"
                />
                Recent bookings
              </h2>

              <div className="overflow-x-auto rounded-2xl border border-[var(--st-line)]">
                <table className="min-w-full text-sm">
                  <caption className="sr-only">
                    The most recent bookings with guest, room, stay dates and
                    status.
                  </caption>
                  <thead className="bg-[var(--st-paper-muted)] text-[var(--st-forest-ink)]">
                    <tr>
                      <th scope="col" className="px-4 py-3 text-left font-semibold">Guest</th>
                      <th scope="col" className="px-4 py-3 text-left font-semibold">Room</th>
                      <th scope="col" className="px-4 py-3 text-left font-semibold">Dates</th>
                      <th scope="col" className="px-4 py-3 text-left font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.recentBookings ?? []).length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 py-8 text-center text-[var(--st-muted-ink)]"
                          role="status"
                        >
                          No recent bookings.
                        </td>
                      </tr>
                    ) : (
                      (data.recentBookings ?? []).map((b) => (
                        <tr
                          key={b._id}
                          className="border-t border-[var(--st-line)] transition-colors hover:bg-[var(--st-paper-muted)]/60"
                        >
                          <td className="px-4 py-3 font-medium text-[var(--st-forest-ink)]">
                            {b.guestName || "Guest"}
                          </td>
                          <td className="px-4 py-3 text-[var(--st-muted-ink)]">
                            {b.roomName || "—"}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-[var(--st-muted-ink)]">
                            {new Date(b.checkIn).toLocaleDateString()} –{" "}
                            {new Date(b.checkOut).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={b.status} />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="sola-panel rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-5 shadow-sm sm:p-6">
              <h2 className="mb-4 flex items-center gap-2 font-serif text-xl text-[var(--st-forest-ink)]">
                <span
                  className="inline-block h-6 w-1.5 rounded-full bg-[var(--st-forest-ink)]"
                  aria-hidden="true"
                />
                Upcoming arrivals
              </h2>

              <div className="overflow-x-auto rounded-2xl border border-[var(--st-line)]">
                <table className="min-w-full text-sm">
                  <caption className="sr-only">
                    Guests arriving soon, with room and check-in date.
                  </caption>
                  <thead className="bg-[var(--st-paper-muted)] text-[var(--st-forest-ink)]">
                    <tr>
                      <th scope="col" className="px-4 py-3 text-left font-semibold">Guest</th>
                      <th scope="col" className="px-4 py-3 text-left font-semibold">Room</th>
                      <th scope="col" className="px-4 py-3 text-left font-semibold">Check-in</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.upcomingArrivals ?? []).length === 0 ? (
                      <tr>
                        <td
                          colSpan={3}
                          className="px-4 py-8 text-center text-[var(--st-muted-ink)]"
                          role="status"
                        >
                          No upcoming arrivals.
                        </td>
                      </tr>
                    ) : (
                      (data.upcomingArrivals ?? []).map((a, i) => (
                        <tr
                          key={`${a._id}-${i}`}
                          className="border-t border-[var(--st-line)] transition-colors hover:bg-[var(--st-paper-muted)]/60"
                        >
                          <td className="px-4 py-3 font-medium text-[var(--st-forest-ink)]">
                            {a.guestName || "Guest"}
                          </td>
                          <td className="px-4 py-3 text-[var(--st-muted-ink)]">
                            {a.roomName || "—"}
                          </td>
                          <td className="px-4 py-3 text-[var(--st-muted-ink)]">
                            {new Date(a.checkIn).toLocaleDateString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.section>

          {/* ============================================================ */}
          {/* Total reviews                                                 */}
          {/* ============================================================ */}

          <motion.section
            variants={itemVariants}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            aria-label="Guest reviews"
          >
            <SummaryCard
              title="Total reviews"
              value={data.totalReviewsCount ?? 0}
              icon={MessageSquare}
              sub={`Last 7 days: ${data.lastWeekReviews ?? 0}`}
              onClick={() =>
                openModal(
                  "All reviews",
                  [
                    { key: "user", label: "User" },
                    { key: "room", label: "Room" },
                    { key: "rating", label: "Rating" },
                    { key: "comment", label: "Comment" },
                    { key: "date", label: "Date" },
                  ],
                  (data.allReviewsList ?? []).map((r) => ({
                    user: r.user?.name || "Guest",
                    room: r.roomName || "—",
                    rating: <RatingStars rating={r.rating} />,
                    comment:
                      (r.comment ?? "").slice(0, 60) +
                      ((r.comment?.length ?? 0) > 60 ? "…" : ""),
                    date: new Date(r.createdAt).toLocaleDateString(),
                  }))
                )
              }
            />
          </motion.section>

          {/* ============================================================ */}
          {/* Modal                                                         */}
          {/* ============================================================ */}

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
      )}
      <style jsx global>{`/* ==========================================================================
   STILL / SOLA — Admin dashboard page
   Token-driven. Works in light and dark mode via global --st-* variables.
   ========================================================================== */

.page[data-sola-screen="admin-dashboard"] {
  min-width: 0;
  width: 100%;
  color: var(--st-forest-ink, #17211b);
}

/* Content rhythm ---------------------------------------------------------- */

.page[data-sola-screen="admin-dashboard"] .admin-content {
  gap: clamp(20px, 2.4vw, 34px);
}

/* Header ------------------------------------------------------------------ */

.page[data-sola-screen="admin-dashboard"] .admin-header {
  align-items: end;
  border-bottom: 1px solid var(--st-line, #d8d6cb);
  padding-bottom: 20px;
}

.page[data-sola-screen="admin-dashboard"] .still-dashboard-page-heading {
  font-family: Georgia, "Times New Roman", serif;
  font-weight: 400;
  line-height: 1.05;
  letter-spacing: -0.065em;
  color: var(--st-forest-ink, #17211b);
}

.page[data-sola-screen="admin-dashboard"] .still-dashboard-page-description {
  max-width: 52ch;
  color: var(--st-muted-ink, #58635a);
  font-size: 0.95rem;
  line-height: 1.65;
}

/* KPI grids: keep daily and property metrics independently responsive. */
.page[data-sola-screen="admin-dashboard"] .metric-grid {
  min-width: 0;
  gap: clamp(8px, 1vw, 12px);
}
.page[data-sola-screen="admin-dashboard"] .metric-grid--daily {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.page[data-sola-screen="admin-dashboard"] .metric-grid--property {
  grid-template-columns: repeat(8, minmax(0, 1fr));
}
@media (max-width: 1279px) {
  .page[data-sola-screen="admin-dashboard"] .metric-grid--property {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
@media (max-width: 1023px) {
  .page[data-sola-screen="admin-dashboard"] .metric-grid--daily {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 767px) {
  .page[data-sola-screen="admin-dashboard"] .metric-grid--property {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 360px) {
  .page[data-sola-screen="admin-dashboard"] .metric-grid--daily,
  .page[data-sola-screen="admin-dashboard"] .metric-grid--property {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* Panels ------------------------------------------------------------------ */

.page[data-sola-screen="admin-dashboard"] .sola-panel {
  border: 1px solid var(--st-line, #d8d6cb);
  border-radius: 22px;
  background: var(--st-soft-surface, #fbfaf5);
  box-shadow: none;
}

/* Tables inside panels ---------------------------------------------------- */

.page[data-sola-screen="admin-dashboard"] .sola-panel table {
  border-collapse: collapse;
}

.page[data-sola-screen="admin-dashboard"] .sola-panel th,
.page[data-sola-screen="admin-dashboard"] .sola-panel td {
  border-color: var(--st-line, #d8d6cb);
}

/* Accessibility ----------------------------------------------------------- */

.page[data-sola-screen="admin-dashboard"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

/* Responsive -------------------------------------------------------------- */

@media (max-width: 900px) {
  .page[data-sola-screen="admin-dashboard"] .metric-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .page[data-sola-screen="admin-dashboard"] .metric-grid {
    grid-template-columns: 1fr;
  }
}

/* Dark mode --------------------------------------------------------------- */
/* Assumes the app sets [data-theme="dark"] on <html>. If it uses a class,
   replace the selector accordingly. Token values are still the source of
   truth; these rules only enforce the blueprint’s dark surfaces.            */

[data-theme="dark"] .page[data-sola-screen="admin-dashboard"] {
  color: #f0f0e7;
}

[data-theme="dark"] .page[data-sola-screen="admin-dashboard"] .still-dashboard-page-heading {
  color: #f0f0e7;
}

[data-theme="dark"] .page[data-sola-screen="admin-dashboard"] .still-dashboard-page-description {
  color: #b6c0b3;
}

[data-theme="dark"] .page[data-sola-screen="admin-dashboard"] .sola-panel {
  background: #17221b;
  border-color: #344338;
}

[data-theme="dark"] .page[data-sola-screen="admin-dashboard"] .sola-panel th {
  background: #223129;
  color: #f0f0e7;
}

[data-theme="dark"] .page[data-sola-screen="admin-dashboard"] .sola-panel td {
  border-color: #344338;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-dashboard"] * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}
/* Stable metric hooks keep KPI values readable at the narrowest admin widths. */
.page[data-sola-screen="admin-dashboard"] .still-dashboard-metric-label {
  word-break: normal;
  overflow-wrap: normal;
  hyphens: none;
}
.page[data-sola-screen="admin-dashboard"] .still-dashboard-metric-value {
  display: block;
  min-width: 0;
  max-width: 100%;
  min-height: 30px;
  height: auto;
  overflow: visible;
  overflow-wrap: anywhere;
  text-overflow: clip;
  white-space: normal;
  font-size: clamp(1.05rem, 1.7vw, 1.875rem);
  line-height: 1.1;
  letter-spacing: -0.04em;
}
`}</style>
    </>
  );
}
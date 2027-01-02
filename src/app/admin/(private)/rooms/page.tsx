"use client";

import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import AdminAtAGlance from "@/components/admin/AdminAtAGlance";
import { StatusBadge } from "@/components/admin/DashboardComponents";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { formatCurrency } from "@/lib/formatCurrency";
import {
  Pencil,
  Trash2,
  Star,
  Sparkles,
  PlusCircle,
  EyeOff,
  Wrench,
  BedDouble,
  TrendingUp,
  BadgeCheck,
  Building,
  RefreshCw,
  Search,
  X,
  AlertTriangle,
  type LucideIcon,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Room {
  _id: string;
  name: string;
  price: number;
  image: string;
  status: "active" | "inactive" | "maintenance";
  isFeatured: boolean;
  isNewRoom: boolean;
}

interface RoomStats {
  total: number;
  active: number;
  inactive: number;
  maintenance: number;
  featured: number;
  newRooms: number;
  booked: number;
  availableRooms: number;
  currency?: string;
}

/* ------------------------------------------------------------------ */
/*  Stat card                                                          */
/* ------------------------------------------------------------------ */

const StatCard = ({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: number;
  icon: LucideIcon;
  color?: string;
  bg?: string;
}) => (
  <motion.article
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3, ease: "easeOut" }}
    className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4"
  >
    <div className="min-w-0 flex-1">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--st-muted-ink)]">
        {title}
      </p>
      <p className="mt-2 font-serif text-2xl leading-none tabular-nums tracking-[-0.03em] text-[var(--st-forest-ink)]">
        {value}
      </p>
    </div>
    <span
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)]"
      aria-hidden="true"
    >
      <Icon size={16} />
    </span>
  </motion.article>
);

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function AdminRooms() {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [stats, setStats] = useState<RoomStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const formatPrice = (amount: number) =>
    formatCurrency(amount, stats?.currency || "USD");

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [roomsRes, statsRes] = await Promise.all([
        fetch("/api/admin/rooms", { cache: "no-store" }),
        fetch("/api/admin/rooms/stats", { cache: "no-store" }),
      ]);
      if (!roomsRes.ok || !statsRes.ok) {
        throw new Error("Unable to load the room inventory.");
      }
      const [roomsData, statsData] = await Promise.all([
        roomsRes.json(),
        statsRes.json(),
      ]);
      if (
        !Array.isArray(roomsData) ||
        !statsData ||
        typeof statsData !== "object"
      ) {
        throw new Error("The room inventory returned an invalid response.");
      }
      setRooms(roomsData);
      setStats(statsData);
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Unable to load the room inventory.";
      setError(message);
      console.error("Failed to fetch rooms data:", cause);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const task = window.setTimeout(() => void fetchData(), 0);
    return () => window.clearTimeout(task);
  }, []);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/rooms/${deleteTarget}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Unable to archive this room right now.");
        return;
      }
      setDeleteTarget(null);
      await fetchData();
    } catch {
      setError(
        "A network error prevented this room from being archived. Please retry."
      );
    } finally {
      setDeleting(false);
    }
  };

  const toggleStatus = async (
    id: string,
    field: "status" | "isFeatured" | "isNewRoom",
    value: Room["status"] | boolean
  ) => {
    setError("");
    try {
      const res = await fetch(`/api/admin/rooms/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || "Unable to update room settings.");
      }
      setRooms((prev) =>
        prev.map((room) =>
          room._id === id ? { ...room, [field]: value } : room
        )
      );
      await fetchData();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to update room settings."
      );
    }
  };

  const filteredRooms = rooms.filter(
    (room) =>
      (statusFilter === "all" || room.status === statusFilter) &&
      room.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const isFiltering = search.trim() !== "" || statusFilter !== "all";

  /* ---------- Initial loading ---------- */
  if (loading && rooms.length === 0 && !stats) return <AdminPageSkeleton />;

  /* ---------- Fatal error ---------- */
  if (error && rooms.length === 0 && !stats) {
    return (
      <DashboardEntryAnimation>
        <section
          className="mx-auto max-w-3xl rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 sm:p-8"
          role="alert"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
            Property / Rooms
          </p>
          <h1 className="mt-3 font-serif text-3xl tracking-[-0.04em] text-[var(--st-forest-ink)]">
            Room inventory unavailable
          </h1>
          <p className="mt-3 text-sm leading-6 text-[var(--st-muted-ink)]">
            {error}
          </p>
          <button
            type="button"
            onClick={() => void fetchData()}
            className="mt-5 rounded-full bg-[var(--st-action-primary-bg)] px-5 py-3 text-sm font-semibold text-[var(--st-action-primary-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
          >
            Try again
          </button>
        </section>
      </DashboardEntryAnimation>
    );
  }

  const deleteTargetRoom = deleteTarget
    ? rooms.find((r) => r._id === deleteTarget)
    : null;

  return (
    <>
      {(
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-route sola-page-rooms mx-auto w-full max-w-[1560px] space-y-4 px-2 py-3 sm:space-y-5 sm:px-5 sm:py-5 lg:px-8`}
        data-sola-screen="admin-rooms"
      >
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm text-[var(--st-forest-ink)]"
          >
            {error}{" "}
            <button
              type="button"
              onClick={() => void fetchData()}
              className="ml-2 font-semibold underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
            >
              Retry
            </button>
          </p>
        )}

        {/* Header */}
        <header className="admin-header flex flex-wrap items-end justify-between gap-4 border-b border-[var(--st-line)] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
              Property / Rooms
            </p>
            <h1 className="mt-2 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
              Room management
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-6 text-[var(--st-muted-ink)]">
              Manage your guesthouse rooms, availability and featured stays.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchData()}
              disabled={loading}
              aria-label="Refresh room inventory"
              className="grid h-10 w-10 place-items-center rounded-full border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => router.push("/admin/rooms/new")}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--st-action-primary-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--st-action-primary-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
            >
              <PlusCircle size={16} aria-hidden="true" />
              Add new room
            </button>
          </div>
        </header>

        {/* Stats */}
        {stats && (
          <section
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5"
            aria-label="Room inventory summary"
          >
            <StatCard title="Total rooms" value={stats.total} icon={Building} />
            <StatCard title="Active" value={stats.active} icon={BadgeCheck} />
            <StatCard title="Inactive" value={stats.inactive} icon={EyeOff} />
            <StatCard
              title="Maintenance"
              value={stats.maintenance}
              icon={Wrench}
            />
            <StatCard title="Featured" value={stats.featured} icon={Star} />
            <StatCard
              title="New rooms"
              value={stats.newRooms}
              icon={Sparkles}
            />
            <StatCard
              title="Booked now"
              value={stats.booked}
              icon={BedDouble}
            />
            <StatCard
              title="Available"
              value={stats.availableRooms}
              icon={TrendingUp}
            />
          </section>
        )}

{stats && <AdminAtAGlance
          title="Inventory health"
          description="Live room availability and readiness from the existing inventory summary endpoint."
          metrics={[]}
          breakdownTitle="Room readiness"
          breakdown={[
            { label: "Booked", value: stats.booked },
            { label: "Available", value: stats.availableRooms },
            { label: "Maintenance", value: stats.maintenance },
            { label: "Inactive", value: stats.inactive },
          ]}
        />}

                {/* Filters */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--st-muted-ink)]"
              aria-hidden="true"
            />
            <label htmlFor="room-search" className="sr-only">
              Search rooms
            </label>
            <input
              id="room-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search room name…"
              className="w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] py-2.5 pl-9 pr-10 text-sm text-[var(--st-forest-ink)] outline-none placeholder:text-[var(--st-muted-ink)] focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-[var(--st-muted-ink)] transition hover:bg-[var(--st-paper-muted)] hover:text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          <label htmlFor="room-status" className="sr-only">
            Filter room status
          </label>
          <select
            id="room-status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2.5 text-sm text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
          >
            <option value="all">All room statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="maintenance">Maintenance</option>
          </select>

          {isFiltering && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
              }}
              className="whitespace-nowrap rounded-full border border-[var(--st-line)] px-3 py-1.5 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Room cards */}
        {rooms.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--st-line)] bg-[var(--st-soft-surface)] px-6 py-16 text-center"
            role="status"
          >
            <BedDouble
              size={40}
              className="text-[var(--st-muted-ink)]"
              aria-hidden="true"
            />
            <p className="font-serif text-lg text-[var(--st-forest-ink)]">
              No rooms yet
            </p>
            <p className="max-w-sm text-sm text-[var(--st-muted-ink)]">
              Create your first room to start accepting reservations.
            </p>
            <button
              type="button"
              onClick={() => router.push("/admin/rooms/new")}
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-[var(--st-action-primary-bg)] px-4 py-2 text-xs font-semibold text-[var(--st-action-primary-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
            >
              <PlusCircle size={14} aria-hidden="true" />
              Add new room
            </button>
          </div>
        ) : filteredRooms.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--st-line)] bg-[var(--st-soft-surface)] px-6 py-16 text-center"
            role="status"
          >
            <Search
              size={36}
              className="text-[var(--st-muted-ink)]"
              aria-hidden="true"
            />
            <p className="font-serif text-lg text-[var(--st-forest-ink)]">
              No rooms match these filters
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
              }}
              className="mt-2 rounded-full border border-[var(--st-line)] px-4 py-1.5 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <ul
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
            role="list"
          >
            {filteredRooms.map((room) => (
              <li key={room._id}>
                <motion.article
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="group overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] shadow-sm transition-shadow hover:shadow-lg"
                >
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden">
                    <Image
                      src={room.image}
                      alt={room.name}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    <div className="absolute left-3 top-3 flex gap-1.5">
                      {room.isFeatured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--st-action-primary-bg)]/90 px-2 py-0.5 text-[10px] font-semibold text-[var(--st-action-primary-fg)] backdrop-blur-sm">
                          <Star size={10} aria-hidden="true" />
                          Featured
                        </span>
                      )}
                      {room.isNewRoom && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--st-volt-citron)]/95 px-2 py-0.5 text-[10px] font-semibold text-[var(--st-forest-ink)] backdrop-blur-sm">
                          <Sparkles size={10} aria-hidden="true" />
                          New
                        </span>
                      )}
                    </div>

                    <div className="absolute right-3 top-3">
                      <StatusBadge status={room.status} />
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4 sm:p-5">
                    <h3 className="truncate font-serif text-lg tracking-[-0.02em] text-[var(--st-forest-ink)]">
                      {room.name}
                    </h3>
                    <p className="mt-1 font-serif text-xl tabular-nums text-[var(--st-forest-ink)]">
                      {formatPrice(room.price)}
                      <span className="ml-1 text-sm font-normal text-[var(--st-muted-ink)]">
                        /night
                      </span>
                    </p>

                    {/* Inline controls */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <label className="sr-only" htmlFor={`status-${room._id}`}>
                        Room status for {room.name}
                      </label>
                      <select
                        id={`status-${room._id}`}
                        value={room.status}
                        onChange={(event) =>
                          void toggleStatus(
                            room._id,
                            "status",
                            event.target.value as Room["status"]
                          )
                        }
                        className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-2 py-1.5 text-xs text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="maintenance">Maintenance</option>
                      </select>

                      <button
                        type="button"
                        onClick={() =>
                          void toggleStatus(
                            room._id,
                            "isFeatured",
                            !room.isFeatured
                          )
                        }
                        aria-pressed={room.isFeatured}
                        className={[
                          "rounded-xl px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]",
                          room.isFeatured
                            ? "bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)]"
                            : "border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] hover:bg-[var(--st-paper-muted)]",
                        ].join(" ")}
                      >
                        <Star size={12} aria-hidden="true" className="inline mr-1" />
                        {room.isFeatured ? "Featured" : "Feature"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          void toggleStatus(
                            room._id,
                            "isNewRoom",
                            !room.isNewRoom
                          )
                        }
                        aria-pressed={room.isNewRoom}
                        className={[
                          "rounded-xl px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]",
                          room.isNewRoom
                            ? "bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)]"
                            : "border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] hover:bg-[var(--st-paper-muted)]",
                        ].join(" ")}
                      >
                        <Sparkles size={12} aria-hidden="true" className="inline mr-1" />
                        {room.isNewRoom ? "New" : "Mark new"}
                      </button>
                    </div>

                    {/* Footer actions */}
                    <div className="mt-4 flex items-center justify-between border-t border-[var(--st-line)] pt-3">
                      <button
                        type="button"
                        onClick={() =>
                          router.push(`/admin/rooms/${room._id}/edit`)
                        }
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--st-forest-ink)] transition hover:text-[var(--st-coral-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                      >
                        <Pencil size={15} aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(room._id)}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--st-coral-ink)] transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-coral-ink)]"
                      >
                        <Trash2 size={15} aria-hidden="true" />
                        Archive
                      </button>
                    </div>
                  </div>
                </motion.article>
              </li>
            ))}
          </ul>
        )}

        {/* Archive confirmation dialog */}
        <AnimatePresence>
          {deleteTarget && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
              role="presentation"
              onClick={() => setDeleteTarget(null)}
            >
              <motion.div
                initial={{ scale: 0.95, y: 16 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 16 }}
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="archive-dialog-title"
                aria-describedby="archive-dialog-description"
                className="w-full max-w-sm rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 shadow-xl"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="grid h-10 w-10 place-items-center rounded-full bg-[var(--st-clay-coral)]/15 text-[var(--st-coral-ink)]"
                    aria-hidden="true"
                  >
                    <AlertTriangle size={20} />
                  </span>
                  <h3
                    id="archive-dialog-title"
                    className="font-serif text-xl tracking-[-0.02em] text-[var(--st-forest-ink)]"
                  >
                    Archive room?
                  </h3>
                </div>
                <p
                  id="archive-dialog-description"
                  className="mt-4 text-sm leading-relaxed text-[var(--st-muted-ink)]"
                >
                  {deleteTargetRoom?.name
                    ? `"${deleteTargetRoom.name}" will be removed from guest availability.`
                    : "This room will be removed from guest availability."}{" "}
                  Its records are preserved.
                </p>
                <div className="mt-6 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(null)}
                    disabled={deleting}
                    className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-2 text-sm font-medium text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteConfirm()}
                    disabled={deleting}
                    className="rounded-xl bg-[var(--st-status-danger-bg)] border border-[var(--st-line)] px-4 py-2 text-sm font-semibold text-[var(--st-status-danger-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-coral-ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)] disabled:opacity-50"
                  >
                    {deleting ? "Archiving…" : "Archive"}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardEntryAnimation>
      )}
      <style jsx global>{`/* ==========================================================================
   STILL / SOLA — Room inventory page
   ========================================================================== */

.page[data-sola-screen="admin-rooms"] {
  min-width: 0;
  width: 100%;
  font-variant-numeric: tabular-nums;
  color: var(--st-forest-ink, #17211b);
}

.page[data-sola-screen="admin-rooms"] img {
  object-fit: cover;
}

.page[data-sola-screen="admin-rooms"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

.page[data-sola-screen="admin-rooms"] button,
.page[data-sola-screen="admin-rooms"] input,
.page[data-sola-screen="admin-rooms"] select {
  min-height: 42px;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page[data-sola-screen="admin-rooms"] {
  color: #f0f0e7;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-rooms"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}`}</style>
    </>
  );
}
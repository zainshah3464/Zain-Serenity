"use client";
import styles from "./page.module.css";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/formatCurrency";
import { motion } from "framer-motion";
import Image from "next/image";
import {
  Pencil,
  Trash2,
  Star,
  Sparkles,
  PlusCircle,
  Eye,
  EyeOff,
  Wrench,
  BedDouble,
  TrendingUp,
  BadgeCheck,
  Building,
  type LucideIcon,
} from "lucide-react";

// ---------- Types ----------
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

// ---------- Status config (Ocean themed - bright) ----------
const statusConfig = {
  active: { label: "Active", icon: Eye, bg: "bg-[var(--st-paper-muted)]", text: "text-[var(--st-clay-coral)]" },
  inactive: { label: "Inactive", icon: EyeOff, bg: "bg-[var(--st-paper-muted)]", text: "text-[var(--st-muted-ink)]" },
  maintenance: { label: "Maintenance", icon: Wrench, bg: "bg-amber-100", text: "text-amber-700" },
};

// ---------- Stat Card (Bright neutral shadow) ----------
const StatCard = ({ title, value, icon: Icon, color, bg }: { title: string; value: number; icon: LucideIcon; color: string; bg: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: "easeOut" }}
    whileHover={{ y: -3, boxShadow: "0 12px 24px rgba(0,0,0,0.1)" }}
    className="bg-[var(--st-soft-surface)]/90 backdrop-blur-xl border border-[var(--st-line)]/60 rounded-2xl p-4 sm:p-5 shadow-lg shadow-black/5 flex items-start justify-between"
  >
    <div className="min-w-0 flex-1">
      <p className="text-[11px] sm:text-xs font-semibold text-[var(--st-muted-ink)] uppercase tracking-widest">
        {title}
      </p>
      <p className="text-lg sm:text-2xl font-bold text-[var(--st-forest-ink)] mt-1">{value}</p>
    </div>
    <div className={`p-2 sm:p-2.5 rounded-2xl ${bg} ml-3 flex-shrink-0 shadow-inner`}>
      <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${color}`} />
    </div>
  </motion.div>
);

// ---------- Component ----------
export default function AdminRooms() {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [stats, setStats] = useState<RoomStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const formatPrice = (amount: number) => formatCurrency(amount, stats?.currency || "USD");

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [roomsRes, statsRes] = await Promise.all([
        fetch("/api/admin/rooms", { cache: "no-store" }),
        fetch("/api/admin/rooms/stats", { cache: "no-store" }),
      ]);
      if (!roomsRes.ok || !statsRes.ok) throw new Error("Unable to load the room inventory.");
      const [roomsData, statsData] = await Promise.all([roomsRes.json(), statsRes.json()]);
      if (!Array.isArray(roomsData) || !statsData || typeof statsData !== "object") throw new Error("The room inventory returned an invalid response.");
      setRooms(roomsData);
      setStats(statsData);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Unable to load the room inventory.";
      setError(message);
      console.error("Failed to fetch rooms data:", cause);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { const task = window.setTimeout(() => void fetchData(), 0); return () => window.clearTimeout(task); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Archive this room? It will be removed from guest availability while its records are preserved.")) return;
    setError("");
    try {
      const response = await fetch(`/api/admin/rooms/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Unable to archive this room right now.");
        return;
      }
      await fetchData();
    } catch {
      setError("A network error prevented this room from being archived. Please retry.");
    }
  };

  const toggleStatus = async (id: string, field: "status" | "isFeatured" | "isNewRoom", value: Room["status"] | boolean) => {
    setError("");
    try {
      const res = await fetch(`/api/admin/rooms/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || "Unable to update room settings.");
      setRooms((prev) => prev.map((room) => (room._id === id ? { ...room, [field]: value } : room)));
      await fetchData();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update room settings.");
    }
  };

  const filteredRooms = rooms.filter((room) => (statusFilter === "all" || room.status === statusFilter) && room.name.toLowerCase().includes(search.trim().toLowerCase()));

  // ---------- Room Management Loader (Bright, white, personalized) ----------
  if (loading) return <AdminPageSkeleton />;
  if (error && rooms.length === 0 && !stats) return (
    <section className="mx-auto max-w-3xl rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 sm:p-8" role="alert">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-clay-coral)]">PROPERTY / ROOMS</p>
      <h1 className="mt-3 text-3xl text-[var(--st-forest-ink)] font-serif tracking-[-0.04em]">Room inventory unavailable</h1>
      <p className="mt-3 text-sm leading-6 text-[var(--st-muted-ink)]">{error}</p>
      <button type="button" onClick={() => void fetchData()} className="mt-5 rounded-full bg-[var(--st-deep-forest)] px-5 py-3 text-sm font-semibold text-white">Try again</button>
    </section>
  );



  return (
    <div className={`${styles.page} admin-route sola-page-rooms mx-auto w-full !max-w-[1560px] space-y-8 !px-4 !py-7 sm:px-7 lg:px-10`} data-sola-screen="admin-rooms">
      {error && <p className="relative z-10 mx-auto mb-4 max-w-7xl rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">{error} <button type="button" onClick={() => void fetchData()} className="ml-2 font-semibold underline">Retry</button></p>}
      <div className="admin-content relative max-w-7xl mx-auto space-y-8 sm:space-y-10">
        {/* ---------- Header ---------- */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
          className="admin-header flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl sm:text-4xl font-normal tracking-tight text-[var(--st-forest-ink)] font-serif tracking-[-0.04em]">
              Room Management
            </h1>
            <p className="text-sm text-[var(--st-muted-ink)] mt-1 font-medium">Manage your guesthouse rooms</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => router.push("/admin/rooms/new")}
            className="flex items-center gap-2 bg-[var(--st-forest-ink)] hover:bg-[var(--st-forest-ink)] text-white px-5 py-3 rounded-2xl font-semibold shadow-lg shadow-slate-300/50 hover:shadow-xl transition self-start sm:self-auto"
          >
            <PlusCircle size={18} /> Add New Room
          </motion.button>
        </motion.div>


        {/* ---------- Stats ---------- */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="metric-grid grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4"
          >
            <StatCard title="Total Rooms" value={stats.total} icon={Building} color="text-[var(--st-muted-ink)]" bg="bg-[var(--st-warm-paper)]" />
            <StatCard title="Active" value={stats.active} icon={BadgeCheck} color="text-[var(--st-clay-coral)]" bg="bg-[var(--st-paper-muted)]" />
            <StatCard title="Inactive" value={stats.inactive} icon={EyeOff} color="text-[var(--st-muted-ink)]" bg="bg-[var(--st-paper-muted)]" />
            <StatCard title="Maintenance" value={stats.maintenance} icon={Wrench} color="text-amber-600" bg="bg-amber-50" />
            <StatCard title="Featured" value={stats.featured} icon={Star} color="text-yellow-600" bg="bg-yellow-50" />
            <StatCard title="New Rooms" value={stats.newRooms} icon={Sparkles} color="text-[var(--st-clay-coral)]" bg="bg-[var(--st-paper-muted)]" />
            <StatCard title="Booked Now" value={stats.booked} icon={BedDouble} color="text-purple-600" bg="bg-purple-50" />
            <StatCard title="Available" value={stats.availableRooms} icon={TrendingUp} color="text-emerald-600" bg="bg-emerald-50" />
          </motion.div>
        )}

        <div className="admin-toolbar flex flex-col gap-3 sm:flex-row">
          <input aria-label="Search rooms" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search room name…" className="min-w-0 flex-1 rounded-xl border border-[var(--st-line)] px-4 py-3 text-sm" />
          <select aria-label="Filter room status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="min-w-[180px] rounded-xl border border-[var(--st-line)] px-3 py-3 text-sm">
            <option value="all">All room statuses</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="maintenance">Maintenance</option>
          </select>
        </div>

        {/* ---------- Room Cards ---------- */}
        {rooms.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-center py-20 bg-[var(--st-soft-surface)]/90 backdrop-blur-xl border border-[var(--st-line)]/60 rounded-2xl shadow-lg shadow-black/5"
          >
            <BedDouble className="w-12 h-12 text-[var(--st-moss-mineral)] mx-auto mb-4" />
            <p className="text-[var(--st-muted-ink)] font-medium">No rooms yet. Create your first room!</p>
          </motion.div>
        ) : filteredRooms.length === 0 ? (
          <div className="admin-empty-state"><p>No rooms match these filters.</p><button type="button" onClick={() => { setSearch(""); setStatusFilter("all"); }} className="rounded-full border px-4 py-2 text-xs font-semibold">Clear filters</button></div>
        ) : (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
            }}
            className="admin-card-grid grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
          >
            {filteredRooms.map((room) => {
              const StatusIcon = statusConfig[room.status].icon;
              return (
                <motion.div
                  key={room._id}
                  variants={{
                    hidden: { opacity: 0, y: 30 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
                  }}
                  whileHover={{ y: -5 }}
                  className="admin-room-card sola-panel bg-[var(--st-soft-surface)]/90 backdrop-blur-xl border border-[var(--st-line)]/60 rounded-2xl overflow-hidden shadow-lg shadow-black/5 hover:shadow-2xl hover:shadow-slate-300/50 transition-all group"
                >
                  <div className="relative h-48 overflow-hidden">
                    <Image
                      src={room.image}
                      alt={room.name}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Fade overlay removed for clear image */}
                    <div className="absolute top-3 left-3 flex gap-1.5">
                      {room.isFeatured && (
                        <span className="flex items-center gap-1 bg-[var(--st-forest-ink)]/90 text-white text-[10px] sm:text-xs px-2 py-0.5 rounded-full backdrop-blur-sm shadow">
                          <Star size={10} className="sm:w-3 sm:h-3" /> Featured
                        </span>
                      )}
                      {room.isNewRoom && (
                        <span className="flex items-center gap-1 bg-[var(--st-forest-ink)]/90 text-white text-[10px] sm:text-xs px-2 py-0.5 rounded-full backdrop-blur-sm shadow">
                          <Sparkles size={10} className="sm:w-3 sm:h-3" /> New
                        </span>
                      )}
                    </div>
                    <div className="absolute top-3 right-3">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] sm:text-xs font-semibold px-2 py-0.5 rounded-full backdrop-blur-sm shadow ${statusConfig[room.status].bg} ${statusConfig[room.status].text}`}
                      >
                        <StatusIcon size={12} className="sm:w-3.5 sm:h-3.5" />
                        {statusConfig[room.status].label}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5">
                    <h3 className="font-bold text-lg text-[var(--st-forest-ink)] truncate">
                      {room.name}
                    </h3>
                    <p className="text-[var(--st-clay-coral)] font-bold text-xl mt-1">
                      {formatPrice(room.price)}
                      <span className="text-sm text-[var(--st-moss-mineral)] font-normal">/night</span>
                    </p>

                    <div className="flex flex-wrap gap-2 mt-4">
                      <select
                        value={room.status}
                        onChange={(e) =>
                          toggleStatus(room._id, "status", e.target.value as Room["status"])
                        }
                        className="bg-[var(--st-soft-surface)]/90 backdrop-blur border border-[var(--st-line)] text-[var(--st-forest-ink)] text-xs rounded-xl px-2 py-1.5 focus:ring-2 focus:ring-[var(--st-volt-citron)]/30 transition"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="maintenance">Maintenance</option>
                      </select>

                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() =>
                          toggleStatus(room._id, "isFeatured", !room.isFeatured)
                        }
                        className={`text-xs px-3 py-1.5 rounded-xl font-medium transition ${
                          room.isFeatured
                            ? "bg-[var(--st-forest-ink)] text-white shadow-md"
                            : "bg-[var(--st-paper-muted)] text-[var(--st-muted-ink)] hover:bg-[var(--st-paper-muted)]"
                        }`}
                      >
                        {room.isFeatured ? "★ Featured" : "Feature"}
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() =>
                          toggleStatus(room._id, "isNewRoom", !room.isNewRoom)
                        }
                        className={`text-xs px-3 py-1.5 rounded-xl font-medium transition ${
                          room.isNewRoom
                            ? "bg-[var(--st-forest-ink)] text-white shadow-md"
                            : "bg-[var(--st-paper-muted)] text-[var(--st-muted-ink)] hover:bg-[var(--st-paper-muted)]"
                        }`}
                      >
                        {room.isNewRoom ? "✨ New" : "Mark New"}
                      </motion.button>
                    </div>

                    <div className="flex justify-between items-center mt-5 pt-4 border-t border-[var(--st-line)]/50">
                      <button
                        onClick={() =>
                          router.push(`/admin/rooms/${room._id}/edit`)
                        }
                        className="flex items-center gap-1.5 text-sm text-[var(--st-clay-coral)] hover:text-[var(--st-clay-coral)] font-medium transition"
                      >
                        <Pencil size={16} /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(room._id)}
                        className="flex items-center gap-1.5 text-sm text-rose-500 hover:text-rose-600 font-medium transition"
                      >
                        <Trash2 size={16} /> Delete
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
}
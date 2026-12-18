"use client";
import styles from "./page.module.css";
import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import {
  Search,
  Trash2,
  UserCheck,
  UserX,
  Loader2,
  Users,
  UserPlus,
  Shield,
  BadgeCheck,
  AlertTriangle,
  RefreshCw,
  Filter,
  type LucideIcon,
} from "lucide-react";

interface UserStats { admins: number; customers: number; verified: number; unverified: number; newThisMonth: number; }

interface UserType {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "customer";
  isVerified: boolean;
  createdAt: string;
}

// Reusable Stat Card (neutral shadows)
const StatCard = ({
  title,
  value,
  icon: Icon,
  color,
  bg,
}: {
  title: string;
  value: number;
  icon: LucideIcon;
  color: string;
  bg: string;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: "easeOut" }}
    whileHover={{ y: -2, boxShadow: "0 12px 24px rgba(0,0,0,0.08)" }}
    className="bg-[var(--st-soft-surface)]/90 backdrop-blur-xl border border-[var(--st-line)]/60 rounded-2xl p-4 sm:p-5 shadow-md shadow-black/5 flex items-start justify-between active:scale-[0.98] transition-transform"
  >
    <div className="min-w-0 flex-1">
      <p className="text-xs sm:text-sm font-medium text-[var(--st-muted-ink)] uppercase tracking-wide">
        {title}
      </p>
      <p className="text-xl sm:text-2xl font-bold text-[var(--st-forest-ink)] mt-1">{value}</p>
    </div>
    <div className={`p-2.5 sm:p-3 rounded-2xl ${bg} ml-3 flex-shrink-0 shadow-inner`}>
      <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${color}`} />
    </div>
  </motion.div>
);

export default function AdminUsers() {
  const [users, setUsers] = useState<UserType[]>([]);
  const [usersPage, setUsersPage] = useState(1);
  const [usersPages, setUsersPages] = useState(1);
  const [usersTotal, setUsersTotal] = useState(0);
  const [serverStats, setServerStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [verifiedFilter, setVerifiedFilter] = useState("all");

  // Delete modal state
  const [deleteModal, setDeleteModal] = useState<{ user: UserType } | null>(null);
  const [confirmEmail, setConfirmEmail] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Fetch users
  const hasFetchedUsers = useRef(false);
  const fetchUsers = useCallback(async () => {
    if (!hasFetchedUsers.current) setLoading(true);
    setRefreshing(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(usersPage), limit: "50" });
      if (search.trim()) params.set("q", search.trim());
      if (roleFilter !== "all") params.set("role", roleFilter);
      if (verifiedFilter !== "all") params.set("verified", String(verifiedFilter === "verified"));
      const res = await fetch(`/api/admin/users?${params.toString()}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to load users.");
      setUsers(Array.isArray(data) ? data : Array.isArray(data.users) ? data.users : []);
      hasFetchedUsers.current = true;
      setUsersPages(data.pagination?.pages || 1);
      setUsersTotal(data.pagination?.total || 0);
      setServerStats(data.stats && typeof data.stats === "object" ? data.stats as UserStats : null);
      setLoading(false);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Unable to load guest accounts.";
      setError(message);
      console.error("Failed to fetch users:", cause);
      setLoading(false);
    } finally {
      setRefreshing(false);
    }
  }, [usersPage, search, roleFilter, verifiedFilter]);

  useEffect(() => {
    const task = window.setTimeout(() => void fetchUsers(), 0);
    return () => window.clearTimeout(task);
  }, [fetchUsers]);

  useEffect(() => { const task = window.setTimeout(() => setUsersPage(1), 0); return () => window.clearTimeout(task); }, [search, roleFilter, verifiedFilter]);

  // Account totals come from database-wide counts, not just the visible page.
  const stats = useMemo(() => {
    const total = usersTotal;
    const admins = serverStats?.admins ?? users.filter((u) => u.role === "admin").length;
    const customers = serverStats?.customers ?? users.filter((u) => u.role === "customer").length;
    const verified = serverStats?.verified ?? users.filter((u) => u.isVerified).length;
    const unverified = serverStats?.unverified ?? users.filter((u) => !u.isVerified).length;
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const newThisMonth = serverStats?.newThisMonth ?? users.filter((u) => new Date(u.createdAt) >= thisMonthStart).length;
    return { total, admins, customers, verified, unverified, newThisMonth };
  }, [users, usersTotal, serverStats]);

  // Filtered users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchSearch =
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase());
      const matchRole = roleFilter === "all" || u.role === roleFilter;
      const matchVerified =
        verifiedFilter === "all" ||
        (verifiedFilter === "verified" ? u.isVerified : !u.isVerified);
      return matchSearch && matchRole && matchVerified;
    });
  }, [users, search, roleFilter, verifiedFilter]);

  // Role changes are reflected only after the server confirms the update.
  const toggleRole = async (id: string, newRole: string) => {
    try {
      const response = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Unable to update this account role.");
      setError("");
      setUsers((prev) =>
        prev.map((u) => (u._id === id ? { ...u, role: newRole === "admin" ? "admin" : "customer" } : u))
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update this account role.");
    }
  };

  // Verification changes are reflected only after the server confirms the update.
  const toggleVerify = async (id: string, verified: boolean) => {
    try {
      const response = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isVerified: !verified }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Unable to update account verification.");
      setError("");
      setUsers((prev) =>
        prev.map((u) => u._id === id ? { ...u, isVerified: !verified } : u)
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update account verification.");
    }
  };

  // Delete user only after the server confirms the destructive operation.
  const handleDelete = async () => {
    if (!deleteModal) return;
    if (confirmEmail !== deleteModal.user.email) {
      setError("The confirmation email does not match this account.");
      return;
    }
    setDeleteLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/users/${deleteModal.user._id}`, { method: "DELETE" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Unable to delete this account.");
      setUsers((prev) => prev.filter((u) => u._id !== deleteModal.user._id));
      setDeleteModal(null);
      setConfirmEmail("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to delete this account.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const isFiltersActive =
    search !== "" || roleFilter !== "all" || verifiedFilter !== "all";

  if (loading) return <AdminPageSkeleton />;
  if (error && users.length === 0) return (
    <section className="mx-auto max-w-3xl rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 sm:p-8" role="alert">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-clay-coral)]">GUEST EXPERIENCE / ACCOUNTS</p>
      <h1 className="mt-3 text-3xl text-[var(--st-forest-ink)] font-serif tracking-[-0.04em]">Guest accounts unavailable</h1>
      <p className="mt-3 text-sm leading-6 text-[var(--st-muted-ink)]">{error}</p>
      <button type="button" onClick={() => void fetchUsers()} className="mt-5 rounded-full bg-[var(--st-deep-forest)] px-5 py-3 text-sm font-semibold text-white">Try again</button>
    </section>
  );

  // ---------- White Personalized Loader for Users ----------


  return (
    <div className={`${styles.page} admin-route sola-page-users mx-auto w-full !max-w-[1480px] space-y-8 !px-4 !py-7 sm:px-7 lg:px-10`} data-sola-screen="admin-users">
      {error && <p className="relative z-10 mx-auto mb-4 max-w-7xl rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">{error} <button type="button" onClick={() => void fetchUsers()} className="ml-2 font-semibold underline">Retry</button></p>}
      {/* Subtle decorative blobs (very light) */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-[var(--st-paper-muted)]/30 rounded-full blur-3xl -translate-x-1/3 -translate-y-1/3 pointer-events-none" />
      <div className="absolute top-40 right-0 w-96 h-96 bg-[var(--st-paper-muted)]/30 rounded-full blur-3xl translate-x-1/3 pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-blue-100/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* Header & Refresh */}
        <header className="admin-header flex items-center justify-between gap-3">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-2xl sm:text-3xl font-normal tracking-tight text-[var(--st-forest-ink)] font-serif tracking-[-0.04em]">
              Users
            </h1>
            <p className="text-sm text-[var(--st-muted-ink)] mt-1 font-medium">Manage your community</p>
          </motion.div>
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={fetchUsers}
              disabled={refreshing}
              className="p-2.5 bg-[var(--st-soft-surface)]/90 backdrop-blur border border-[var(--st-line)] rounded-2xl text-[var(--st-clay-coral)] shadow-sm hover:shadow-md transition disabled:opacity-60 active:bg-[var(--st-paper-muted)]"
              title="Refresh"
            >
              <RefreshCw size={18} className={`${refreshing ? "animate-spin" : ""}`} />
            </motion.button>
          </div>
        </header>


        {/* Stats Cards */}
        <div className="metric-grid grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-4">
          <StatCard title="Total Users" value={stats.total} icon={Users} color="text-[var(--st-muted-ink)]" bg="bg-[var(--st-warm-paper)]" />
          <StatCard title="New This Month" value={stats.newThisMonth} icon={UserPlus} color="text-[var(--st-clay-coral)]" bg="bg-[var(--st-paper-muted)]" />
          <StatCard title="Admins" value={stats.admins} icon={Shield} color="text-purple-600" bg="bg-purple-50" />
          <StatCard title="Customers" value={stats.customers} icon={Users} color="text-[var(--st-clay-coral)]" bg="bg-[var(--st-paper-muted)]" />
          <StatCard title="Verified" value={stats.verified} icon={BadgeCheck} color="text-emerald-600" bg="bg-emerald-50" />
          <StatCard title="Unverified" value={stats.unverified} icon={AlertTriangle} color="text-rose-600" bg="bg-rose-50" />
        </div>

        {/* Filters - Mobile version */}
        <div className="sm:hidden">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[var(--st-soft-surface)]/90 backdrop-blur-xl border border-[var(--st-line)]/60 rounded-2xl p-3 shadow-md shadow-black/5 space-y-3"
          >
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--st-moss-mineral)] w-4 h-4" />
              <input
                type="text"
                placeholder="Search name or email..."
                className="w-full pl-9 pr-4 py-3 bg-[var(--st-soft-surface)] border border-[var(--st-line)] rounded-2xl text-base text-[var(--st-forest-ink)] placeholder-slate-400 focus:outline-none focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/30 transition"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-2 bg-[var(--st-soft-surface)] border border-[var(--st-line)] rounded-2xl px-3 py-3 min-h-[44px] active:bg-[var(--st-paper-muted)] transition">
                <Filter size={16} className="text-[var(--st-clay-coral)] shrink-0" />
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="bg-transparent text-sm text-[var(--st-forest-ink)] outline-none cursor-pointer w-full min-w-0"
                >
                  <option value="all">All Roles</option>
                  <option value="admin">Admin</option>
                  <option value="customer">Customer</option>
                </select>
              </div>

              <div className="flex items-center gap-2 bg-[var(--st-soft-surface)] border border-[var(--st-line)] rounded-2xl px-3 py-3 min-h-[44px] active:bg-[var(--st-paper-muted)] transition">
                <Filter size={16} className="text-[var(--st-clay-coral)] shrink-0" />
                <select
                  value={verifiedFilter}
                  onChange={(e) => setVerifiedFilter(e.target.value)}
                  className="bg-transparent text-sm text-[var(--st-forest-ink)] outline-none cursor-pointer w-full min-w-0"
                >
                  <option value="all">All Verification</option>
                  <option value="verified">Verified</option>
                  <option value="unverified">Unverified</option>
                </select>
              </div>
            </div>

            {isFiltersActive && (
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setSearch("");
                    setRoleFilter("all");
                    setVerifiedFilter("all");
                  }}
                  className="text-xs font-medium text-[var(--st-clay-coral)] hover:underline active:text-[var(--st-forest-ink)]"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </motion.div>
        </div>

        {/* Filters - Desktop version */}
        <div className="hidden sm:block">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row flex-wrap gap-3 bg-[var(--st-soft-surface)]/90 backdrop-blur-xl border border-[var(--st-line)]/60 rounded-2xl p-4 shadow-md shadow-black/5"
          >
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--st-moss-mineral)] w-4 h-4" />
              <input
                type="text"
                placeholder="Search name or email..."
                className="w-full pl-9 pr-4 py-2.5 bg-[var(--st-soft-surface)] border border-[var(--st-line)] rounded-2xl text-sm text-[var(--st-forest-ink)] placeholder-slate-400 focus:outline-none focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/30 transition"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Filter size={16} className="text-[var(--st-clay-coral)]" />
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="bg-[var(--st-soft-surface)] border border-[var(--st-line)] text-[var(--st-forest-ink)] px-3 py-2.5 rounded-2xl focus:ring-2 focus:ring-[var(--st-volt-citron)]/30 outline-none cursor-pointer"
              >
                <option value="all">All Roles</option>
                <option value="admin">Admin</option>
                <option value="customer">Customer</option>
              </select>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Filter size={16} className="text-[var(--st-clay-coral)]" />
              <select
                value={verifiedFilter}
                onChange={(e) => setVerifiedFilter(e.target.value)}
                className="bg-[var(--st-soft-surface)] border border-[var(--st-line)] text-[var(--st-forest-ink)] px-3 py-2.5 rounded-2xl focus:ring-2 focus:ring-[var(--st-volt-citron)]/30 outline-none cursor-pointer"
              >
                <option value="all">All Verification</option>
                <option value="verified">Verified</option>
                <option value="unverified">Unverified</option>
              </select>
            </div>

            {isFiltersActive && (
              <div className="flex items-center">
                <button
                  onClick={() => {
                    setSearch("");
                    setRoleFilter("all");
                    setVerifiedFilter("all");
                  }}
                  className="text-xs text-[var(--st-clay-coral)] hover:underline whitespace-nowrap font-medium"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </motion.div>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto rounded-2xl border border-[var(--st-line)]/60 bg-[var(--st-soft-surface)]/90 backdrop-blur-xl shadow-md shadow-black/5">
          <table className="min-w-full text-sm">
            <thead className="bg-gradient-to-r from-[var(--st-paper-muted)] to-[var(--st-paper-muted)] text-[var(--st-muted-ink)] uppercase text-xs tracking-wider">
              <tr>
                <th className="py-4 px-5 text-left font-semibold">Name</th>
                <th className="py-4 px-5 text-left font-semibold">Email</th>
                <th className="py-4 px-5 text-left font-semibold">Role</th>
                <th className="py-4 px-5 text-left font-semibold">Verified</th>
                <th className="py-4 px-5 text-left font-semibold">Joined</th>
                <th className="py-4 px-5 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/40">
              <AnimatePresence>
                {filteredUsers.map((user, index) => (
                  <motion.tr
                    key={user._id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: index * 0.02, duration: 0.25 }}
                    className="hover:bg-[var(--st-paper-muted)]/30 active:bg-[var(--st-paper-muted)]/50 transition-colors group"
                  >
                    <td className="py-4 px-5 font-medium text-[var(--st-forest-ink)] whitespace-nowrap text-sm">
                      {user.name}
                    </td>
                    <td className="py-4 px-5 text-[var(--st-muted-ink)] whitespace-nowrap text-sm">
                      {user.email}
                    </td>
                    <td className="py-4 px-5">
                      <select
                        value={user.role}
                        onChange={(e) => toggleRole(user._id, e.target.value)}
                        className="bg-[var(--st-soft-surface)] border border-[var(--st-line)] text-[var(--st-forest-ink)] text-xs rounded-xl px-2 py-1.5 focus:ring-2 focus:ring-[var(--st-volt-citron)]/30 outline-none cursor-pointer active:bg-[var(--st-paper-muted)]"
                      >
                        <option value="customer">Customer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="py-4 px-5">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => toggleVerify(user._id, user.isVerified)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition active:scale-95 ${
                          user.isVerified
                            ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                            : "bg-rose-100 text-rose-700 border border-rose-200"
                        }`}
                      >
                        {user.isVerified ? <UserCheck size={14} /> : <UserX size={14} />}
                        {user.isVerified ? "Yes" : "No"}
                      </motion.button>
                    </td>
                    <td className="py-4 px-5 text-[var(--st-muted-ink)] text-xs whitespace-nowrap">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-5 text-center">
                      <motion.button
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setDeleteModal({ user })}
                        className="text-[var(--st-moss-mineral)] hover:text-red-500 transition p-1 rounded-lg hover:bg-rose-50 active:bg-rose-100"
                      >
                        <Trash2 size={18} />
                      </motion.button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          {filteredUsers.length === 0 && (
            <div className="text-center py-16 text-[var(--st-muted-ink)]">
              No users match your filters.
              <button
                onClick={() => {
                  setSearch("");
                  setRoleFilter("all");
                  setVerifiedFilter("all");
                }}
                className="text-[var(--st-clay-coral)] underline ml-2 hover:text-[var(--st-forest-ink)]"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {usersPages > 1 && <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--st-line)] px-5 py-4 sm:flex-row"><p className="text-xs text-[var(--st-muted-ink)]">Page {usersPage} of {usersPages} · {usersTotal} users</p><div className="flex gap-2"><button type="button" disabled={usersPage <= 1} onClick={() => setUsersPage(page => Math.max(1, page - 1))} className="rounded-lg border border-[var(--st-line)] px-3 py-2 text-xs font-semibold text-[var(--st-forest-ink)] disabled:opacity-40">Previous</button><button type="button" disabled={usersPage >= usersPages} onClick={() => setUsersPage(page => Math.min(usersPages, page + 1))} className="rounded-lg border border-[var(--st-line)] px-3 py-2 text-xs font-semibold text-[var(--st-forest-ink)] disabled:opacity-40">Next</button></div></div>}

        {/* Delete Confirmation Modal */}
        <AnimatePresence>
          {deleteModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={() => setDeleteModal(null)}
              />
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="relative bg-[var(--st-soft-surface)] rounded-2xl shadow-2xl w-full max-w-md p-6 z-10 border border-[var(--st-line)]/60"
              >
                <h3 className="text-xl font-bold text-[var(--st-forest-ink)] mb-2">
                  Confirm Deletion
                </h3>
                <p className="text-sm text-[var(--st-muted-ink)] mb-4">
                  This action is permanent. Please type{" "}
                  <span className="font-semibold text-[var(--st-forest-ink)] break-all">
                    {deleteModal.user.email}
                  </span>{" "}
                  to confirm.
                </p>
                <input
                  type="email"
                  value={confirmEmail}
                  onChange={(e) => setConfirmEmail(e.target.value)}
                  placeholder="Type user email..."
                  className="w-full px-4 py-2.5 border border-[var(--st-line)] rounded-2xl text-sm focus:ring-2 focus:ring-[var(--st-volt-citron)]/30 outline-none transition mb-4"
                  autoFocus
                />
                <div className="flex justify-end gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setDeleteModal(null)}
                    className="px-4 py-2 rounded-xl bg-[var(--st-paper-muted)] text-[var(--st-forest-ink)] text-sm font-medium hover:bg-[var(--st-paper-muted)] transition active:bg-slate-300"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleDelete}
                    disabled={confirmEmail !== deleteModal.user.email || deleteLoading}
                    className={`px-4 py-2 rounded-xl text-sm font-medium text-white transition ${
                      confirmEmail === deleteModal.user.email
                        ? "bg-red-500 hover:bg-red-600 active:bg-red-700"
                        : "bg-red-300 cursor-not-allowed"
                    }`}
                  >
                    {deleteLoading ? (
                      <Loader2 size={16} className="animate-spin inline" />
                    ) : (
                      "Delete User"
                    )}
                  </motion.button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
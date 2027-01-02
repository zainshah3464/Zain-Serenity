"use client";

import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import DashboardEntryAnimation from "@/components/admin/DashboardEntryAnimation";
import AdminAtAGlance from "@/components/admin/AdminAtAGlance";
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
  X,
  type LucideIcon,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface UserStats {
  admins: number;
  customers: number;
  verified: number;
  unverified: number;
  newThisMonth: number;
}

interface UserType {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "customer";
  isVerified: boolean;
  createdAt: string;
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
}) => (
  <motion.article
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3, ease: "easeOut" }}
    className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4 max-[400px]:flex-col max-[400px]:gap-2 max-[400px]:p-3"
  >
    <div className="min-w-0 flex-1 max-[400px]:w-full">
      <p
        className="still-stat-label text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--st-muted-ink)] max-[400px]:text-[9px] max-[400px]:tracking-[0.12em]"
        style={{ overflowWrap: "normal", wordBreak: "normal", hyphens: "none" }}
      >
        {title}
      </p>
      <p className="mt-2 font-serif text-2xl leading-none tabular-nums tracking-[-0.03em] text-[var(--st-forest-ink)] max-[400px]:text-xl">
        {value}
      </p>
    </div>
    <span
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--st-action-primary-bg)] text-[var(--st-action-primary-fg)] max-[400px]:h-8 max-[400px]:w-8"
      aria-hidden="true"
    >
      <Icon size={16} />
    </span>
  </motion.article>
);

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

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

  const deleteDialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  /* ---------- Fetch ---------- */
  const hasFetchedUsers = useRef(false);
  const fetchUsers = useCallback(async () => {
    if (!hasFetchedUsers.current) setLoading(true);
    setRefreshing(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(usersPage),
        limit: "50",
      });
      if (search.trim()) params.set("q", search.trim());
      if (roleFilter !== "all") params.set("role", roleFilter);
      if (verifiedFilter !== "all") {
        params.set("verified", String(verifiedFilter === "verified"));
      }
      const res = await fetch(`/api/admin/users?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to load users.");
      setUsers(
        Array.isArray(data)
          ? data
          : Array.isArray(data.users)
            ? data.users
            : []
      );
      hasFetchedUsers.current = true;
      setUsersPages(data.pagination?.pages || 1);
      setUsersTotal(data.pagination?.total || 0);
      setServerStats(
        data.stats && typeof data.stats === "object"
          ? (data.stats as UserStats)
          : null
      );
      setLoading(false);
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Unable to load guest accounts.";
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

  useEffect(() => {
    const task = window.setTimeout(() => setUsersPage(1), 0);
    return () => window.clearTimeout(task);
  }, [search, roleFilter, verifiedFilter]);

  /* ---------- Delete dialog lifecycle ---------- */
  useEffect(() => {
    if (!deleteModal) return;

    previousFocusRef.current = document.activeElement as HTMLElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !deleteLoading) {
        setDeleteModal(null);
        setConfirmEmail("");
        return;
      }
      if (event.key !== "Tab") return;

      const root = deleteDialogRef.current;
      if (!root) return;
      const focusables = root.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    // Focus the confirm input on open
    const timer = window.setTimeout(() => {
      deleteDialogRef.current
        ?.querySelector<HTMLInputElement>("input")
        ?.focus();
    }, 0);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(timer);
      previousFocusRef.current?.focus?.();
    };
  }, [deleteModal, deleteLoading]);

  /* ---------- Account totals ---------- */
  const stats = useMemo(() => {
    const total = usersTotal;
    const admins =
      serverStats?.admins ?? users.filter((u) => u.role === "admin").length;
    const customers =
      serverStats?.customers ??
      users.filter((u) => u.role === "customer").length;
    const verified =
      serverStats?.verified ?? users.filter((u) => u.isVerified).length;
    const unverified =
      serverStats?.unverified ?? users.filter((u) => !u.isVerified).length;
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const newThisMonth =
      serverStats?.newThisMonth ??
      users.filter((u) => new Date(u.createdAt) >= thisMonthStart).length;
    return { total, admins, customers, verified, unverified, newThisMonth };
  }, [users, usersTotal, serverStats]);

  /* ---------- Filtered list ---------- */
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

  /* ---------- Mutations ---------- */
  const toggleRole = async (id: string, newRole: string) => {
    try {
      const response = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Unable to update this account role.");
      }
      setError("");
      setUsers((prev) =>
        prev.map((u) =>
          u._id === id
            ? { ...u, role: newRole === "admin" ? "admin" : "customer" }
            : u
        )
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to update this account role."
      );
    }
  };

  const toggleVerify = async (id: string, verified: boolean) => {
    try {
      const response = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isVerified: !verified }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          data.error || "Unable to update account verification."
        );
      }
      setError("");
      setUsers((prev) =>
        prev.map((u) => (u._id === id ? { ...u, isVerified: !verified } : u))
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to update account verification."
      );
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    if (confirmEmail !== deleteModal.user.email) {
      setError("The confirmation email does not match this account.");
      return;
    }
    setDeleteLoading(true);
    setError("");
    try {
      const response = await fetch(
        `/api/admin/users/${deleteModal.user._id}`,
        { method: "DELETE" }
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Unable to delete this account.");
      }
      setUsers((prev) => prev.filter((u) => u._id !== deleteModal.user._id));
      setDeleteModal(null);
      setConfirmEmail("");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to delete this account."
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  const clearAllFilters = () => {
    setSearch("");
    setRoleFilter("all");
    setVerifiedFilter("all");
  };

  const isFiltersActive =
    search !== "" || roleFilter !== "all" || verifiedFilter !== "all";

  /* ---------- Initial loading ---------- */
  if (loading && users.length === 0) return <AdminPageSkeleton />;

  /* ---------- Fatal error ---------- */
  if (error && users.length === 0) {
    return (
      <DashboardEntryAnimation>
        <section
          className="mx-auto max-w-3xl rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 sm:p-8"
          role="alert"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--st-coral-ink)]">
            Guest experience / Accounts
          </p>
          <h1 className="mt-3 font-serif text-3xl tracking-[-0.04em] text-[var(--st-forest-ink)]">
            Guest accounts unavailable
          </h1>
          <p className="mt-3 text-sm leading-6 text-[var(--st-muted-ink)]">
            {error}
          </p>
          <button
            type="button"
            onClick={() => void fetchUsers()}
            className="mt-5 rounded-full bg-[var(--st-action-primary-bg)] px-5 py-3 text-sm font-semibold text-[var(--st-action-primary-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)]"
          >
            Try again
          </button>
        </section>
      </DashboardEntryAnimation>
    );
  }

  return (
    <>
      {(
    <DashboardEntryAnimation>
      <div
        className={`page min-w-0 isolate admin-route sola-page-users mx-auto w-full max-w-[1480px] space-y-4 px-2 py-3 sm:space-y-5 sm:px-5 sm:py-5 lg:px-8`}
        data-sola-screen="admin-users"
      >
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-[var(--st-clay-coral)]/30 bg-[var(--st-clay-coral)]/10 px-4 py-3 text-sm text-[var(--st-forest-ink)]"
          >
            {error}{" "}
            <button
              type="button"
              onClick={() => void fetchUsers()}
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
              Guest experience / Accounts
            </p>
            <h1 className="mt-2 font-serif text-[clamp(2rem,3.5vw,3rem)] leading-tight tracking-[-0.04em] text-[var(--st-forest-ink)]">
              Users
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-6 text-[var(--st-muted-ink)]">
              Manage roles, verification and account access for everyone on
              the property.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchUsers()}
            disabled={refreshing}
            aria-label="Refresh guest accounts"
            className="grid h-10 w-10 place-items-center rounded-full border border-[var(--st-line)] bg-[var(--st-soft-surface)] text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
              aria-hidden="true"
            />
          </button>
        </header>

        {/* Stats */}
        <section
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
          aria-label="Account summary"
        >
          <StatCard title="Total users" value={stats.total} icon={Users} />
          <StatCard
            title="New this month"
            value={stats.newThisMonth}
            icon={UserPlus}
          />
          <StatCard title="Admins" value={stats.admins} icon={Shield} />
          <StatCard title="Customers" value={stats.customers} icon={Users} />
          <StatCard
            title="Verified"
            value={stats.verified}
            icon={BadgeCheck}
          />
          <StatCard
            title="Unverified"
            value={stats.unverified}
            icon={AlertTriangle}
          />
        </section>

<AdminAtAGlance
          title="Account health"
          description="Account totals use the server summary; verification and access mix stay visible beside the user list."
          metrics={[]}
          breakdownTitle="Account access mix"
          breakdown={[
            { label: "Customers", value: stats.customers },
            { label: "Administrators", value: stats.admins },

          ]}
        />

                {/* Unified filters */}
        <section
          className="rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-4"
          aria-label="Account filters"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
            {/* Search */}
            <div className="relative w-full min-w-0 lg:flex-1 lg:min-w-[240px]">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--st-muted-ink)]"
                aria-hidden="true"
              />
              <label htmlFor="user-search" className="sr-only">
                Search users
              </label>
              <input
                id="user-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or email…"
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

            {/* Role + verification */}
            <div className="grid w-full min-w-0 grid-cols-1 gap-2 min-[480px]:grid-cols-2 lg:flex lg:w-auto lg:gap-2">
              <div className="flex items-center gap-2 rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2">
                <Filter
                  size={14}
                  className="shrink-0 text-[var(--st-coral-ink)]"
                  aria-hidden="true"
                />
                <label htmlFor="user-role" className="sr-only">
                  Filter by role
                </label>
                <select
                  id="user-role"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="w-full min-w-[120px] bg-transparent text-sm text-[var(--st-forest-ink)] outline-none focus-visible:outline-none"
                >
                  <option value="all">All roles</option>
                  <option value="admin">Admin</option>
                  <option value="customer">Customer</option>
                </select>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2">
                <Filter
                  size={14}
                  className="shrink-0 text-[var(--st-coral-ink)]"
                  aria-hidden="true"
                />
                <label htmlFor="user-verified" className="sr-only">
                  Filter by verification
                </label>
                <select
                  id="user-verified"
                  value={verifiedFilter}
                  onChange={(e) => setVerifiedFilter(e.target.value)}
                  className="w-full min-w-[120px] bg-transparent text-sm text-[var(--st-forest-ink)] outline-none focus-visible:outline-none"
                >
                  <option value="all">All verification</option>
                  <option value="verified">Verified</option>
                  <option value="unverified">Unverified</option>
                </select>
              </div>
            </div>

            {isFiltersActive && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="whitespace-nowrap rounded-full border border-[var(--st-line)] px-3 py-1.5 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] sm:ml-auto"
              >
                Clear all filters
              </button>
            )}
          </div>
        </section>

        {/* Table */}
        {filteredUsers.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--st-line)] bg-[var(--st-soft-surface)] px-6 py-16 text-center"
            role="status"
          >
            <Users
              size={36}
              className="text-[var(--st-muted-ink)]"
              aria-hidden="true"
            />
            <p className="font-serif text-lg text-[var(--st-forest-ink)]">
              {isFiltersActive
                ? "No users match your filters"
                : "No user accounts yet"}
            </p>
            <p className="max-w-sm text-sm text-[var(--st-muted-ink)]">
              {isFiltersActive
                ? "Try adjusting the filters, or clear them to see everyone."
                : "Registered guests will appear here once they create an account."}
            </p>
            {isFiltersActive && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-2 rounded-full border border-[var(--st-line)] px-4 py-1.5 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <section
            className={`tablePanel min-w-0 isolate overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)]`}
            aria-labelledby="users-table-heading"
          >
            <div className="tableScroll min-w-0 isolate">
              <table className={`usersTable min-w-0 isolate min-w-[820px] w-full text-sm`}>
                <caption className="sr-only">
                  User accounts with name, email, role, verification, joined
                  date and actions.
                </caption>
                <thead>
                  <tr className="border-b border-[var(--st-line)] bg-[var(--st-paper-muted)] text-[11px] uppercase tracking-wide text-[var(--st-muted-ink)]">
                    <th scope="col" className="px-5 py-3 text-left font-semibold">
                      Name
                    </th>
                    <th scope="col" className="px-5 py-3 text-left font-semibold">
                      Email
                    </th>
                    <th scope="col" className="px-5 py-3 text-left font-semibold">
                      Role
                    </th>
                    <th scope="col" className="px-5 py-3 text-left font-semibold">
                      Verified
                    </th>
                    <th scope="col" className="px-5 py-3 text-left font-semibold">
                      Joined
                    </th>
                    <th scope="col" className="px-5 py-3 text-center font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr
                      key={user._id}
                      className="border-b border-[var(--st-line)] transition-colors last:border-b-0 hover:bg-[var(--st-paper-muted)]/40"
                    >
                      <td className="whitespace-nowrap px-5 py-3 text-sm font-medium text-[var(--st-forest-ink)]">
                        {user.name}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-sm text-[var(--st-muted-ink)]">
                        {user.email}
                      </td>
                      <td className="px-5 py-3">
                        <label
                          htmlFor={`role-${user._id}`}
                          className="sr-only"
                        >
                          Role for {user.name}
                        </label>
                        <select
                          id={`role-${user._id}`}
                          value={user.role}
                          onChange={(e) =>
                            void toggleRole(user._id, e.target.value)
                          }
                          className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-2 py-1.5 text-xs text-[var(--st-forest-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                        >
                          <option value="customer">Customer</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            void toggleVerify(user._id, user.isVerified)
                          }
                          aria-pressed={user.isVerified}
                          aria-label={
                            user.isVerified
                              ? `Mark ${user.name} as unverified`
                              : `Mark ${user.name} as verified`
                          }
                          className={[
                            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]",
                            user.isVerified
                              ? "bg-[var(--st-volt-citron)]/40 text-[var(--st-forest-ink)]"
                              : "bg-[var(--st-clay-coral)]/15 text-[var(--st-coral-ink)]",
                          ].join(" ")}
                        >
                          {user.isVerified ? (
                            <UserCheck size={13} aria-hidden="true" />
                          ) : (
                            <UserX size={13} aria-hidden="true" />
                          )}
                          {user.isVerified ? "Verified" : "Unverified"}
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-xs text-[var(--st-muted-ink)]">
                        <time dateTime={user.createdAt}>
                          {new Date(user.createdAt).toLocaleDateString()}
                        </time>
                      </td>
                      <td className="px-5 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => setDeleteModal({ user })}
                          aria-label={`Delete ${user.name}`}
                          className="grid h-8 w-8 place-items-center rounded-full text-[var(--st-coral-ink)] transition hover:bg-[var(--st-clay-coral)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-coral-ink)]"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {usersPages > 1 && (
              <footer className="flex flex-col items-center justify-between gap-3 border-t border-[var(--st-line)] px-5 py-4 sm:flex-row">
                <p className="text-xs text-[var(--st-muted-ink)]">
                  Page{" "}
                  <span className="font-semibold text-[var(--st-forest-ink)]">
                    {usersPage}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-[var(--st-forest-ink)]">
                    {usersPages}
                  </span>{" "}
                  · {usersTotal.toLocaleString()} users
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={usersPage <= 1}
                    onClick={() =>
                      setUsersPage((page) => Math.max(1, page - 1))
                    }
                    className="rounded-lg border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={usersPage >= usersPages}
                    onClick={() =>
                      setUsersPage((page) => Math.min(usersPages, page + 1))
                    }
                    className="rounded-lg border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-3 py-2 text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </footer>
            )}
          </section>
        )}

        {/* Delete confirmation dialog */}
        <AnimatePresence>
          {deleteModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              role="presentation"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={() => {
                  if (deleteLoading) return;
                  setDeleteModal(null);
                  setConfirmEmail("");
                }}
                aria-hidden="true"
              />

              <motion.div
                ref={deleteDialogRef}
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 20 }}
                transition={{ type: "spring", damping: 26, stiffness: 320 }}
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-user-dialog-title"
                aria-describedby="delete-user-dialog-description"
                className="relative w-full max-w-md rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] p-6 shadow-2xl"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="grid h-10 w-10 place-items-center rounded-full bg-[var(--st-clay-coral)]/15 text-[var(--st-coral-ink)]"
                    aria-hidden="true"
                  >
                    <AlertTriangle size={20} />
                  </span>
                  <h2
                    id="delete-user-dialog-title"
                    className="font-serif text-xl tracking-[-0.02em] text-[var(--st-forest-ink)]"
                  >
                    Delete account?
                  </h2>
                </div>

                <p
                  id="delete-user-dialog-description"
                  className="mt-4 text-sm leading-relaxed text-[var(--st-muted-ink)]"
                >
                  This action is permanent. To confirm, type{" "}
                  <span className="break-all font-semibold text-[var(--st-forest-ink)]">
                    {deleteModal.user.email}
                  </span>{" "}
                  below.
                </p>

                <label htmlFor="confirm-email" className="sr-only">
                  Confirmation email
                </label>
                <input
                  id="confirm-email"
                  type="email"
                  value={confirmEmail}
                  onChange={(e) => setConfirmEmail(e.target.value)}
                  placeholder="Type user email…"
                  autoComplete="off"
                  disabled={deleteLoading}
                  className="mt-3 w-full rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-2.5 text-sm text-[var(--st-forest-ink)] outline-none placeholder:text-[var(--st-muted-ink)] focus:border-[var(--st-forest-ink)] focus:ring-2 focus:ring-[var(--st-volt-citron)]/40 disabled:opacity-50"
                />

                <div className="mt-6 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteModal(null);
                      setConfirmEmail("");
                    }}
                    disabled={deleteLoading}
                    className="rounded-xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-4 py-2 text-sm font-medium text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete()}
                    disabled={
                      confirmEmail !== deleteModal.user.email || deleteLoading
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--st-status-danger-bg)] border border-[var(--st-line)] px-4 py-2 text-sm font-semibold text-[var(--st-status-danger-fg)] transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-coral-ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--st-soft-surface)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deleteLoading && (
                      <Loader2
                        size={14}
                        className="animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    {deleteLoading ? "Deleting…" : "Delete user"}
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
   STILL / SOLA — Users page
   ========================================================================== */

.page[data-sola-screen="admin-users"] {
  min-width: 0;
  width: 100%;
  font-variant-numeric: tabular-nums;
  color: var(--st-forest-ink, #17211b);
}

.page[data-sola-screen="admin-users"] :focus-visible {
  outline: 2px solid var(--st-volt-citron, #d9fb62);
  outline-offset: 2px;
}

.page[data-sola-screen="admin-users"] button,
.page[data-sola-screen="admin-users"] input,
.page[data-sola-screen="admin-users"] select {
  min-height: 42px;
}

/* Dark mode --------------------------------------------------------------- */

[data-theme="dark"] .page[data-sola-screen="admin-users"] {
  color: #f0f0e7;
}

/* Reduced motion ---------------------------------------------------------- */

@media (prefers-reduced-motion: reduce) {
  .page[data-sola-screen="admin-users"] * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* The account table is intentionally wider than a phone viewport. Keep that
   width inside this page-owned scroller instead of letting it size the shell. */
.page[data-sola-screen="admin-users"] .tablePanel {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  box-sizing: border-box;
}

.page[data-sola-screen="admin-users"] .tableScroll {
  display: block;
  position: relative;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  overflow-x: auto !important;
  overflow-y: hidden;
  overscroll-behavior-x: contain;
  -webkit-overflow-scrolling: touch;
  box-sizing: border-box;
  contain: inline-size;
}

.page[data-sola-screen="admin-users"] .usersTable {
  width: 100%;
  min-width: 820px;
  max-width: none;
  overflow: visible;
}


.admin-theme [data-admin-route="/admin/users"] .admin-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
`}</style>
    </>
  );
}
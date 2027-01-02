"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Session } from "next-auth";
import { signOut } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  ChevronDown,
  LogOut,
  Clock,
  CalendarCheck,
  AlertCircle,
  ChevronRight,
  Menu,
  LayoutDashboard,
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface DashboardNotificationResponse {
  recentBookings?: {
    _id: string;
    status: string;
    guestName?: string;
    roomName?: string;
    checkIn: string;
  }[];
  todayCheckins?: number;
}

interface NotificationItem {
  _id: string;
  type: "booking_pending" | "checkin_today";
  guestName: string;
  roomName: string;
  checkIn: string;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function AdminTopbar({
  user,
  onToggleSidebar,
  isSidebarOpen = false,
}: {
  user: Session["user"];
  onToggleSidebar?: () => void;
  isSidebarOpen?: boolean;
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [notifLoading, setNotifLoading] = useState(true);
  const [notifError, setNotifError] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const notifTriggerRef = useRef<HTMLButtonElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  /* ----- Escape closes any open menu -------------------------------- */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const notificationsWereOpen = Boolean(
        notifRef.current?.querySelector("#admin-notifications-menu")
      );
      setProfileOpen(false);
      setNotifOpen(false);
      if (notificationsWereOpen) notifTriggerRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  /* ----- Click outside closes popovers ------------------------------ */
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  /* ----- Clock ------------------------------------------------------ */
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  /* ----- Notifications ---------------------------------------------- */
  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/dashboard?range=7d", {
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`Notification fetch failed: ${res.status}`);

      const data = (await res.json()) as DashboardNotificationResponse;
      const items: NotificationItem[] = [];

      if (data.recentBookings) {
        data.recentBookings
          .filter((booking) => booking.status === "pending")
          .forEach((booking) => {
            items.push({
              _id: booking._id,
              type: "booking_pending",
              guestName: booking.guestName || "Guest",
              roomName: booking.roomName || "Room details unavailable",
              checkIn: booking.checkIn,
            });
          });
      }

      if (data.todayCheckins && data.todayCheckins > 0) {
        items.push({
          _id: "today-checkins",
          type: "checkin_today",
          guestName: `${data.todayCheckins} guest${data.todayCheckins === 1 ? "" : "s"}`,
          roomName: "arriving today",
          checkIn: new Date().toISOString(),
        });
      }

      setNotifications(items);
      setNotificationCount(items.length);
      setNotifError(false);
    } catch (error) {
      console.error("Notification fetch error:", error);
      setNotifError(true);
    } finally {
      setNotifLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    queueMicrotask(() => {
      if (mounted) void fetchNotifications();
    });
    const interval = window.setInterval(() => void fetchNotifications(), 60_000);
    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, [fetchNotifications]);

  useEffect(() => {
    if (!notifOpen) return;
    const firstItem = notifRef.current?.querySelector<HTMLElement>('[role="menuitem"]');
    firstItem?.focus();
  }, [notifOpen]);

  /* ----- Derived time ----------------------------------------------- */
  const timeString = currentTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const dateString = currentTime.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  const userInitial =
    user?.name?.charAt(0)?.toUpperCase() ||
    user?.email?.charAt(0)?.toUpperCase() ||
    "A";
  const displayName = user?.name || user?.email?.split("@")[0] || "Account";

  return (
    <>
    <header
      className="sticky top-0 z-20 flex min-h-14 items-center justify-between gap-1.5 border-b border-[var(--st-line)] bg-[var(--st-soft-surface)]/90 px-2 py-2 shadow-sm backdrop-blur-xl sm:gap-3 sm:px-4 sm:py-3 md:px-8"
      role="banner"
    >
      {/* -------------------- Left -------------------- */}
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="grid h-10 w-10 place-items-center rounded-xl text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] lg:hidden"
            id="admin-mobile-nav-trigger"
            aria-label="Open navigation menu"
            aria-controls="admin-mobile-navigation"
            aria-expanded={isSidebarOpen}
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        )}

        <Link
          href="/admin"
          className="flex min-w-0 flex-col justify-center"
          aria-label="Zain's Serenity admin home"
        >
          <Image
            src="/brand/still-horizontal-light.svg"
            alt="Zain's Serenity"
            width={180}
            height={54}
            unoptimized
            className="h-8 w-auto max-[340px]:h-7 dark:hidden sm:h-10"
          />
          <Image
            src="/brand/still-horizontal-reverse.svg"
            alt="Zain's Serenity"
            width={180}
            height={54}
            unoptimized
            className="hidden h-8 w-auto max-[340px]:h-7 dark:block sm:h-10"
          />
          <span className="mt-0.5 hidden whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--st-muted-ink)] sm:block">
            Property operations
          </span>
        </Link>

        <div className="ml-1 hidden items-center gap-1.5 border-l border-[var(--st-line)] pl-3 sm:flex">
          <Clock size={13} className="text-[var(--st-muted-ink)]" aria-hidden="true" />
          <span className="text-xs font-medium tabular-nums text-[var(--st-muted-ink)]">
            {dateString} · {timeString}
          </span>
        </div>
      </div>

      {/* -------------------- Right -------------------- */}
      <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
        <ThemeToggle />

        {/* Notifications */}
        <div ref={notifRef} className="relative still-admin-notification-anchor">
          <motion.button
            ref={notifTriggerRef}
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              setNotifOpen((open) => !open);
              setProfileOpen(false);
            }}
            aria-label={
              notificationCount > 0
                ? `Notifications, ${notificationCount} outstanding`
                : "Notifications"
            }
            aria-haspopup="menu"
            aria-expanded={notifOpen}
            aria-controls="admin-notifications-menu"
            className="relative grid h-10 w-10 place-items-center rounded-full text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
          >
            <Bell size={18} aria-hidden="true" />
            {notificationCount > 0 && (
              <span
                className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[var(--st-clay-coral)] px-1 text-[10px] font-bold leading-none text-[var(--st-deep-forest)]"
                aria-hidden="true"
              >
                {notificationCount > 9 ? "9+" : notificationCount}
              </span>
            )}
          </motion.button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.15 }}
                id="admin-notifications-menu"
                role="menu"
                aria-label="Notifications"
                className="still-admin-notification-popover absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-24px)] overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] shadow-2xl sm:w-96"
              >
                <div className="flex items-center justify-between border-b border-[var(--st-line)] bg-[var(--st-paper-muted)]/50 px-4 py-3">
                  <p className="text-sm font-semibold text-[var(--st-forest-ink)]">
                    Notifications
                  </p>
                  {notificationCount > 0 && (
                    <span className="text-xs font-medium text-[var(--st-muted-ink)]">
                      {notificationCount} outstanding
                    </span>
                  )}
                </div>

                <div className="max-h-64 overflow-y-auto">
                  {notifLoading ? (
                    <div className="space-y-3 p-4" role="status">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-12 animate-pulse rounded-xl bg-[var(--st-paper-muted)]"
                        />
                      ))}
                      <span className="sr-only">Loading notifications…</span>
                    </div>
                  ) : notifError ? (
                    <div className="py-8 text-center text-sm text-[var(--st-muted-ink)]">
                      <AlertCircle
                        size={24}
                        className="mx-auto mb-2 text-[var(--st-coral-ink)]"
                        aria-hidden="true"
                      />
                      <p className="font-medium text-[var(--st-forest-ink)]">
                        Couldn’t load notifications
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setNotifLoading(true);
                          void fetchNotifications();
                        }}
                        className="mt-2 rounded-full border border-[var(--st-line)] px-3 py-1 text-xs font-semibold text-[var(--st-forest-ink)] hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                      >
                        Try again
                      </button>
                    </div>
                  ) : notifications.length === 0 ? (
                    <div
                      className="py-8 text-center text-sm text-[var(--st-muted-ink)]"
                      role="status"
                    >
                      <Bell
                        size={24}
                        className="mx-auto mb-2 text-[var(--st-muted-ink)]"
                        aria-hidden="true"
                      />
                      No outstanding items right now.
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <Link
                        key={notif._id}
                        href="/admin/bookings"
                        role="menuitem"
                        onClick={() => setNotifOpen(false)}
                        className="flex items-start gap-3 border-b border-[var(--st-line)] px-4 py-3 transition last:border-b-0 hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--st-volt-citron)]"
                      >
                        <span
                          className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full"
                          style={{
                            backgroundColor:
                              notif.type === "booking_pending"
                                ? "color-mix(in srgb, var(--st-clay-coral) 18%, transparent)"
                                : "color-mix(in srgb, var(--st-volt-citron) 35%, transparent)",
                            color:
                              notif.type === "booking_pending"
                                ? "var(--st-clay-coral)"
                                : "var(--st-forest-ink)",
                          }}
                          aria-hidden="true"
                        >
                          {notif.type === "booking_pending" ? (
                            <AlertCircle size={16} />
                          ) : (
                            <CalendarCheck size={16} />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[var(--st-forest-ink)]">
                            {notif.type === "booking_pending"
                              ? `${notif.guestName} pending booking`
                              : `Today: ${notif.guestName}`}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-[var(--st-muted-ink)]">
                            {notif.type === "booking_pending"
                              ? `${notif.roomName} · check-in ${new Date(
                                  notif.checkIn
                                ).toLocaleDateString()}`
                              : "Check-ins today"}
                          </p>
                        </div>
                        <ChevronRight
                          size={16}
                          className="mt-1 shrink-0 text-[var(--st-muted-ink)]"
                          aria-hidden="true"
                        />
                      </Link>
                    ))
                  )}
                </div>

                {notifications.length > 0 && (
                  <Link
                    href="/admin/bookings"
                    onClick={() => setNotifOpen(false)}
                    className="block border-t border-[var(--st-line)] bg-[var(--st-paper-muted)]/40 py-2.5 text-center text-xs font-semibold text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--st-volt-citron)]"
                  >
                    View all bookings
                  </Link>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile */}
        <div ref={profileRef} className="relative">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setProfileOpen((open) => !open);
              setNotifOpen(false);
            }}
            aria-label="Open account menu"
            aria-haspopup="menu"
            aria-expanded={profileOpen}
            className="flex min-h-10 items-center gap-2 rounded-full border border-[var(--st-line)] bg-[var(--st-soft-surface)] px-1.5 py-1 pr-2 transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)] sm:px-2 sm:pr-3"
          >
            <span
              className="grid h-7 w-7 place-items-center rounded-full bg-[var(--st-action-primary-bg)] text-xs font-semibold text-[var(--st-action-primary-fg)] sm:h-8 sm:w-8"
              aria-hidden="true"
            >
              {userInitial}
            </span>
            <span className="hidden max-w-[90px] truncate text-sm font-medium text-[var(--st-forest-ink)] sm:inline">
              {displayName}
            </span>
            <ChevronDown
              size={14}
              className="hidden text-[var(--st-muted-ink)] sm:block"
              aria-hidden="true"
            />
          </motion.button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.15 }}
                role="menu"
                aria-label="Account menu"
                className="absolute right-0 z-50 mt-2 w-56 max-w-[calc(100vw-24px)] overflow-hidden rounded-2xl border border-[var(--st-line)] bg-[var(--st-soft-surface)] shadow-2xl"
              >
                <div className="border-b border-[var(--st-line)] bg-[var(--st-paper-muted)]/50 px-4 py-3">
                  <p className="truncate text-sm font-semibold text-[var(--st-forest-ink)]">
                    {user?.name || "Account"}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[var(--st-muted-ink)]">
                    {user?.email || "No email"}
                  </p>
                </div>

                <Link
                  href="/admin"
                  role="menuitem"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-sm text-[var(--st-forest-ink)] transition hover:bg-[var(--st-paper-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--st-volt-citron)]"
                >
                  <LayoutDashboard size={16} aria-hidden="true" />
                  Dashboard
                </Link>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileOpen(false);
                    void signOut({ callbackUrl: "/" });
                  }}
                  className="flex w-full items-center gap-3 border-t border-[var(--st-line)] px-4 py-3 text-left text-sm text-[var(--st-coral-ink)] transition hover:bg-[var(--st-clay-coral)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--st-coral-ink)]"
                >
                  <LogOut size={16} aria-hidden="true" />
                  Sign out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
      <style jsx>{`
        .still-admin-notification-popover{
          max-height:min(640px,calc(100dvh - 92px));
          transform-origin:top right;
        }
        .still-admin-notification-popover :global([role="menuitem"]){min-height:56px}
        @media(max-width:520px){
          .still-admin-notification-popover{
            position:fixed!important;
            top:calc(env(safe-area-inset-top,0px) + 68px)!important;
            right:12px!important;
            left:12px!important;
            width:auto!important;
            max-width:none!important;
            max-height:calc(100dvh - 84px);
            margin:0!important;
            transform-origin:top center;
          }
          .still-admin-notification-anchor{position:static}
        }
        @media(prefers-reduced-motion:reduce){
          .still-admin-notification-popover{transition-duration:.01ms!important}
        }
      `}</style>
    </>
  );
}
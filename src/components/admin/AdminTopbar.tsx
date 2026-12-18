"use client";
import { useState, useEffect } from "react";
import type { Session } from "next-auth";
import { signOut } from "next-auth/react";
import Image from "next/image";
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
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

interface DashboardNotificationResponse {
  recentBookings?: { _id: string; status: string; guestName?: string; roomName?: string; checkIn: string }[];
  todayCheckins?: number;
}

interface NotificationItem {
  _id: string;
  type: "booking_pending" | "checkin_today";
  guestName: string;
  roomName: string;
  checkIn: string;
}

export default function AdminTopbar({
  user,
  onToggleSidebar,
}: {
  user: Session["user"];
  onToggleSidebar?: () => void;
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    const closeMenusOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") { setProfileOpen(false); setNotifOpen(false); } };
    document.addEventListener("keydown", closeMenusOnEscape);
    return () => document.removeEventListener("keydown", closeMenusOnEscape);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch("/api/admin/dashboard?range=7d");
        if (!res.ok) return;
        const data = await res.json() as DashboardNotificationResponse;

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
            guestName: `${data.todayCheckins} guest(s)`,
            roomName: "arriving today",
            checkIn: new Date().toISOString(),
          });
        }

        setNotifications(items);
        setNotificationCount(items.length);
      } catch (error) {
        console.error("Notification fetch error:", error);
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  const timeString = currentTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const dateString = currentTime.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <header className="still-topbar sticky top-0 z-20 backdrop-blur-xl border-b shadow-sm py-3 px-4 md:px-8 flex items-center justify-between">
      {/* Decorative glow left edge */}
      <div className="still-topbar-rule" aria-hidden="true" />

      {/* Left section */}
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="still-topbar-menu-button lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu size={20} />
          </button>
        )}

        <div className="still-topbar-brand flex min-w-0 flex-col justify-center">
          <Image src="/brand/still-horizontal-light.svg" alt="Zain's Serenity" width={180} height={54} unoptimized className="still-topbar-logo still-logo-light" />
          <Image src="/brand/still-horizontal-reverse.svg" alt="Zain's Serenity" width={180} height={54} unoptimized className="still-topbar-logo still-logo-dark" />
          <span className="still-topbar-label">PROPERTY OPERATIONS</span>
        </div>

        <div className="still-topbar-date hidden sm:flex items-center gap-1 pl-2 sm:pl-3 ml-1">
          <Clock size={13} className="still-topbar-date-icon sm:w-4 sm:h-4" />
          <span className="still-topbar-date-copy text-[10px] sm:text-xs font-medium tabular-nums">
            {dateString} · {timeString}
          </span>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle className="still-admin-theme-control" />
        {/* Notifications */}
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setNotifOpen(!notifOpen)}
            aria-label="Open notifications"
            aria-expanded={notifOpen}
            className="still-topbar-notifications-button relative p-1.5 sm:p-2 rounded-full"
          >
            <Bell size={18} className="sm:w-5 sm:h-5" />
            {notificationCount > 0 && (
              <>
                <span className="still-topbar-notification-count absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1">
                  {notificationCount > 9 ? "9+" : notificationCount}
                </span>              </>
            )}
          </motion.button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="admin-topbar-popover still-topbar-notification-popover absolute right-0 mt-2 w-80 sm:w-96 max-w-[calc(100vw-24px)] rounded-2xl z-50 overflow-hidden"
              >
                <div className="still-topbar-popover-header px-4 py-3 flex items-center justify-between">
                  <p className="still-topbar-popover-title text-sm font-semibold">Notifications</p>
                  {notificationCount > 0 && (
                    <span className="still-topbar-popover-count text-xs font-medium">{notificationCount} outstanding</span>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="still-topbar-notification-empty py-8 text-center text-sm">
                      <Bell size={24} className="still-topbar-empty-icon mx-auto mb-2" />
                      No outstanding items right now.
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <Link
                        key={notif._id}
                        href={
                          `/admin/bookings`
                        }
                        onClick={() => setNotifOpen(false)}
                        className="still-admin-notification-item flex items-start gap-3 px-4 py-3 transition last:border-none"
                      >
                        <div className="still-topbar-notification-icon-wrap mt-0.5">
                          {notif.type === "booking_pending" ? (
                            <AlertCircle size={18} className="still-topbar-notification-icon is-warning" />
                          ) : (
                            <CalendarCheck size={18} className="still-topbar-notification-icon is-info" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="still-topbar-notification-title text-sm">
                            {notif.type === "booking_pending"
                              ? `${notif.guestName} pending booking`
                              : `Today: ${notif.guestName}`}
                          </p>
                          <p className="still-topbar-notification-copy text-xs mt-0.5">
                            {notif.type === "booking_pending"
                              ? `${notif.roomName} · check‑in ${new Date(
                                  notif.checkIn
                                ).toLocaleDateString()}`
                              : "Check‑ins today"}
                          </p>
                        </div>
                        <ChevronRight size={16} className="still-topbar-notification-chevron mt-1" />
                      </Link>
                    ))
                  )}
                </div>
                {notifications.length > 0 && (
                  <Link
                    href="/admin/bookings"
                    onClick={() => setNotifOpen(false)}
                    className="still-admin-notification-footer block text-center text-xs font-medium py-2 border-t transition"
                  >
                    View all bookings
                  </Link>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile */}
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setProfileOpen(!profileOpen)}
            aria-label="Open account menu"
            aria-expanded={profileOpen}
            className="still-topbar-account-button flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-full"
          >
            <div className="still-topbar-account-avatar w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm">
              {user?.name?.charAt(0) || user?.email?.charAt(0) || "A"}
            </div>
            <span className="still-topbar-account-name text-xs sm:text-sm hidden sm:inline font-medium max-w-[80px] truncate">
              {user?.name || user?.email?.split("@")[0]}
            </span>
            <ChevronDown size={14} className="still-topbar-account-chevron hidden sm:block" />
          </motion.button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="admin-topbar-popover still-topbar-account-popover absolute right-0 mt-2 w-48 sm:w-56 max-w-[calc(100vw-24px)] rounded-2xl z-50 overflow-hidden"
              >
                <div className="still-topbar-popover-header px-4 py-3">
                  <p className="still-topbar-popover-title text-sm font-semibold">{user?.name}</p>
                  <p className="still-topbar-account-email text-xs truncate">{user?.email}</p>
                </div>
                <Link
                  href="/admin"
                  onClick={() => setProfileOpen(false)}
                  className="still-topbar-menu-action flex items-center gap-3 w-full px-4 py-3 transition"
                >
                  <LayoutDashboard size={18} /> Dashboard
                </Link>
                <button
                  onClick={() => {
                    signOut({ callbackUrl: "/" });
                    setProfileOpen(false);
                  }}
                  className="still-topbar-menu-action is-danger flex items-center gap-3 w-full px-4 py-3 transition"
                >
                  <LogOut size={18} /> Logout
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
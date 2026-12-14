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
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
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
        setUnreadCount(items.length);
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
      <div className="flex items-center gap-2 sm:gap-3">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-lg text-cyan-700 hover:bg-cyan-50 transition"
            aria-label="Open sidebar"
          >
            <Menu size={20} />
          </button>
        )}

        <div className="still-topbar-brand flex flex-col justify-center">
          <Image src="/brand/still-horizontal-light.svg" alt="Zain's Serenity" width={180} height={54} unoptimized className="still-topbar-logo still-logo-light" />
          <Image src="/brand/still-horizontal-reverse.svg" alt="Zain's Serenity" width={180} height={54} unoptimized className="still-topbar-logo still-logo-dark" />
          <span className="still-topbar-label">PROPERTY OPERATIONS</span>
        </div>

        <div className="still-topbar-date flex items-center gap-1 text-slate-500 border-l border-slate-200 pl-2 sm:pl-3 ml-1">
          <Clock size={13} className="sm:w-4 sm:h-4 text-cyan-500" />
          <span className="text-[10px] sm:text-xs font-medium tabular-nums">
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
            className="relative text-slate-600 hover:text-cyan-700 p-1.5 sm:p-2 rounded-full bg-white/70 backdrop-blur-sm border border-cyan-100/60 transition hover:bg-cyan-50"
          >
            <Bell size={18} className="sm:w-5 sm:h-5" />
            {unreadCount > 0 && (
              <>
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
                <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white animate-ping" />
              </>
            )}
          </motion.button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="admin-topbar-popover absolute right-0 mt-2 w-80 sm:w-96 max-w-[calc(100vw-24px)] bg-white/95 backdrop-blur-xl border border-cyan-100/60 rounded-2xl shadow-xl shadow-cyan-100/30 z-50 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-cyan-100/50 flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-800">Notifications</p>
                  {unreadCount > 0 && (
                    <span className="text-xs text-cyan-700 font-medium">{unreadCount} new</span>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="py-8 text-center text-sm text-slate-500">
                      <Bell size={24} className="mx-auto mb-2 text-slate-300" />
                      All caught up! No new notifications.
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <Link
                        key={notif._id}
                        href={
                          notif.type === "booking_pending"
                            ? `/admin/bookings`
                            : `/admin`
                        }
                        onClick={() => setNotifOpen(false)}
                        className="flex items-start gap-3 px-4 py-3 hover:bg-cyan-50/60 transition border-b border-cyan-100/30 last:border-none"
                      >
                        <div className="mt-0.5">
                          {notif.type === "booking_pending" ? (
                            <AlertCircle size={18} className="text-amber-500" />
                          ) : (
                            <CalendarCheck size={18} className="text-cyan-500" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-slate-800">
                            {notif.type === "booking_pending"
                              ? `${notif.guestName} pending booking`
                              : `Today: ${notif.guestName}`}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {notif.type === "booking_pending"
                              ? `${notif.roomName} · check‑in ${new Date(
                                  notif.checkIn
                                ).toLocaleDateString()}`
                              : "Check‑ins today"}
                          </p>
                        </div>
                        <ChevronRight size={16} className="text-slate-400 mt-1" />
                      </Link>
                    ))
                  )}
                </div>
                {notifications.length > 0 && (
                  <Link
                    href="/admin/bookings"
                    onClick={() => setNotifOpen(false)}
                    className="block text-center text-xs text-cyan-700 font-medium py-2 border-t border-cyan-100/50 hover:bg-cyan-50/60 transition"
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
            className="flex items-center gap-1.5 sm:gap-2 bg-white/70 backdrop-blur-sm border border-cyan-100/60 px-2 sm:px-3 py-1.5 sm:py-2 rounded-full hover:bg-white/90 transition shadow-sm"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-cyan-600 to-cyan-400 flex items-center justify-center text-white font-bold text-xs sm:text-sm shadow-inner">
              {user?.name?.charAt(0) || user?.email?.charAt(0) || "A"}
            </div>
            <span className="text-xs sm:text-sm text-slate-700 hidden sm:inline font-medium max-w-[80px] truncate">
              {user?.name || user?.email?.split("@")[0]}
            </span>
            <ChevronDown size={14} className="text-slate-500 hidden sm:block" />
          </motion.button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="admin-topbar-popover absolute right-0 mt-2 w-48 sm:w-56 max-w-[calc(100vw-24px)] bg-white/95 backdrop-blur-xl border border-cyan-100/60 rounded-2xl shadow-xl shadow-cyan-100/30 z-50 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-cyan-100/50">
                  <p className="text-sm font-semibold text-slate-800">{user?.name}</p>
                  <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                </div>
                <Link
                  href="/admin"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 w-full px-4 py-3 text-slate-700 hover:bg-cyan-50 hover:text-cyan-700 transition"
                >
                  <LayoutDashboard size={18} /> Dashboard
                </Link>
                <button
                  onClick={() => {
                    signOut({ callbackUrl: "/" });
                    setProfileOpen(false);
                  }}
                  className="flex items-center gap-3 w-full px-4 py-3 text-slate-700 hover:bg-red-50 hover:text-red-500 transition"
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
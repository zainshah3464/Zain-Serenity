"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  DoorOpen,
  CalendarCheck,
  ImageIcon,
  Users,
  PlusCircle,
  LogOut,
  Menu,
  X,
  Home,
  ClipboardCheck,
  Settings,
  CalendarX,
  Star,
  Inbox,
  History,
  Compass,
  BarChart3,
  FileText,
  UserRound,
  Mail,
  CreditCard,
  MessageCircle,
} from "lucide-react";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/rooms", label: "Rooms", icon: DoorOpen },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/admin/housekeeping", label: "Housekeeping", icon: ClipboardCheck },
  { href: "/admin/settings", label: "Property Settings", icon: Settings },
  { href: "/admin/cancellations", label: "Cancellation Requests", icon: CalendarX },
  { href: "/admin/reviews", label: "Review Moderation", icon: Star },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { href: "/admin/audit-logs", label: "Activity History", icon: History },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/reports", label: "Reports", icon: FileText },
  { href: "/admin/visitors", label: "Visitors", icon: UserRound },
  { href: "/admin/emails", label: "Email Activity", icon: Mail },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/messages", label: "Booking Inbox", icon: MessageCircle },
  { href: "/admin/demo", label: "Demo Walkthrough", icon: Compass },
  { href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/rooms/new", label: "Add Room", icon: PlusCircle },
];

export default function AdminSidebar({
  isOpen: parentIsOpen,
  onClose: parentOnClose,
}: {
  isOpen?: boolean;
  onClose?: () => void;
} = {}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const pathname = usePathname();

  const isOpen = parentIsOpen !== undefined ? parentIsOpen : internalOpen;
  const closeSidebar = parentOnClose || (() => setInternalOpen(false));

  const SidebarContent = () => (
    <div className="still-sidebar flex flex-col h-full border-r text-slate-700">
      {/* Decorative top gradient */}
      <div className="still-sidebar-rule" aria-hidden="true" />

      {/* Header */}
      <div className="p-5 flex items-center justify-between border-b border-cyan-100/50">
        <Link href="/admin" className="flex items-center gap-2 group" onClick={closeSidebar} aria-label="Zain's Serenity admin home">
          <img src="/brand/still-horizontal-reverse.svg" alt="Zain's Serenity" className="still-sidebar-logo" />
        </Link>
        <button
          className="lg:hidden text-slate-400 hover:text-cyan-600 transition"
          onClick={closeSidebar}
        >
          <X size={24} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={closeSidebar}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group relative ${
                active
                  ? "bg-gradient-to-r from-cyan-600/10 to-cyan-400/10 text-cyan-800 font-semibold shadow-inner"
                  : "hover:bg-cyan-50/60 text-slate-600 hover:text-cyan-700"
              }`}
            >
              <motion.div
                whileHover={{ scale: 1.1 }}
                className={`p-1 rounded-lg transition-colors ${
                  active ? "bg-cyan-100" : "bg-transparent group-hover:bg-cyan-50"
                }`}
              >
                <item.icon size={20} />
              </motion.div>
              <span className="text-sm">{item.label}</span>
              {active && (
                <motion.div
                  layoutId="adminActive"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-cyan-600 to-cyan-400 rounded-r-full"
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-cyan-100/50 space-y-2">
        <Link
          href="/"
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-600 hover:bg-cyan-50 hover:text-cyan-700 transition-all"
        >
          <Home size={18} />
          <span className="text-sm">Go to Site</span>
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-600 hover:bg-red-50 hover:text-red-500 transition-all"
        >
          <LogOut size={18} />
          <span className="text-sm">Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900 z-40 lg:hidden backdrop-blur-sm"
            onClick={closeSidebar}
          />
        )}
      </AnimatePresence>

      {/* Mobile sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : -280 }}
        transition={{ type: "tween", duration: 0.25 }}
        className="fixed top-0 left-0 z-50 w-72 h-full lg:hidden"
      >
        <SidebarContent />
      </motion.aside>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 flex-shrink-0 h-screen sticky top-0">
        <SidebarContent />
      </aside>
    </>
  );
}
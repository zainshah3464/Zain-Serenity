"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, DoorOpen, CalendarCheck, ImageIcon, Users,
  LogOut, X, Home, ClipboardCheck, Settings, CalendarX, Star, Inbox,
  History, Compass, BarChart3, FileText, UserRound, Mail, CreditCard,
  MessageCircle,
} from "lucide-react";

const navGroups = [
  { label: "OVERVIEW", items: [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  ]},
  { label: "GUEST OPERATIONS", items: [
    { href: "/admin/bookings", label: "Reservations", icon: CalendarCheck },
    { href: "/admin/messages", label: "Booking inbox", icon: MessageCircle },
    { href: "/admin/cancellations", label: "Cancellations", icon: CalendarX },
    { href: "/admin/payments", label: "Payments", icon: CreditCard },
  ]},
  { label: "PROPERTY", items: [
    { href: "/admin/rooms", label: "Rooms", icon: DoorOpen },
    { href: "/admin/housekeeping", label: "Housekeeping", icon: ClipboardCheck },
    { href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
    { href: "/admin/settings", label: "Property settings", icon: Settings },
  ]},
  { label: "GUEST EXPERIENCE", items: [
    { href: "/admin/reviews", label: "Review moderation", icon: Star },
    { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
    { href: "/admin/users", label: "Guest accounts", icon: Users },
  ]},
  { label: "INSIGHTS & RECORDS", items: [
    { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/admin/reports", label: "Reports", icon: FileText },
    { href: "/admin/visitors", label: "Visitors", icon: UserRound },
    { href: "/admin/emails", label: "Email activity", icon: Mail },
    { href: "/admin/audit-logs", label: "Activity history", icon: History },
  ]},
  { label: "SHOWCASE", items: [
    { href: "/admin/demo", label: "Demo walkthrough", icon: Compass },
  ]},
];
const allNavItems = navGroups.flatMap((group) => group.items);

function SidebarContent({ pathname, closeSidebar }: { pathname: string; closeSidebar: () => void }) {
  return (
    <div className="still-sidebar flex h-full flex-col">
      <div className="still-sidebar-rule" aria-hidden="true" />
      <div className="still-sidebar-header flex items-center justify-between px-5 py-6">
        <Link href="/admin" className="group flex min-w-0 items-center gap-2" onClick={closeSidebar} aria-label="Zain's Serenity admin home">
          <Image src="/brand/still-horizontal-reverse.svg" alt="Zain's Serenity" width={210} height={64} unoptimized className="still-sidebar-logo" />
        </Link>
        <button type="button" aria-label="Close navigation menu" className="still-sidebar-close lg:hidden" onClick={closeSidebar}>
          <X size={22} />
        </button>
      </div>
      <nav className="admin-nav flex-1 overflow-y-auto px-3 py-5" aria-label="Property operations">
        {navGroups.map((group) => (
          <section className="admin-nav-section" key={group.label} aria-label={group.label}>
            <p className="admin-nav-group">{group.label}</p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const exactActive = pathname === item.href;
                const nestedActive = item.href !== "/admin" && pathname.startsWith(item.href + "/");
                const hasMoreSpecificMatch = allNavItems.some((candidate) =>
                  candidate.href !== item.href &&
                  candidate.href.startsWith(item.href + "/") &&
                  pathname.startsWith(candidate.href)
                );
                const active = exactActive || (nestedActive && !hasMoreSpecificMatch);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={closeSidebar}
                    className={"admin-nav-link group relative flex min-h-11 min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 transition-colors " + (active ? "is-active" : "")}
                  >
                    <span className="admin-nav-icon grid h-8 w-8 shrink-0 place-items-center rounded-xl" aria-hidden="true">
                      <Icon size={17} strokeWidth={1.8} />
                    </span>
                    <span className="min-w-0 flex-1 text-xs">{item.label}</span>
                    {active && <span className="admin-nav-current" aria-hidden="true" />}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </nav>
      <div className="still-sidebar-footer space-y-1 p-4">
        <Link href="/" className="admin-nav-link flex min-h-10 items-center gap-3 rounded-lg px-3 py-2" onClick={closeSidebar}>
          <span className="admin-nav-icon grid h-7 w-7 shrink-0 place-items-center"><Home size={17}/></span>
          <span className="text-xs">View guest site</span>
        </Link>
        <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className="admin-nav-link flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2 text-left">
          <span className="admin-nav-icon grid h-7 w-7 shrink-0 place-items-center"><LogOut size={17}/></span>
          <span className="text-xs">Sign out</span>
        </button>
      </div>
    </div>
  );
}


export default function AdminSidebar({
  isOpen: parentIsOpen,
  onClose: parentOnClose,
}: { isOpen?: boolean; onClose?: () => void } = {}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const pathname = usePathname();
  const isOpen = parentIsOpen !== undefined ? parentIsOpen : internalOpen;
  const closeSidebar = useCallback(() => {
    if (parentOnClose) parentOnClose();
    else setInternalOpen(false);
  }, [parentOnClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (event: KeyboardEvent) => { if (event.key === "Escape") closeSidebar(); };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, closeSidebar]);

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            className="still-sidebar-backdrop fixed inset-0 z-40 lg:hidden"
            onClick={closeSidebar}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : "-100%" }}
        transition={{ type: "tween", duration: 0.25 }}
        className="fixed left-0 top-0 z-50 h-dvh w-[260px] max-w-[calc(100vw-24px)] lg:hidden"
        role="dialog"
        aria-modal={isOpen}
        aria-label="Mobile property navigation"
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <SidebarContent pathname={pathname} closeSidebar={closeSidebar} />
      </motion.aside>
      <aside className="sticky top-0 hidden h-dvh w-[260px] shrink-0 lg:flex" aria-label="Desktop property navigation">
        <SidebarContent pathname={pathname} closeSidebar={closeSidebar} />
      </aside>
    </>
  );
}

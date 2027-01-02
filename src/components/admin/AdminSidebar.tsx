"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Activity,
  DoorOpen,
  CalendarCheck,
  ImageIcon,
  Users,
  LogOut,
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

/* ------------------------------------------------------------------ */
/*  Navigation config                                                  */
/* ------------------------------------------------------------------ */

const navGroups = [
  {
    label: "Overview",
    items: [
      { href: "/admin/overview", label: "Overview", icon: Activity },
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Guest operations",
    items: [
      { href: "/admin/bookings", label: "Reservations", icon: CalendarCheck },
      { href: "/admin/messages", label: "Booking inbox", icon: MessageCircle },
      { href: "/admin/cancellations", label: "Cancellations", icon: CalendarX },
      { href: "/admin/payments", label: "Payments", icon: CreditCard },
    ],
  },
  {
    label: "Property",
    items: [
      { href: "/admin/rooms", label: "Rooms", icon: DoorOpen },
      { href: "/admin/housekeeping", label: "Housekeeping", icon: ClipboardCheck },
      { href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
      { href: "/admin/settings", label: "Property settings", icon: Settings },
    ],
  },
  {
    label: "Guest experience",
    items: [
      { href: "/admin/reviews", label: "Review moderation", icon: Star },
      { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
      { href: "/admin/users", label: "Guest accounts", icon: Users },
    ],
  },
  {
    label: "Insights & records",
    items: [
      { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/admin/reports", label: "Reports", icon: FileText },
      { href: "/admin/visitors", label: "Visitors", icon: UserRound },
      { href: "/admin/emails", label: "Email activity", icon: Mail },
      { href: "/admin/audit-logs", label: "Activity history", icon: History },
    ],
  },
  {
    label: "Showcase",
    items: [{ href: "/admin/demo", label: "Demo walkthrough", icon: Compass }],
  },
];

const allNavItems = navGroups.flatMap((group) => group.items);

/* ------------------------------------------------------------------ */
/*  Sidebar content (shared between mobile and desktop)                */
/* ------------------------------------------------------------------ */

function SidebarContent({
  pathname,
  closeSidebar,
  isMobile,
}: {
  pathname: string;
  closeSidebar: () => void;
  isMobile: boolean;
}) {
  return (
    <div className="flex h-full flex-col bg-[var(--st-sidebar-bg)] text-[var(--st-sidebar-text)]">
      {/* Brand */}
      <div className={`flex items-center justify-between border-b border-[var(--st-sidebar-border)] ${isMobile ? "px-4 py-3" : "px-5 py-5"}`}>
        <Link
          href="/admin"
          className="flex min-w-0 items-center"
          onClick={closeSidebar}
          aria-label="Zain's Serenity admin home"
        >
          <Image
            src="/brand/still-horizontal-reverse.svg"
            alt="Zain's Serenity"
            width={200}
            height={60}
            unoptimized
            className="h-8 w-auto"
          />
        </Link>
        {isMobile && (
          <button
            type="button"
            aria-label="Close navigation menu"
            className="grid h-10 w-10 place-items-center rounded-xl text-[var(--st-sidebar-text)] transition hover:bg-[var(--st-sidebar-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
            onClick={closeSidebar}
          >
            <X size={20} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav
        className={`flex-1 overflow-y-auto ${isMobile ? "px-2.5 py-2.5" : "px-3 py-4"}`}
        aria-label="Property operations"
      >
        {navGroups.map((group) => (
          <section key={group.label} className={`${isMobile ? "mb-3.5" : "mb-5"} last:mb-0`}>
            <p className="mb-1.5 px-2.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[var(--st-sidebar-muted)]">
              {group.label}
            </p>
            <ul className="space-y-0.5" role="list">
              {group.items.map((item) => {
                const Icon = item.icon;
                const exactActive = pathname === item.href;
                const nestedActive =
                  item.href !== "/admin" && pathname.startsWith(item.href + "/");
                const hasMoreSpecificMatch = allNavItems.some(
                  (candidate) =>
                    candidate.href !== item.href &&
                    candidate.href.startsWith(item.href + "/") &&
                    pathname.startsWith(candidate.href)
                );
                const active =
                  exactActive || (nestedActive && !hasMoreSpecificMatch);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={closeSidebar}
                      className={[
                        isMobile
                          ? "admin-sidebar-link group relative flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
                          : "admin-sidebar-link group relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]",
                        active
                          ? "bg-[var(--st-sidebar-active-bg)] text-[var(--st-sidebar-active-text)]"
                          : "text-[var(--st-sidebar-text)]/85 hover:bg-[var(--st-sidebar-hover)] hover:text-[var(--st-sidebar-text)]",
                      ].join(" ")}
                    >
                      <span
                        className={[
                          isMobile
                            ? "grid h-7 w-7 shrink-0 place-items-center rounded-md transition-colors"
                            : "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors",
                          active
                            ? "bg-[var(--st-sidebar-active-icon-bg)] text-[var(--st-sidebar-active-icon)]"
                            : "bg-[var(--st-sidebar-hover)] text-[var(--st-sidebar-muted)] group-hover:bg-[var(--st-sidebar-hover)] group-hover:text-[var(--st-sidebar-text)]",
                        ].join(" ")}
                        aria-hidden="true"
                      >
                        <Icon size={isMobile ? 15 : 17} strokeWidth={1.8} />
                      </span>
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {item.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </nav>

      {/* Footer */}
      <div className="space-y-1 border-t border-[var(--st-sidebar-border)] p-3">
        <Link
          href="/"
          onClick={closeSidebar}
          className="flex min-h-10 items-center gap-3 rounded-xl px-3 py-2 text-sm text-[var(--st-sidebar-text)]/85 transition hover:bg-[var(--st-sidebar-hover)] hover:text-[var(--st-sidebar-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-volt-citron)]"
        >
          <span
            className="grid h-7 w-7 place-items-center rounded-lg bg-white/5"
            aria-hidden="true"
          >
            <Home size={16} strokeWidth={1.8} />
          </span>
          <span className="font-medium">View guest site</span>
        </Link>
        <button
          type="button"
          onClick={() => void signOut({ callbackUrl: "/" })}
          className="flex min-h-10 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-[var(--st-clay-coral)] transition hover:bg-[var(--st-clay-coral)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--st-clay-coral)]"
        >
          <span
            className="grid h-7 w-7 place-items-center rounded-lg bg-[var(--st-clay-coral)]/15"
            aria-hidden="true"
          >
            <LogOut size={16} strokeWidth={1.8} />
          </span>
          <span className="font-medium">Sign out</span>
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sidebar shell                                                      */
/* ------------------------------------------------------------------ */

export default function AdminSidebar({
  isOpen: parentIsOpen,
  onClose: parentOnClose,
}: {
  isOpen?: boolean;
  onClose?: () => void;
} = {}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const pathname = usePathname();
  const drawerRef = useRef<HTMLElement>(null);
  const wasOpen = useRef(false);

  const isOpen = parentIsOpen !== undefined ? parentIsOpen : internalOpen;

  const closeSidebar = useCallback(() => {
    if (parentOnClose) parentOnClose();
    else setInternalOpen(false);
  }, [parentOnClose]);

  /* ----- Auto-close mobile drawer only when the route changes ------- */
  const previousPathname = useRef(pathname);
  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    const closeTask = window.setTimeout(closeSidebar, 0);
    return () => window.clearTimeout(closeTask);
  }, [pathname, closeSidebar]);

  /* ----- Escape, focus trap and scroll management -------------------- */
  useEffect(() => {
    if (!isOpen) {
      if (wasOpen.current) {
        wasOpen.current = false;
        document.getElementById("admin-mobile-nav-trigger")?.focus();
      }
      return;
    }

    wasOpen.current = true;
    const focusable = () =>
      Array.from(
        drawerRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => !element.hasAttribute("inert") && element.offsetParent !== null);

    const focusFrame = window.requestAnimationFrame(() => focusable()[0]?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeSidebar();
        return;
      }
      if (event.key !== "Tab") return;
      const elements = focusable();
      if (elements.length === 0) {
        event.preventDefault();
        return;
      }
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, closeSidebar]);

  return (
    <>
      {/* Mobile drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-[#0E1510]/60 backdrop-blur-sm lg:hidden"
            onClick={closeSidebar}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : "-100%" }}
        transition={{ type: "tween", duration: 0.25, ease: "easeOut" }}
        ref={drawerRef}
        id="admin-mobile-navigation"
        className={[
          "fixed left-0 top-0 z-50 h-dvh w-[280px] max-w-[calc(100vw-24px)] lg:hidden",
          isOpen ? "visible" : "invisible",
        ].join(" ")}
        role="dialog"
        aria-modal={isOpen}
        aria-label="Mobile property navigation"
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <SidebarContent
          pathname={pathname}
          closeSidebar={closeSidebar}
          isMobile
        />
      </motion.aside>

      {/* Desktop sidebar */}
      <aside
        className="sticky top-0 hidden h-dvh w-[280px] shrink-0 lg:flex"
        aria-label="Desktop property navigation"
      >
        <SidebarContent
          pathname={pathname}
          closeSidebar={closeSidebar}
          isMobile={false}
        />
      </aside>
    </>
  );
}
"use client";


import "./Navbar.global.css";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import { Menu, X, LogOut, CalendarDays, Shield, BedDouble, BookOpen, Images, Mail, UserRound, UserPlus } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import styles from "./Navbar.module.css";

const links = [
  { href: "/rooms", label: "STAYS", icon: BedDouble },
  { href: "/about", label: "OUR STORY", icon: BookOpen },
  { href: "/gallery", label: "GALLERY", icon: Images },
  { href: "/contact", label: "CONTACT", icon: Mail },
];

export default function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isHero, setIsHero] = useState(pathname === "/");
  const [menuState, setMenuState] = useState({ path: pathname, open: false });
  const [profileState, setProfileState] = useState({ path: pathname, open: false });
  const menuOpen = menuState.path === pathname && menuState.open;
  const profileOpen = profileState.path === pathname && profileState.open;
  const setMenuOpen = useCallback((next: boolean | ((current: boolean) => boolean)) => setMenuState((current) => ({ path: pathname, open: typeof next === "function" ? next(current.path === pathname && current.open) : next })), [pathname]);
  const setProfileOpen = useCallback((next: boolean | ((current: boolean) => boolean)) => setProfileState((current) => ({ path: pathname, open: typeof next === "function" ? next(current.path === pathname && current.open) : next })), [pathname]);

  const syncHeader = useCallback(() => {
    setIsHero(pathname === "/" && window.scrollY < Math.max(420, window.innerHeight * 0.68));
  }, [pathname]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(syncHeader);
    window.addEventListener("scroll", syncHeader, { passive: true });
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener("scroll", syncHeader); };
  }, [syncHeader]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [setMenuOpen, setProfileOpen]);

  const initial = session?.user?.name?.charAt(0)?.toUpperCase()
    || session?.user?.email?.charAt(0)?.toUpperCase() || "G";

  return (
    <header className={`${styles.navbar} site-header ${isHero ? "" : "scrolled"}`} data-hero={isHero ? "true" : "false"}>
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="Zain's Serenity home">
          <span className="brand-symbol">
            <Image src="/brand/favicon-light.svg" alt="" width={48} height={48} priority unoptimized className="brand-mark-light" />
            <Image src="/brand/favicon-dark.svg" alt="" width={48} height={48} priority unoptimized className="brand-mark-dark" />
          </span>
          <span className="brand-word">
            <strong>Zain&apos;s Serenity</strong>
            <small>STILL · HOSPITALITY / STAYS</small>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Main navigation">
          {links.map((link) => (
            <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <Link href="/rooms" className="btn btn--volt btn--small header-book-link">FIND A ROOM <span aria-hidden="true">↗</span></Link>
          <ThemeToggle className="theme-toggle" />
          {session?.user ? (
            <div className="profile-wrap">
              <button type="button" className="profile-trigger" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen}>
                <span className="profile-avatar">{initial}</span>
                <span className="profile-label">{session.user.name || session.user.email || "Guest"}</span>
              </button>
              {profileOpen && (
                <div className="profile-menu">
                  <div className="profile-summary">
                    <strong>{session.user.name || "Guest account"}</strong>
                    <span>{session.user.email}</span>
                  </div>
                  <Link href="/my-bookings" onClick={() => setProfileOpen(false)}><CalendarDays size={16} />My bookings</Link>
                  {session.user.role === "admin" && <Link href="/admin" onClick={() => setProfileOpen(false)}><Shield size={16} />Admin panel</Link>}
                  <button type="button" onClick={() => signOut({ callbackUrl: "/" })}><LogOut size={16} />Sign out</button>
                </div>
              )}
            </div>
          ) : (
            <div className="header-auth">
              <Link href="/login">SIGN IN</Link>
              <Link href="/register" className="btn btn--volt btn--small">CREATE ACCOUNT ↗</Link>
            </div>
          )}
          <button type="button" className="icon-btn mobile-menu" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="mobile-nav-panel" aria-label="Mobile navigation">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="mobile-nav-link" aria-current={pathname === link.href ? "page" : undefined}>
              <link.icon size={17} aria-hidden="true" />
              <span>{link.label}</span>
            </Link>
          ))}
          <Link href="/rooms" className="mobile-book-link"><BedDouble size={17} aria-hidden="true" /> FIND A ROOM <span aria-hidden="true">↗</span></Link>
          {session?.user ? (
            <>
              <Link href="/my-bookings" className="mobile-nav-link"><CalendarDays size={17} aria-hidden="true" /><span>MY BOOKINGS</span></Link>
              {session.user.role === "admin" && <Link href="/admin" className="mobile-nav-link"><Shield size={17} aria-hidden="true" /><span>ADMIN PANEL</span></Link>}
              <button type="button" className="mobile-nav-link" onClick={() => signOut({ callbackUrl: "/" })}><LogOut size={17} aria-hidden="true" /><span>SIGN OUT</span></button>
            </>
          ) : (
            <>
              <Link href="/login" className="mobile-nav-link"><UserRound size={17} aria-hidden="true" /><span>SIGN IN</span></Link>
              <Link href="/register" className="mobile-nav-link"><UserPlus size={17} aria-hidden="true" /><span>CREATE ACCOUNT</span></Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}

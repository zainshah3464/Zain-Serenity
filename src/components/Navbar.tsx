"use client";


import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import { Menu, X, LogOut, CalendarDays, Shield, BedDouble, BookOpen, Images, Mail, UserRound, UserPlus } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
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
    <>
      {(
    <header className={`navbar min-w-0 isolate site-header ${isHero ? "" : "scrolled"}`} data-hero={isHero ? "true" : "false"}>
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
      )}
      <style jsx global>{`.still-brand-lockup{ display:block; width:clamp(148px,17vw,224px); height:auto; }
.still-brand-lockup-hero{ display:block; width:clamp(150px,18vw,232px); height:auto; }
@media (max-width:767px){.still-brand-lockup,.still-brand-lockup-hero{ width:158px; }}
.still-navbar[data-hero="false"]{ background:color-mix(in srgb,var(--st-soft-surface) 92%,transparent)!important;border-color:var(--st-line)!important;box-shadow:0 10px 35px rgba(23,33,27,.06); }
.still-navbar[data-hero="false"] :where(a){ color:var(--st-forest-ink); }
html[data-theme="dark"] .still-navbar[data-hero="false"]{ background:rgba(17,25,19,.92)!important;border-color:var(--st-line)!important;box-shadow:0 12px 35px rgba(0,0,0,.28); }
html[data-theme="dark"] .still-navbar[data-hero="false"] :where(a){ color:var(--st-forest-ink); }
.still-navbar .still-theme-toggle-hero{ color:#F0F0E7;background:rgba(14,21,16,.58);border-color:rgba(240,240,231,.24);backdrop-filter:blur(14px); }
.still-navbar .still-theme-toggle-hero:hover{ border-color:var(--st-volt-citron); }
.still-navbar .still-theme-toggle-mobile{ padding:8px 10px;gap:6px; }
.still-navbar{min-height:78px;padding-inline:clamp(14px,4vw,58px)}
.still-navbar[data-hero="true"]{position:absolute;color:#FFFEF8;background:linear-gradient(180deg,rgba(14,21,16,.58),transparent)!important;border-color:transparent!important;box-shadow:none!important}
.still-navbar[data-hero="true"] .still-primary-nav a{color:rgba(255,254,248,.86)!important}
.still-navbar[data-hero="true"] .still-primary-nav a:hover,.still-navbar[data-hero="true"] .still-primary-nav a.still-nav-active{color:var(--st-volt-citron)!important}
.still-navbar[data-hero="true"] .still-nav-underline{background:var(--st-volt-citron)}
.still-navbar[data-hero="false"] .still-nav-underline{background:var(--st-clay-coral)}
.still-navbar .still-primary-nav a{font:9px var(--st-mono);letter-spacing:.16em}
.still-navbar[data-hero="false"]{min-height:72px}
@media(max-width:1023px){.still-navbar{min-height:68px}}
@media(max-width:767px){.still-navbar{min-height:64px;padding-inline:14px}
.still-navbar[data-hero=true]{background:linear-gradient(180deg,rgba(14,21,16,.66),transparent)!important}}
.brand{display:flex;align-items:center;gap:12px;white-space:nowrap}
.brand-symbol{width:48px;height:48px;flex:none;border-radius:14px;overflow:hidden;box-shadow:0 6px 20px rgba(14,21,16,.12)}
.brand-word{display:flex;flex-direction:column;line-height:1}
.brand-word strong{font:600 21px/1.1 var(--display);letter-spacing:-.02em}
.brand-word small{font:9px var(--mono);letter-spacing:.22em;margin-top:6px;color:var(--muted)}
.brand--inverse .brand-word small{color:#A8B2A4}
.site-header{position:fixed;z-index:100;top:0;left:0;right:0;height:var(--header);display:flex;align-items:center;transition:background .35s,border .35s,box-shadow .35s,color .35s;border-bottom:1px solid transparent;color:var(--paper)}
.site-header.scrolled,.site-header.solid{background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(18px);border-color:var(--border);box-shadow:0 8px 28px rgba(0,0,0,.04);color:var(--text)}
.site-header .brand-word small{color:inherit;opacity:.7}
.header-inner{width:min(var(--max),calc(100% - 64px));margin:auto;display:flex;align-items:center;justify-content:space-between;gap:24px}
.site-nav{display:flex;align-items:center;gap:30px}
.site-nav button,.site-nav a{background:none;border:0;color:inherit;font-size:11px;letter-spacing:.08em;font-weight:700;opacity:.88;padding:12px 0;position:relative}
.site-nav a:after,.site-nav button:after{content:"";position:absolute;bottom:6px;left:0;width:0;height:1px;background:var(--volt);transition:width .25s}
.site-nav a:hover:after,.site-nav button:hover:after{width:100%}
.header-actions{display:flex;align-items:center;gap:10px}
.icon-btn{width:42px;height:42px;border-radius:50%;border:1px solid rgba(168,178,164,.42);display:grid;place-items:center;background:transparent;color:inherit;transition:.2s}
.icon-btn:hover{background:var(--volt);border-color:var(--volt);color:var(--forest)}
.mobile-menu{display:none}
.footer .brand-word small{color:var(--moss)}
.admin-side-brand .brand-symbol{width:42px;height:42px}
.admin-side-brand .brand-word strong{font-size:18px}
@media(max-width:820px){.header-inner{width:calc(100% - 36px)}
.site-nav{display:none}
.mobile-menu{display:grid}
.header-actions .btn{display:none}
.admin-side-brand .brand-word{display:none}
.admin-side-brand .brand{justify-content:center}}
@media(max-width:560px){.header-inner{gap:12px}
.header-actions [aria-label="Open all screens"]{display:none}
.header-actions .mobile-menu{order:0}
.header-actions [data-theme-toggle]{order:1}
.brand-word small{font-size:8px;letter-spacing:.14em}
.brand-symbol{width:42px;height:42px}
.brand-word strong{font-size:18px}
.admin-side-brand .brand-word{display:block}
.admin-side-brand .brand{justify-content:flex-start}}
.site-header .header-inner{width:min(var(--max),calc(100% - 64px));align-items:center}
.site-header .brand{min-width:0;flex:none}
.site-header .header-actions{gap:10px;min-width:0}
.site-header .theme-toggle{min-width:72px;min-height:40px;padding:8px 12px}
.site-header .header-auth{display:flex;align-items:center;gap:18px}
.site-header .header-auth>a:first-child{font:10px var(--mono);letter-spacing:.1em}
.site-header .profile-wrap{position:relative}
.site-header .profile-trigger{display:flex;align-items:center;gap:9px;max-width:210px;border:1px solid var(--border);background:var(--panel);color:var(--text);border-radius:999px;padding:5px 12px 5px 5px;font-size:11px}
.site-header .profile-avatar{width:30px;height:30px;display:grid;place-items:center;border-radius:50%;background:var(--volt);color:var(--forest);font-weight:700}
.site-header .profile-label{max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.site-header .profile-menu{position:absolute;right:0;top:calc(100% + 12px);width:min(280px,calc(100vw - 28px));z-index:140;background:var(--panel);border:1px solid var(--border);border-radius:16px;padding:8px;box-shadow:var(--shadow)}
.site-header .profile-summary{padding:12px;border-bottom:1px solid var(--border);display:grid;gap:4px}
.site-header .profile-summary strong{font-size:13px}
.site-header .profile-summary span{font-size:11px;color:var(--sub);overflow-wrap:anywhere}
.site-header .profile-menu a,.site-header .profile-menu button{width:100%;min-height:40px;padding:10px;display:flex;gap:10px;align-items:center;border:0;border-radius:9px;background:transparent;color:var(--text);text-align:left;font-size:12px}
.site-header .profile-menu :where(a,button):hover{background:var(--panel-2)}
.site-header .mobile-nav-panel{position:absolute;top:100%;left:0;right:0;z-index:130;display:grid;gap:2px;padding:18px max(18px,calc((100vw - 680px)/2)) 24px;background:var(--panel);color:var(--text);border-top:1px solid var(--border);box-shadow:var(--shadow)}
.site-header .mobile-nav-panel a,.site-header .mobile-nav-panel button{display:flex;align-items:center;justify-content:space-between;min-height:46px;padding:10px 12px;border:0;border-radius:10px;background:transparent;color:inherit;font:10px var(--mono);letter-spacing:.12em;text-align:left}
.site-header .mobile-nav-panel a:hover,.site-header .mobile-nav-panel button:hover{background:var(--panel-2)}
.site-header .mobile-nav-panel .mobile-book-link{background:var(--volt);color:var(--forest);font-weight:700}
@media(max-width:1180px){.site-header .header-inner{width:calc(100% - 40px)}
.site-header .site-nav{gap:18px}
.site-header .header-auth>a:first-child{display:none}}
@media(max-width:767px){.site-header{height:72px}
.site-header .header-inner{width:calc(100% - 32px);gap:10px}
.site-header .site-nav,.site-header .profile-label,.site-header .header-auth{display:none}
.site-header .header-actions{gap:7px}
.site-header .theme-toggle{min-width:40px;width:40px;height:40px;padding:0;justify-content:center}
.site-header .theme-toggle>span:last-child{display:none}
.site-header .mobile-menu{display:grid;place-items:center}
.header-inner{width:calc(100% - 36px)}}
@media(max-width:480px){.site-header .header-inner{width:calc(100% - 24px)}
.site-header .theme-toggle{width:36px;height:36px;min-width:36px}
.site-header .mobile-menu{width:36px;height:36px;min-width:36px}}
@media(max-width:360px){.site-header .theme-toggle{display:none}}
@media(prefers-reduced-motion:reduce){.site-header *{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
.site-header .header-book-link{min-height:40px;padding:10px 14px;white-space:nowrap}
@media(max-width:767px){.site-header .header-book-link{display:none}}
@media(min-width:768px) and (max-width:1040px){.site-header .site-nav{display:none}
.site-header .mobile-menu{display:grid;place-items:center}
.site-header .header-auth{display:none}
.site-header .header-actions{gap:12px}
.site-header .header-book-link{display:inline-flex}
.site-header .mobile-nav-panel{min-width:min(100%,420px);left:auto}}
@media(max-width:767px){.site-header .mobile-nav-panel{max-height:calc(100svh - 72px);overflow:auto;overscroll-behavior:contain}}
.site-header .brand-symbol img{display:block;width:100%;height:100%;object-fit:cover}
@media(max-width:767px){.site-header .brand-symbol{width:42px;height:42px}
.site-header .brand-word strong{font-size:18px}
.site-header .brand-word small{font-size:8px;letter-spacing:.14em}}
@media(max-width:360px){.site-header .brand{gap:8px}
.site-header .brand-symbol{width:38px;height:38px}
.site-header .brand-word strong{font-size:16px}
.site-header .brand-word small{font-size:7px}}
@media print{body:has(.booking-voucher) .site-header{display:none!important}}
.site-header{ min-height: var(--header); max-width: 100vw; }
.site-header .header-inner{ width: min(var(--max), calc(100% - 64px)); min-width: 0; }
.site-header .brand{ min-width: 0; }
.site-header .brand-word{ min-width: 0; }
.site-header .brand-word strong{ white-space: nowrap; }
.site-header .header-actions{ min-width: 0; }
.site-header .site-nav a[aria-current="page"]{ color: var(--volt); opacity: 1; }
.site-header .profile-menu{ max-height: min(70vh, 480px); overflow-y: auto; }
.site-header .mobile-nav-panel{ max-height: calc(100svh - var(--header)); overflow-y: auto; overscroll-behavior: contain; }
.site-header .mobile-nav-panel a[aria-current="page"]{ color: var(--coral); background: var(--panel-2); }
@media (max-width: 1100px){.site-header .header-inner{ width: calc(100% - 40px); gap: 16px; }
.site-header .site-nav{ gap: 18px; }
.site-header .site-nav a{ font-size: 10px; }
.site-header .header-actions{ gap: 7px; }}
@media (max-width: 900px){.site-header .site-nav{ display: none; }
.site-header .mobile-menu{ display: grid; }
.site-header .header-actions .header-book-link{ display: none; }
.site-header .header-inner{ width: calc(100% - 36px); }}
@media (max-width: 767px){.site-header{ height: var(--header); min-height: var(--header); }
.site-header .header-inner{ width: calc(100% - 32px); gap: 10px; }
.site-header .brand{ gap: 8px; }
.site-header .brand-symbol{ width: 40px; height: 40px; }
.site-header .brand-word strong{ font-size: 17px; }
.site-header .brand-word small{ font-size: 7px; letter-spacing: .12em; }
.site-header .header-actions{ gap: 6px; }
.site-header .theme-toggle{ min-width: 40px; min-height: 40px; padding: 8px; }
.site-header .theme-toggle > span:last-child{ display: none; }
.site-header .header-auth{ gap: 9px; }
.site-header .header-auth a{ font-size: 9px; }
.site-header .profile-trigger{ max-width: 44px; padding: 5px; }
.site-header .profile-label{ display: none; }}
@media (max-width: 420px){.site-header .brand-word small{ display: none; }
.site-header .brand-word strong{ font-size: 15px; }
.site-header .brand-symbol{ width: 36px; height: 36px; }
.site-header .header-inner{ width: calc(100% - 24px); }
.site-header .header-actions{ gap: 4px; }
.site-header .theme-toggle{ min-width: 36px; width: 36px; height: 36px; }}
.site-header{max-width:100vw}
.site-header .header-inner{width:min(var(--max,1440px),calc(100% - 64px));min-width:0}
.site-header .brand{min-width:0;flex:0 1 auto}
.site-header .brand-word{min-width:0}
.site-header .brand-word strong{white-space:nowrap}
.site-header .header-actions{min-width:0;flex:0 0 auto}
.site-header .site-nav a[aria-current="page"]{color:var(--volt);opacity:1}
.site-header .mobile-nav-panel{max-height:calc(100svh - var(--header,86px));overflow-y:auto;overscroll-behavior:contain}
.site-header .profile-menu{max-height:min(70svh,480px);overflow-y:auto}
@media(max-width:980px){.site-header .site-nav{display:none}
.site-header .mobile-menu{display:grid;place-items:center}}
@media(max-width:767px){.site-header{min-height:var(--header)}
.site-header .header-inner{width:calc(100% - 32px);gap:8px}
.site-header .brand{gap:8px}
.site-header .brand-symbol{width:40px;height:40px}
.site-header .brand-word strong{font-size:17px}
.site-header .brand-word small{font-size:7px;letter-spacing:.11em}
.site-header .header-actions{gap:5px}
.site-header .theme-toggle{min-width:38px;width:38px;min-height:38px;height:38px;padding:7px}
.site-header .theme-toggle>span:last-child{display:none}
.site-header .header-auth{gap:9px}
.site-header .header-auth a{font-size:8px}
.site-header .profile-trigger{max-width:42px;padding:5px}
.site-header .profile-label{display:none}}
@media(max-width:360px){.site-header .theme-toggle{display:flex!important;min-width:36px;width:36px;min-height:36px;height:36px;padding:6px!important}
.site-header .header-auth{display:none!important}
.site-header .header-actions{gap:4px}
.site-header .header-inner{width:calc(100% - 20px)}
.site-header .brand-symbol{width:34px;height:34px}
.site-header .brand-word strong{font-size:14px}}
@media (min-width: 821px) and (max-width: 900px){.site-header .site-nav{ display:flex; }
.site-header .mobile-menu{ display:none; }
.site-header .header-actions .header-book-link,.site-header .header-actions .header-auth{ display:flex; }}
.site-header .mobile-nav-panel .mobile-nav-link{
  display:flex;align-items:center;gap:13px;min-height:48px;padding:11px 14px;
  border-bottom:1px solid var(--border, #D9DED3);border-radius:10px;
  color:var(--text,#17211B);font-size:12px;font-weight:650;letter-spacing:.06em;
}
.site-header .mobile-nav-panel .mobile-nav-link svg{
  flex:0 0 18px;color:var(--coral,#E47A5F);
}
.site-header .mobile-nav-panel .mobile-nav-link[aria-current="page"]{
  background:var(--panel-2,#E8E7DC);color:var(--text,#17211B);
}
.site-header .mobile-nav-panel .mobile-book-link{
  display:flex;align-items:center;justify-content:center;gap:9px;
  min-height:48px;margin:10px 0;padding:12px 16px;border-radius:999px;
  background:var(--volt,#D9FB62)!important;color:var(--forest,#17211B)!important;
  font-weight:800;
}
html[data-theme="dark"] .site-header .mobile-nav-panel .mobile-nav-link{color:#F1EFE6;border-color:#344338}
html[data-theme="dark"] .site-header .mobile-nav-panel .mobile-nav-link svg{color:#D9FB62}
html[data-theme="dark"] .site-header .mobile-nav-panel .mobile-nav-link[aria-current="page"]{background:#223129;color:#F1EFE6}
.site-header .header-actions .still-theme-toggle{min-height:38px;white-space:nowrap}
@media(max-width:767px){.site-header .header-actions{gap:7px}
.site-header .header-actions .still-theme-toggle{min-height:38px;padding:8px 10px;font-size:9px}
.site-header .mobile-nav-panel{padding:12px 16px 18px}}
@media(max-width:380px){.site-header .header-actions .still-theme-toggle{width:38px;min-width:38px;padding:8px;gap:0}
.site-header .header-actions .still-theme-toggle>span:last-child{display:none}}
.site-header .brand-symbol{position:relative;flex:0 0 auto}
.site-header .brand-symbol .brand-mark-light,.site-header .brand-symbol .brand-mark-dark{display:block;width:100%;height:100%;object-fit:contain}
.site-header .brand-symbol .brand-mark-dark{display:none}
html[data-theme="dark"] .site-header .brand-symbol .brand-mark-light{display:none}
html[data-theme="dark"] .site-header .brand-symbol .brand-mark-dark{display:block}
.site-header .site-nav a[aria-current="page"]{position:relative;color:var(--forest,#17211B)!important;opacity:1}
.site-header .site-nav a[aria-current="page"]::after{
  content:"";position:absolute;left:0;right:0;bottom:-6px;height:2px;border-radius:2px;background:var(--coral,#E47A5F);
}
html[data-theme="dark"] .site-header .site-nav a[aria-current="page"]{color:var(--volt,#D9FB62)!important}
html[data-theme="dark"] .site-header .site-nav a[aria-current="page"]::after{background:var(--volt,#D9FB62)}


.navbar{isolation:isolate;z-index:50}
`}</style>
    </>
  );
}

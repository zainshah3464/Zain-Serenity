"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import PWARegistration from "./PWARegistration";
import { getStillSolaScreenId } from "@/lib/stillSolaRoutes";
export default function PublicLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");
  const isHomePage = pathname === "/";
  const screenId = getStillSolaScreenId(pathname);
  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      {(
    <>
      <PWARegistration />
      <Navbar />
      
       <main className={`layout min-w-0 isolate still-public-main flex-1 ${isHomePage ? "" : "still-interior-main"}`} data-sola-route={screenId ?? undefined}>
        {children}
      </main>
      <Footer />
    </>
      )}
      <style jsx global>{`
.still-public-main {
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  color: var(--st-forest-ink);
  background: var(--st-warm-paper);
}
.still-public-main :is(main, section, article, aside, div, form, header, footer) { min-width: 0; }
.still-public-main :is(img, video, canvas, iframe) { max-width: 100%; height: auto; }
.still-public-main :is(input, select, textarea, button, a) { max-width: 100%; -webkit-tap-highlight-color: transparent; }
.still-public-main :is(p, h1, h2, h3, h4, a, span, label, strong) { overflow-wrap: break-word; }
.still-public-main :is(input:not([type=checkbox]):not([type=radio]):not([type=file]), select, textarea) {
  min-width: 0;
  min-height: var(--st-control-height);
  border: 1px solid var(--st-input-border);
  border-radius: 12px;
  background: var(--st-input-bg);
  color: var(--st-input-fg);
}
.still-public-main :is(input, textarea)::placeholder { color: var(--st-muted-ink); opacity: .72; }
.still-public-main :is(input, select, textarea):focus-visible {
  border-color: var(--st-clay-coral);
  outline: 2px solid color-mix(in srgb, var(--st-clay-coral) 28%, transparent);
  outline-offset: 1px;
  box-shadow: var(--st-focus);
}
.still-public-main label { color: var(--st-muted-ink); }
.still-public-main :is(.overflow-x-auto, .table-scroll) {
  max-width: 100%;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  -webkit-overflow-scrolling: touch;
}

/* Legacy palette utilities are translated to semantic surfaces, not layouts. */
.still-public-main :is(.bg-white, .bg-white\/30, .bg-white\/40, .bg-white\/50, .bg-white\/60, .bg-white\/70, .bg-white\/80, .bg-white\/90) {
  background-color: var(--st-soft-surface);
  border-color: var(--st-line);
}
.still-public-main :is(.bg-teal-50, .bg-emerald-50, .bg-cyan-50, .bg-gray-50, .bg-slate-50) {
  background-color: var(--st-paper-muted);
}
.still-public-main :is(.text-gray-900, .text-gray-800, .text-slate-900, .text-slate-800) { color: var(--st-forest-ink); }
.still-public-main :is(.text-gray-700, .text-gray-600, .text-gray-500, .text-slate-700, .text-slate-600, .text-slate-500) { color: var(--st-muted-ink); }
.still-public-main :is(.border-white\/70, .border-white\/80, .border-white\/90, .border-gray-100, .border-gray-200, .border-slate-100, .border-slate-200) { border-color: var(--st-line); }
.still-public-main :is(button, a).bg-teal-600,
.still-public-main :is(button, a).bg-teal-700,
.still-public-main :is(button, a).bg-cyan-600,
.still-public-main :is(button, a).bg-cyan-700,
.still-public-main :is(button, a)[class*="bg-gradient-to-r"][class*="from-teal"] {
  background: var(--st-volt-citron);
  color: var(--forest);
  border-color: var(--st-volt-citron);
}
.still-public-main :is(button, a).bg-teal-600:hover,
.still-public-main :is(button, a).bg-teal-700:hover,
.still-public-main :is(button, a).bg-cyan-600:hover,
.still-public-main :is(button, a).bg-cyan-700:hover,
.still-public-main :is(button, a)[class*="bg-gradient-to-r"][class*="from-teal"]:hover {
  background: var(--st-volt-citron);
  color: var(--forest);
  border-color: var(--st-volt-citron);
}

/* The date picker is a shared vendor control, so its skin remains component-wide. */
.still-public-main .react-datepicker {
  overflow: hidden;
  border: 1px solid var(--st-line);
  border-radius: 16px;
  background: var(--st-soft-surface);
  color: var(--st-forest-ink);
  box-shadow: var(--st-shadow);
}
.still-public-main .react-datepicker__header { background: var(--st-paper-muted); border-color: var(--st-line); }
.still-public-main :is(.react-datepicker__current-month, .react-datepicker-time__header, .react-datepicker-year-header) {
  color: var(--st-forest-ink);
  font-family: var(--st-serif);
}
.still-public-main :is(.react-datepicker__day--selected, .react-datepicker__day--keyboard-selected) {
  background: var(--st-action-primary-bg);
  color: var(--st-action-primary-fg);
  border-radius: 50%;
}
.still-public-main .react-datepicker__day:hover {
  background: var(--st-volt-citron);
  color: var(--st-deep-forest);
  border-radius: 50%;
}
.still-public-main .react-datepicker__day-name { color: var(--st-muted-ink); }

/* The interior shell establishes a shared editorial content boundary.
   Individual routes still own their own composition, cards and typography. */
.still-interior-main {
  min-width: 0;
  max-width: 100%;
  background: var(--st-warm-paper);
  color: var(--st-forest-ink);
}
.still-interior-main .page-shell {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  min-height: 76vh;
  padding: calc(var(--header, 86px) + clamp(34px, 5vw, 66px)) 0 clamp(64px, 7vw, 96px);
  background: var(--st-warm-paper);
  color: var(--st-forest-ink);
}
.still-interior-main :is(.page-shell > .wrap, .page-shell > .max-w-7xl, .page-shell > .max-w-6xl, .page-shell > .max-w-5xl) {
  width: min(var(--max, 1440px), calc(100% - 64px));
  max-width: var(--max, 1440px);
  margin-inline: auto;
}
.still-interior-main .page-top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 22px;
  margin-bottom: 34px;
}
.still-interior-main :is(.page-top h1, .contact-editorial h1, .still-gallery-title) {
  max-width: 900px;
  font-family: var(--st-serif);
  font-weight: 400;
  letter-spacing: -.055em;
  line-height: .96;
  text-wrap: balance;
  color: var(--st-forest-ink);
}
.still-interior-main :is(.page-top p:not(.eyebrow), .contact-lead) {
  max-width: 650px;
  color: var(--st-muted-ink);
  line-height: 1.85;
}
.still-interior-main :is(input:not([type=checkbox]):not([type=radio]):not([type=file]), select, textarea) {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  min-height: 46px;
  padding: 11px 13px;
  border: 1px solid var(--st-input-border);
  border-radius: 11px;
  background: var(--st-input-bg);
  color: var(--st-input-fg);
}
.still-interior-main textarea { min-height: 116px; resize: vertical; }
.still-interior-main :is(input, textarea)::placeholder { color: var(--st-muted-ink); opacity: .75; }
.still-interior-main :is(input, select, textarea):focus-visible {
  outline: 2px solid color-mix(in srgb, var(--st-clay-coral) 24%, transparent);
  outline-offset: 1px;
  border-color: var(--st-clay-coral);
}
.still-interior-main .field label,
.still-interior-main .form-note { color: var(--st-muted-ink); }
.still-interior-main .form-note { line-height: 1.75; }
.still-interior-main .filter-row { display: flex; flex-wrap: wrap; gap: 9px; }
.still-interior-main .chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 38px;
  padding: 9px 15px;
  border: 1px solid var(--st-line);
  border-radius: 999px;
  background: var(--st-soft-surface);
  color: var(--st-forest-ink);
  font: 9px var(--st-mono);
  letter-spacing: .1em;
  text-transform: uppercase;
}
.still-interior-main .chip:is(.active, [aria-pressed="true"]) {
  background: var(--st-action-primary-bg);
  border-color: var(--st-action-primary-border);
  color: var(--st-action-primary-fg);
}
.still-interior-main .btn { min-height: 44px; }
.still-interior-main .btn--volt {
  background: var(--st-volt-citron);
  border-color: var(--st-volt-citron);
  color: var(--st-deep-forest);
}
.still-interior-main .btn--outline {
  background: transparent;
  color: var(--st-forest-ink);
  border-color: var(--st-line);
}
.still-interior-main .btn--outline:hover {
  background: var(--st-paper-muted);
  color: var(--st-forest-ink);
  border-color: var(--st-moss-mineral);
}
.still-interior-main .legal-page {
  width: min(900px, calc(100% - 64px));
  max-width: 900px;
  margin-inline: auto;
  padding: clamp(24px, 4vw, 52px);
  border: 1px solid var(--st-line);
  border-radius: var(--st-radius-xl);
  background: var(--st-soft-surface);
  color: var(--st-forest-ink);
  box-shadow: var(--st-shadow);
}
@media (max-width: 767px) {
  .still-interior-main .page-shell { padding: calc(var(--header, 86px) + 30px) 0 62px; }
  .still-interior-main :is(.page-shell > .wrap, .page-shell > .max-w-7xl, .page-shell > .max-w-6xl, .page-shell > .max-w-5xl) { width: calc(100% - 36px); }
  .still-interior-main .page-top { display: block; margin-bottom: 26px; }
  .still-interior-main .legal-page { width: calc(100% - 32px); padding: 24px 20px; }
}
@media (max-width: 420px) {
  .still-public-main { font-size: 14px; }
  .still-interior-main .page-shell { padding-top: calc(var(--header, 86px) + 28px); }
}
@media (prefers-reduced-motion: reduce) {
  .still-public-main :is(a, button, img) { scroll-behavior: auto; transition-duration: .01ms; }
}
:where(.still-public-main, .still-admin-main) { min-width: 0; }
`}</style>
    </>
  );
}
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
      <style jsx global>{`.still-public-main{position:relative;isolation:isolate;min-width:0;color:var(--st-forest-ink);background:var(--st-warm-paper)}
.still-public-main :where(h1,h2,h3){font-family:var(--st-serif)!important;font-weight:400!important;letter-spacing:-.045em;text-wrap:balance}
.still-public-main :where(h1){line-height:.98}
.still-public-main :where(h2){line-height:1.04}
.still-public-main :where(p){text-wrap:pretty}
.still-public-main :where(button,a,input,select,textarea){-webkit-tap-highlight-color:transparent}
.still-public-main :where(input:not([type=checkbox]):not([type=radio]):not([type=file]),select,textarea){min-height:var(--st-control-height);border:1px solid var(--st-line)!important;border-radius:12px!important;background:var(--st-soft-surface)!important;color:var(--st-forest-ink)!important;box-shadow:none;transition:border-color .2s,background .2s,box-shadow .2s}
.still-public-main :where(input,textarea)::placeholder{color:var(--st-muted-ink);opacity:.72}
.still-public-main :where(input,select,textarea):focus{border-color:var(--st-muted-ink)!important;box-shadow:var(--st-focus)!important;outline:none!important}
.still-public-main :where(label){color:var(--st-muted-ink);font-size:11px;font-weight:650;letter-spacing:.035em}
.still-public-main :where(.rounded-3xl){border-radius:var(--st-radius-xl)!important}
.still-public-main :where(.rounded-2xl){border-radius:var(--st-radius-card)!important}
.still-public-main :where(.shadow-xl,.shadow-2xl){box-shadow:var(--st-shadow)!important}
.still-public-main :where(.border-white\\/70,.border-white\\/80,.border-white\\/90,.border-gray-100,.border-gray-200,.border-slate-100,.border-slate-200){border-color:var(--st-line)!important}
.still-public-main :where(button[class*="bg-gradient-to-r"][class*="from-teal"],a[class*="bg-gradient-to-r"][class*="from-teal"],button[class*="bg-cyan-600"],a[class*="bg-cyan-600"]){background:var(--st-forest-ink)!important;color:var(--st-warm-paper)!important;border:1px solid var(--st-forest-ink)!important;box-shadow:0 9px 24px rgba(23,33,27,.13)!important}
.still-public-main :where(button[class*="bg-gradient-to-r"][class*="from-teal"],a[class*="bg-gradient-to-r"][class*="from-teal"],button[class*="bg-cyan-600"],a[class*="bg-cyan-600"]):hover{background:var(--st-volt-citron)!important;color:#17211B!important;border-color:var(--st-volt-citron)!important;box-shadow:0 12px 30px rgba(23,33,27,.12)!important;transform:translateY(-2px)}
.still-public-main :where(.min-h-screen.bg-gradient-to-b,.min-h-screen.bg-gradient-to-br){background:var(--st-warm-paper)!important}
.still-public-main :where(.bg-white\\/30,.bg-white\\/40,.bg-white\\/50,.bg-white\\/60,.bg-white\\/70,.bg-white\\/80,.bg-white\\/90){background:var(--st-soft-surface)!important;border-color:var(--st-line)!important}
.still-public-main :where(.text-gray-900,.text-gray-800,.text-slate-900,.text-slate-800){color:var(--st-forest-ink)!important}
.still-public-main :where(.text-gray-700,.text-gray-600,.text-gray-500,.text-slate-700,.text-slate-600,.text-slate-500){color:var(--st-muted-ink)!important}
.still-public-main :where(.bg-teal-50,.bg-emerald-50,.bg-cyan-50){background:var(--st-paper-muted)!important}
.still-public-main :where(.text-teal-700,.text-teal-800,.text-teal-600,.text-emerald-600,.text-cyan-600){color:var(--st-forest-ink)!important}
.still-public-main :where([class*=cursor-pointer][class*=overflow-hidden]) img{transition:transform .9s var(--st-ease)!important}
.still-public-main :where([class*=cursor-pointer][class*=overflow-hidden]):hover img{transform:scale(1.045)}
.still-public-main :where(.react-datepicker){border:1px solid var(--st-line)!important;border-radius:16px!important;box-shadow:var(--st-shadow)!important;background:var(--st-soft-surface)!important;color:var(--st-forest-ink)!important;overflow:hidden}
.still-public-main :where(.react-datepicker__header){background:var(--st-paper-muted)!important;border-bottom:1px solid var(--st-line)!important}
.still-public-main :where(.react-datepicker__current-month,.react-datepicker-time__header,.react-datepicker-year-header){color:var(--st-forest-ink)!important;font-family:var(--st-serif)}
.still-public-main :where(.react-datepicker__day--selected,.react-datepicker__day--keyboard-selected){background:var(--st-forest-ink)!important;color:var(--st-warm-paper)!important;border-radius:50%!important}
.still-public-main :where(.react-datepicker__day:hover){background:var(--st-volt-citron)!important;color:var(--st-forest-ink)!important;border-radius:50%!important}
.still-public-main :where(.react-datepicker__day-name){color:var(--st-muted-ink)!important}
.still-public-main :where(.max-w-md.bg-white\\/70,.max-w-lg.bg-white\\/70){border:1px solid var(--st-line)!important;border-radius:26px!important;background:var(--st-soft-surface)!important;box-shadow:0 26px 80px rgba(23,33,27,.1)!important}
.still-public-main :where(h1.text-4xl,h1.text-5xl,h1.text-3xl){font-size:clamp(40px,5.4vw,76px)!important;line-height:.96!important;font-weight:400!important;letter-spacing:-.055em!important}
.still-public-main :where(h1 .text-teal-600,h1 .text-transparent,h2 .text-teal-600){color:var(--st-clay-coral)!important;background:none!important;-webkit-text-fill-color:currentColor!important}
html[data-theme=dark] .still-public-main :where(input,select,textarea){background:var(--st-soft-surface)!important;color:var(--st-forest-ink)!important;border-color:var(--st-line)!important}
html[data-theme=dark] .still-public-main :where(.bg-white,.bg-white\\/50,.bg-white\\/60,.bg-white\\/70,.bg-white\\/80,.bg-white\\/90){background:var(--st-soft-surface)!important;color:var(--st-forest-ink)!important;border-color:var(--st-line)!important}
html[data-theme=dark] .still-public-main :where(.bg-teal-50,.bg-emerald-50,.bg-cyan-50,.bg-gray-50,.bg-slate-50){background:var(--st-paper-muted)!important}
html[data-theme=dark] .still-public-main :where(.text-gray-900,.text-gray-800,.text-slate-900,.text-slate-800){color:var(--st-forest-ink)!important}
html[data-theme=dark] .still-public-main :where(.text-gray-700,.text-gray-600,.text-gray-500,.text-slate-700,.text-slate-600,.text-slate-500){color:var(--st-muted-ink)!important}
html[data-theme=dark] .still-public-main :where(.border-gray-100,.border-gray-200,.border-slate-100,.border-slate-200){border-color:var(--st-line)!important}
@media(max-width:767px){.still-public-main :where(.max-w-7xl,.max-w-6xl){padding-inline:18px}
.still-public-main :where(h1.text-4xl,h1.text-5xl,h1.text-3xl){font-size:clamp(38px,10vw,58px)!important}}
@media(max-width:480px){.still-public-main :where(.max-w-7xl,.max-w-6xl){padding-inline:14px}}
@media(prefers-reduced-motion:reduce){.still-public-main :where(img,button,a){transition:none!important}}
.still-public-main{min-width:0;width:100%;max-width:100%;overflow-y:visible;background:var(--bg);color:var(--text)}
.still-public-main :where(main,section,article,div,form){min-width:0}
.still-public-main :where(img,video,svg,canvas){max-width:100%}
.still-public-main :where(input,select,textarea,button){max-width:100%}
.still-public-main :where(p,h1,h2,h3,h4,a,span,label){overflow-wrap:anywhere}
.still-public-main :where(table){width:100%;border-collapse:collapse}
.still-public-main :where(.overflow-x-auto,.table-scroll){max-width:100%;overscroll-behavior-x:contain}
.still-interior-main{min-width:0;max-width:100%;background:var(--bg);color:var(--text)}
.still-interior-main :where(section,article,aside,div,form,main){min-width:0}
.still-interior-main :where(img,video,svg,canvas){max-width:100%}
.still-interior-main :where(input,select,textarea,button){max-width:100%;min-width:0}
.still-interior-main :where(p,h1,h2,h3,h4,a,span,label,strong){overflow-wrap:anywhere}
.still-interior-main :where(.max-w-6xl,.max-w-7xl){width:min(var(--max),calc(100% - 64px));margin-inline:auto}
.still-interior-main :where(.bg-gradient-to-b,.bg-gradient-to-br,.bg-gradient-to-r){background-image:none!important;background-color:var(--bg)!important}
.still-interior-main :where(.bg-white,.bg-white\\/40,.bg-white\\/50,.bg-white\\/60,.bg-white\\/70,.bg-white\\/80,.bg-white\\/90){background-color:var(--panel)!important}
.still-interior-main :where(.bg-teal-50,.bg-teal-50\\/20,.bg-teal-50\\/30,.bg-teal-100,.bg-emerald-50){background-color:var(--panel-2)!important}
.still-interior-main :where(.bg-teal-500,.bg-teal-600,.bg-emerald-500,.bg-emerald-600,.bg-gradient-to-r){background-image:none!important;background-color:var(--forest)!important;color:var(--paper)!important}
.still-interior-main :where(.text-gray-800,.text-gray-900,.text-slate-800,.text-slate-900,.text-teal-700,.text-teal-800,.text-emerald-700){color:var(--text)!important}
.still-interior-main :where(.text-gray-500,.text-gray-600,.text-slate-500,.text-slate-600,.text-teal-600,.text-emerald-600){color:var(--sub)!important}
.still-interior-main :where(.border-white,.border-white\\/50,.border-white\\/60,.border-white\\/70,.border-white\\/80,.border-gray-100,.border-gray-200,.border-teal-100){border-color:var(--border)!important}
.still-interior-main :where(.shadow-lg,.shadow-xl,.shadow-2xl){box-shadow:var(--shadow-sm)!important}
.still-interior-main :where(.rounded-3xl){border-radius:var(--radius-lg)!important}
.still-interior-main :where(input,select,textarea){border-color:var(--border)!important;background:var(--panel)!important;color:var(--text)!important}
.still-interior-main :where(input,select,textarea)::placeholder{color:var(--muted)!important}
.still-interior-main :where(table){width:100%;border-collapse:collapse}
.still-interior-main :where(.overflow-x-auto,.table-scroll){max-width:100%;overscroll-behavior-x:contain}
.still-interior-main :where(.animate-pulse,.animate-shimmer,.animate-shine){animation-duration:1.8s}
.still-interior-main .still-room-card{background:var(--panel)!important;border-color:var(--border)!important}
.still-interior-main .still-room-card :where(h3){color:var(--text)!important}
.still-interior-main .still-room-card :where(p){color:var(--sub)!important}
.still-interior-main .still-room-card :where(a){background:var(--forest)!important;color:var(--paper)!important}
@media(max-width:767px){.still-interior-main :where(.max-w-6xl,.max-w-7xl){width:calc(100% - 36px)}}
@media print{body:has(.booking-voucher) .still-public-main{padding:0!important}}
.still-public-main,.still-public-main > *{ min-width:0; max-width:100%; }
.still-public-main{ width:100%; }
.still-public-main > :where(div, section, article){ min-width:0; }
.still-public-main :where(.max-w-7xl, .max-w-6xl, .max-w-5xl, .max-w-4xl, .max-w-3xl){ min-width:0; }
.still-public-main :where(img, video, svg, iframe, canvas){ max-width:100%; }
.still-public-main :where(input, select, textarea, button){ max-width:100%; min-width:0; }
.still-public-main :where(.overflow-x-auto, .table-scroll){ max-width:100%; overflow-x:auto; overscroll-behavior-x:contain; }
.still-interior-main :where(h1,h2,h3,h4){
  font-family:var(--display)!important; font-weight:400!important; letter-spacing:-.045em; text-wrap:balance;
}
.still-interior-main :where(h1,.display){ font-size:clamp(42px,5.5vw,74px); line-height:.96; }
.still-interior-main :where(h2){ font-size:clamp(28px,3.6vw,44px); line-height:1.02; }
.still-interior-main :where(h3,h4){ line-height:1.12; }
.still-interior-main :where(.page-shell){ width:100%; min-width:0; padding:calc(var(--header,86px) + 46px) 0 88px; background:var(--bg); color:var(--text); }
.still-interior-main :where(.page-shell > .wrap,.page-shell > .max-w-6xl,.page-shell > .max-w-7xl){ width:min(var(--max,1440px),calc(100% - 64px)); max-width:var(--max,1440px); margin-inline:auto; }
.still-interior-main :where(.page-top){ margin-bottom:38px; }
.still-interior-main :where(.page-top h1){ max-width:850px; font:400 clamp(46px,6.2vw,82px)/.92 var(--display)!important; letter-spacing:-.06em; }
.still-interior-main :where(.page-top p:not(.eyebrow)){ max-width:620px; margin-top:15px; color:var(--sub); font-size:13px; line-height:1.85; }
.still-interior-main :where(.panel,.detail-panel,.auth-card,.voucher,.legal-copy){ border:1px solid var(--border)!important; border-radius:var(--radius-xl,24px)!important; background:var(--panel)!important; color:var(--text); box-shadow:var(--shadow-sm); }
.still-interior-main :where(input,select,textarea){ min-height:46px; border:1px solid var(--border)!important; border-radius:10px; background:var(--panel)!important; color:var(--text)!important; }
.still-interior-main :where(input,select,textarea)::placeholder{ color:var(--sub)!important; opacity:.75; }
.still-interior-main :where(input:focus,select:focus,textarea:focus){ outline:none; border-color:var(--coral)!important; box-shadow:0 0 0 3px color-mix(in srgb,var(--coral) 15%,transparent); }
.still-interior-main :where(.filter-row){ display:flex; flex-wrap:wrap; gap:9px; }
.still-interior-main :where(.chip){ min-height:38px; padding:9px 15px; border:1px solid var(--border); border-radius:999px; background:var(--panel); color:var(--text); font:10px var(--mono); letter-spacing:.09em; text-transform:uppercase; }
.still-interior-main :where(.chip.active,.chip[aria-pressed="true"]){ border-color:var(--forest); background:var(--forest); color:var(--paper); }
.still-interior-main :where(.form-note){ color:var(--sub); font-size:11px; line-height:1.75; }
.still-interior-main :where(.text-link){ color:var(--text); border-color:var(--text); }
.still-interior-main :where(button[class~="bg-teal-500"],button[class~="bg-teal-600"],button[class~="bg-teal-700"],button[class~="bg-cyan-600"],button[class~="bg-cyan-700"],button[class~="bg-cyan-800"],button[class~="bg-emerald-600"],button[class~="bg-emerald-700"]),.still-interior-main :where(a[class~="bg-teal-500"],a[class~="bg-teal-600"],a[class~="bg-teal-700"],a[class~="bg-cyan-600"],a[class~="bg-cyan-700"],a[class~="bg-cyan-800"],a[class~="bg-emerald-600"],a[class~="bg-emerald-700"]){
  background:var(--volt)!important; background-image:none!important; color:var(--forest)!important;
  border-color:var(--volt)!important; box-shadow:none!important;
}
.still-interior-main :where([class~="bg-teal-500"],[class~="bg-teal-600"],[class~="bg-teal-700"],[class~="bg-cyan-600"],[class~="bg-cyan-700"],[class~="bg-cyan-800"],[class~="bg-emerald-600"],[class~="bg-emerald-700"]){
  background-color:var(--volt)!important; color:var(--forest)!important; border-color:var(--volt)!important;
}
.still-interior-main :where([class~="text-teal-500"],[class~="text-teal-600"],[class~="text-teal-700"],[class~="text-teal-800"],[class~="text-cyan-500"],[class~="text-cyan-600"],[class~="text-cyan-700"],[class~="text-cyan-800"],[class~="text-emerald-600"],[class~="text-emerald-700"]){ color:var(--coral)!important; }
.still-interior-main :where([class~="bg-teal-50"],[class~="bg-teal-100"],[class~="bg-cyan-50"],[class~="bg-cyan-100"],[class~="bg-emerald-50"],[class~="bg-emerald-100"]){ background:var(--panel-2)!important; color:var(--text)!important; border-color:var(--border)!important; }
.still-interior-main :where([class~="text-slate-900"],[class~="text-slate-800"],[class~="text-gray-900"],[class~="text-gray-800"]){ color:var(--text)!important; }
.still-interior-main :where([class~="text-slate-700"],[class~="text-slate-600"],[class~="text-slate-500"],[class~="text-gray-700"],[class~="text-gray-600"],[class~="text-gray-500"]){ color:var(--sub)!important; }
.still-interior-main :where([class~="bg-white"],[class~="bg-white/40"],[class~="bg-white/50"],[class~="bg-white/60"],[class~="bg-white/70"],[class~="bg-white/80"],[class~="bg-white/90"]){ background:var(--panel)!important; }
.still-interior-main :where([class~="border-slate-100"],[class~="border-slate-200"],[class~="border-gray-100"],[class~="border-gray-200"],[class~="border-cyan-100"],[class~="border-cyan-200"],[class~="border-teal-100"],[class~="border-teal-200"]){ border-color:var(--border)!important; }
@media(max-width:767px){.still-interior-main :where(.page-shell > .wrap,.page-shell > .max-w-6xl,.page-shell > .max-w-7xl){ width:calc(100% - 36px); }}
.still-interior-main .page-shell{
  padding:calc(var(--header,86px) + 58px) 0 90px;
}
.still-interior-main .still-guest-booking-detail{
  padding:calc(var(--header,86px) + 30px) 20px 64px!important;
}
.still-interior-main .legal-page{
  margin-top:calc(var(--header,86px) + 26px);
}
.still-interior-main .still-rooms-filter-row{
  width:100%;
  margin:-12px 0 28px;
  overflow-x:auto;
  padding:4px 1px 10px;
  scrollbar-width:thin;
  scrollbar-color:var(--moss) transparent;
}
.still-interior-main .still-rooms-filter-row .chip{
  flex:0 0 auto;
  white-space:nowrap;
}
.still-interior-main .still-rooms-filter-row .chip.active{
  background:var(--forest);
  color:var(--paper);
  border-color:var(--forest);
}
@media(max-width:640px){.still-interior-main .page-shell{ padding:calc(var(--header,86px) + 30px) 0 64px; }
.still-interior-main .still-guest-booking-detail{ padding:calc(var(--header,86px) + 24px) 16px 34px!important; }
.still-interior-main .still-rooms-filter-row{ margin:-4px 0 20px; flex-wrap:nowrap; }}
@media(prefers-reduced-motion:reduce){.still-interior-main .still-rooms-filter-row .chip{ transition:none!important; }}
:where(.still-public-main, .still-admin-main){ min-width: 0; }
:where(.still-public-main img, .still-admin-main img){ height: auto; }
:where(.still-public-main table, .still-admin-main table){ border-collapse: separate; border-spacing: 0; }
.still-interior-main{ min-width: 0; }
.still-interior-main .page-shell{
  width: 100%;
  min-width: 0;
  padding: calc(var(--header) + clamp(34px, 5vw, 66px)) 0 clamp(64px, 7vw, 96px);
  background: var(--bg);
  color: var(--text);
}
.still-interior-main :where(.page-shell > .wrap, .page-shell > .max-w-7xl, .page-shell > .max-w-6xl, .page-shell > .max-w-5xl){
  width: min(var(--max), calc(100% - 64px));
  max-width: var(--max);
  margin-inline: auto;
}
.still-interior-main :where(.page-top, .contact-editorial){ min-width: 0; }
.still-interior-main :where(.page-top h1, .contact-editorial h1, .legal-page h1){
  max-width: 900px;
  font-family: var(--display);
  font-weight: 400;
  letter-spacing: -.055em;
  line-height: .96;
  text-wrap: balance;
}
.still-interior-main :where(.page-top p, .contact-editorial p){
  max-width: 650px;
  color: var(--sub);
  line-height: 1.85;
}
.still-interior-main :where(.panel, .detail-panel, .auth-card, .legal-copy, .voucher){
  min-width: 0;
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  background: var(--panel);
  color: var(--text);
  box-shadow: var(--shadow-sm);
}
.still-interior-main :where(input:not([type="checkbox"]):not([type="radio"]):not([type="file"]), select, textarea){
  min-width: 0;
  max-width: 100%;
  min-height: 46px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--panel);
  color: var(--text);
}
.still-interior-main :where(textarea){ min-height: 112px; resize: vertical; }
.still-interior-main :where(input::placeholder, textarea::placeholder){ color: var(--sub); opacity: .75; }
.still-interior-main :where(input:focus, select:focus, textarea:focus){
  border-color: var(--coral) !important;
  outline: none;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--coral) 16%, transparent);
}
.still-interior-main :where(.btn, button[class*="bg-teal-"], button[class*="bg-cyan-"], button[class*="bg-emerald-"]){
  min-height: 42px;
}
.still-interior-main :where(.btn--volt, button[class*="bg-teal-600"], button[class*="bg-cyan-600"], button[class*="bg-emerald-600"]){
  background: var(--volt);
  color: var(--forest);
  border-color: var(--volt);
}
.still-interior-main :where(.filter-row){ display: flex; flex-wrap: wrap; gap: 9px; }
.still-interior-main :where(.chip){ flex: 0 0 auto; min-height: 38px; white-space: nowrap; }
.still-interior-main :where(.empty-state, [role="status"]){ min-width: 0; }
.still-interior-main .legal-page{
  width: min(900px, calc(100% - 64px));
  max-width: 900px;
  margin-inline: auto;
  padding: clamp(24px, 4vw, 52px);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  background: var(--panel);
  color: var(--text);
  box-shadow: var(--shadow-sm);
}
@media (max-width: 767px){.still-interior-main .page-shell{ padding: calc(var(--header) + 34px) 0 64px; }
.still-interior-main :where(.page-shell > .wrap, .page-shell > .max-w-7xl, .page-shell > .max-w-6xl, .page-shell > .max-w-5xl){ width: calc(100% - 36px); }
.still-interior-main .page-top{ display: flex; flex-direction: column; align-items: flex-start; gap: 14px; margin-bottom: 26px; }
.still-interior-main .page-top h1{ font-size: clamp(38px, 10vw, 58px); }
.still-interior-main .legal-page{ width: calc(100% - 32px); margin-top: calc(var(--header) + 18px); padding: 24px 20px; }}
@media (max-width: 420px){.still-interior-main .page-shell{ padding-top: calc(var(--header) + 28px); }}
:where(.still-public-main,.still-admin-main,.admin-reference-page){min-width:0}
.still-interior-main{min-width:0}
.still-interior-main .page-shell{width:100%;min-width:0;min-height:76vh;padding:calc(var(--header,86px) + clamp(38px,5vw,68px)) 0 clamp(64px,7vw,96px);background:var(--bg);color:var(--text)}
.still-interior-main :where(.page-shell>.wrap,.page-shell>.max-w-7xl,.page-shell>.max-w-6xl,.page-shell>.max-w-5xl){width:min(var(--max,1440px),calc(100% - 64px));max-width:var(--max,1440px);margin-inline:auto}
.still-interior-main .page-top{display:flex;align-items:flex-end;justify-content:space-between;gap:28px;margin-bottom:34px}
.still-interior-main .page-top h1,.still-interior-main .contact-editorial h1,.still-interior-main .still-gallery-title{font:400 clamp(48px,6.2vw,82px)/.93 var(--display)!important;letter-spacing:-.06em;text-wrap:balance;color:var(--text);margin:12px 0}
.still-interior-main .page-top p:not(.eyebrow),.still-interior-main .contact-lead{max-width:620px;color:var(--sub);font-size:13px;line-height:1.9}
.still-interior-main :where(.panel,.detail-panel,.auth-card,.legal-copy,.voucher){min-width:0;border:1px solid var(--border)!important;border-radius:var(--radius-xl)!important;background:var(--panel)!important;color:var(--text);box-shadow:var(--shadow-sm)}
.still-interior-main :where(.panel h2,.detail-panel h2){font:400 clamp(25px,3vw,34px)/1.06 var(--display);letter-spacing:-.035em;color:var(--text)}
.still-interior-main :where(input:not([type="checkbox"]):not([type="radio"]):not([type="file"]),select,textarea){width:100%;min-width:0;max-width:100%;min-height:46px;padding:11px 13px;border:1px solid var(--border)!important;border-radius:11px;background:var(--bg)!important;color:var(--text)!important;box-shadow:none}
.still-interior-main :where(textarea){min-height:116px;resize:vertical}
.still-interior-main :where(input::placeholder,textarea::placeholder){color:var(--sub)!important;opacity:.75}
.still-interior-main :where(input:focus,select:focus,textarea:focus){outline:none;border-color:var(--coral)!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--coral) 16%,transparent)}
.still-interior-main .field label{color:var(--sub);font:9px var(--mono);letter-spacing:.12em;text-transform:uppercase}
.still-interior-main .form-note{color:var(--sub);line-height:1.75}
.still-interior-main .filter-row{display:flex;flex-wrap:wrap;gap:9px}
.still-interior-main .chip{min-height:38px;padding:9px 15px;border:1px solid var(--border);border-radius:999px;background:var(--panel);color:var(--text);font:9px var(--mono);letter-spacing:.1em;text-transform:uppercase}
.still-interior-main .chip.active,.still-interior-main .chip[aria-pressed="true"]{background:var(--forest);border-color:var(--forest);color:var(--paper)}
.still-interior-main .btn{min-height:46px;font:10px var(--mono);letter-spacing:.09em;text-transform:uppercase}
.still-interior-main .btn--volt{background:var(--volt)!important;color:var(--forest)!important;border-color:var(--volt)!important}
.still-interior-main .btn--outline{background:transparent;color:var(--text);border-color:var(--border)}
.still-interior-main .btn--outline:hover{background:var(--volt);color:var(--forest);border-color:var(--volt)}
@media(max-width:767px){.still-interior-main .page-shell{padding:calc(var(--header,68px) + 30px) 0 62px}
.still-interior-main :where(.page-shell>.wrap,.page-shell>.max-w-7xl,.page-shell>.max-w-6xl,.page-shell>.max-w-5xl){width:calc(100% - 36px)}
.still-interior-main .page-top{display:block;margin-bottom:26px}
.still-interior-main .page-top h1{font-size:clamp(39px,10vw,60px)!important}}
.still-interior-main .still-guest-booking-detail{padding:calc(var(--header,68px) + 26px) 0 76px!important}
.still-public-main{ min-width:0; }
.still-public-main :where(*){ min-width:0; }
.still-public-main :where(h1,h2,h3,h4){
  text-wrap:balance;
}
.still-public-main :where(.eyebrow){
  color:var(--st-clay-coral);
  font:9px/1.5 var(--st-mono);
  letter-spacing:.16em;
  text-transform:uppercase;
}
.still-public-main :where(.form-note){
  color:var(--st-muted-ink);
  font-size:11px;
  line-height:1.75;
}
.still-public-main :where(.panel,.detail-panel,.auth-card,.voucher){
  border:1px solid var(--st-line)!important;
  border-radius:22px!important;
  background:var(--st-soft-surface)!important;
  color:var(--st-forest-ink)!important;
  box-shadow:0 14px 42px rgba(23,33,27,.055)!important;
}
.still-public-main :where(input:not([type=checkbox]):not([type=radio]):not([type=file]),select,textarea){
  min-height:46px;
  max-width:100%;
  border:1px solid var(--st-line)!important;
  border-radius:11px!important;
  background:var(--st-warm-paper)!important;
  color:var(--st-forest-ink)!important;
  box-shadow:none!important;
}
.still-public-main :where(textarea){ min-height:112px;resize:vertical; }
.still-public-main :where(input::placeholder,textarea::placeholder){ color:var(--st-muted-ink)!important;opacity:.72; }
.still-public-main :where(input:focus,select:focus,textarea:focus){
  outline:0!important;
  border-color:var(--st-clay-coral)!important;
  box-shadow:0 0 0 3px color-mix(in srgb,var(--st-clay-coral) 15%,transparent)!important;
}
.still-public-main :where(button,a){ -webkit-tap-highlight-color:transparent; }
.still-public-main :where(.btn){
  min-height:44px;
  border-radius:999px;
  font:9px/1.2 var(--st-mono);
  letter-spacing:.1em;
  text-transform:uppercase;
  transition:transform .22s ease,background .22s ease,color .22s ease,border-color .22s ease,box-shadow .22s ease;
}
.still-public-main :where(.btn--volt){
  background:var(--st-volt-citron)!important;border-color:var(--st-volt-citron)!important;color:#17211B!important;
}
.still-public-main :where(.btn--volt:hover){
  background:var(--st-deep-forest)!important;border-color:var(--st-deep-forest)!important;color:var(--st-volt-citron)!important;
}
.still-public-main :where(.btn--outline){
  background:transparent!important;border:1px solid var(--st-line)!important;color:var(--st-forest-ink)!important;
}
.still-public-main :where(.btn--outline:hover){
  background:var(--st-paper-muted)!important;border-color:var(--st-moss-mineral)!important;color:var(--st-forest-ink)!important;
}
.still-interior-main .page-shell{
  min-height:78vh;
  background:var(--st-warm-paper);
  color:var(--st-forest-ink);
}
.still-interior-main .page-top{
  display:flex;
  align-items:flex-end;
  justify-content:space-between;
  flex-wrap:wrap;
  gap:22px;
  margin-bottom:34px;
}
.still-interior-main .page-top h1,.still-interior-main .still-gallery-title{
  margin:12px 0;
  font:400 clamp(48px,6.2vw,86px)/.92 var(--st-serif)!important;
  letter-spacing:-.06em;
  color:var(--st-forest-ink)!important;
}
.still-interior-main .page-top h1 em,.still-interior-main .still-gallery-title em{ color:var(--st-clay-coral);font-style:italic; }
.still-interior-main .page-top p:not(.eyebrow){ max-width:640px;color:var(--st-muted-ink);font-size:13px;line-height:1.9; }
html[data-theme=dark] .still-interior-main .page-shell{ background:var(--st-warm-paper);color:var(--st-forest-ink); }
html[data-theme=dark] .still-public-main :where(.bg-white,.bg-white\\/50,.bg-white\\/60,.bg-white\\/70,.bg-white\\/80,.bg-white\\/90){
  background:var(--st-soft-surface)!important;color:var(--st-forest-ink)!important;border-color:var(--st-line)!important;
}
html[data-theme=dark] .still-public-main :where(.text-gray-900,.text-gray-800,.text-gray-700,.text-slate-900,.text-slate-800){ color:var(--st-forest-ink)!important; }
html[data-theme=dark] .still-public-main :where(.text-gray-600,.text-gray-500,.text-slate-600,.text-slate-500){ color:var(--st-muted-ink)!important; }
html[data-theme=dark] .still-public-main :where(.border-gray-100,.border-gray-200,.border-slate-100,.border-slate-200){ border-color:var(--st-line)!important; }
@media(max-width:767px){.still-interior-main .page-top{ align-items:flex-start;flex-direction:column;gap:12px; }
.still-interior-main .page-top h1,.still-interior-main .still-gallery-title{ font-size:clamp(40px,10vw,62px)!important; }}
.still-public-main,.still-public-main>*,.still-interior-main{min-width:0;max-width:100%}
.still-public-main{width:100%}
.still-public-main :where(p,li,small,label,strong,span){overflow-wrap:anywhere}
.still-public-main :where(h1,h2,h3,h4){text-wrap:balance}
:where(.still-public-main button,.still-admin-main button,.admin-reference-page button){min-height:40px}
:where(.still-public-main input,.still-public-main select,.still-public-main textarea,.still-admin-main input,.still-admin-main select,.still-admin-main textarea){min-width:0;max-width:100%}
@media(max-width:420px){.still-public-main{font-size:14px}
.still-public-main .page-top{gap:12px}}
.still-public-main :where(a,button)[class*="bg-yellow"],.still-public-main :where(a,button)[class*="bg-amber"]{color:#17211B!important}
.still-public-main :where(a,button)[class*="bg-yellow"]:hover,.still-public-main :where(a,button)[class*="bg-amber"]:hover{color:#17211B!important}


.layout{min-width:0;width:100%;max-width:100%}
`}</style>
    </>
  );
}
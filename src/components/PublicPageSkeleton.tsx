type Variant =
  | "home" | "about" | "contact" | "gallery" | "booking" | "rooms" | "room"
  | "auth" | "bookings" | "bookingDetail" | "voucher" | "legal" | "cookie" | "generic";

const config: Record<Variant, { label: string; title: string; description: string; blocks: number }> = {
  home: { label: "STILL / A COASTAL STATE OF MIND", title: "A slower way to feel alive.", description: "A considered stay, shaped by the sea.", blocks: 3 },
  about: { label: "THE PROPERTY / OUR STORY", title: "A story shaped by the sea.", description: "Thoughtful spaces, meaningful details and a sense of place.", blocks: 3 },
  contact: { label: "STILL / GET IN TOUCH", title: "A conversation starts somewhere.", description: "Find the property details and send a note to the team.", blocks: 2 },
  gallery: { label: "THE PROPERTY / GALLERY", title: "Collected moments.", description: "A closer look at the rooms, spaces and details.", blocks: 8 },
  booking: { label: "YOUR STAY / RESERVATION", title: "Make room for a little wonder.", description: "Confirm the details of your stay.", blocks: 2 },
  rooms: { label: "THE COLLECTION / FIND YOUR ROOM", title: "A space to settle in.", description: "Explore room details, guest capacity, amenities and nightly rates.", blocks: 3 },
  room: { label: "THE COLLECTION / ROOM DETAILS", title: "A space to settle in.", description: "Room details, availability and guest information.", blocks: 3 },
  auth: { label: "GUEST ACCOUNT / SECURE ACCESS", title: "Your stay, thoughtfully considered.", description: "Preparing your secure guest account.", blocks: 4 },
  bookings: { label: "GUEST SPACE / RESERVATION HISTORY", title: "Your stays, all in one place.", description: "Preparing the details of your reservations.", blocks: 3 },
  bookingDetail: { label: "GUEST SPACE / RESERVATION DETAIL", title: "Your reservation details.", description: "Preparing your booking information and price summary.", blocks: 4 },
  voucher: { label: "GUEST DOCUMENT / RESERVATION", title: "Your stay confirmation.", description: "Preparing your reservation document.", blocks: 4 },
  legal: { label: "LEGAL / GUEST INFORMATION", title: "Clear information, considered carefully.", description: "Preparing the property information and guest policies.", blocks: 4 },
  cookie: { label: "PRIVACY CONTROLS / YOUR CHOICE", title: "Your privacy, your choice.", description: "Preparing your consent preferences.", blocks: 2 },
  generic: { label: "STILL / THE GUEST EXPERIENCE", title: "Your stay, thoughtfully considered.", description: "Preparing the details for your visit.", blocks: 3 },
};

function SkeletonLine({ className = "" }: { className?: string }) {
  return <span className={"still-route-skeleton-line " + className} aria-hidden="true" />;
}

export default function PublicPageSkeleton({ variant = "generic" }: { variant?: Variant }) {
  const page = config[variant];
  const home = variant === "home";
  const about = variant === "about";
  const gallery = variant === "gallery";
  const split = variant === "contact" || variant === "booking" || variant === "room";
  const auth = variant === "auth";
  const bookings = variant === "bookings";
  const bookingDetail = variant === "bookingDetail";
  const voucher = variant === "voucher";
  const legal = variant === "legal";
  const cookie = variant === "cookie";

  return (
    <>
      <style>{`@keyframes still-skeleton-shimmer{100%{transform:translateX(100%)}}@keyframes still-booking-shimmer{to{background-position-x:-220%}}@keyframes still-account-shimmer{0%{background-position:100% 0}100%{background-position:-100% 0}}
.still-public-skeleton{min-height:68vh;padding:36px 0 90px;background:var(--bg);color:var(--text)}
.still-public-skeleton .skeleton-heading{max-width:760px;margin:0 auto 42px;text-align:center}
.still-public-skeleton .skeleton-heading-left{margin-left:0;text-align:left}
.still-public-skeleton .skeleton-line{height:12px;border-radius:5px;background:var(--panel-2);position:relative;overflow:hidden}
.still-public-skeleton .skeleton-line:after,.still-public-skeleton .skeleton-media:after,.still-public-skeleton .skeleton-button:after{content:"";position:absolute;inset:0;transform:translateX(-100%);background:linear-gradient(90deg,transparent,rgba(217,251,98,.12),transparent);animation:still-skeleton-shimmer 1.8s ease-in-out infinite}
.still-public-skeleton .skeleton-eyebrow{width:92px;height:8px;margin:0 auto 18px;background:var(--panel-2)}
.still-public-skeleton .skeleton-heading-left .skeleton-eyebrow{margin-left:0}
.still-public-skeleton .skeleton-title{width:min(76%,520px);height:clamp(34px,5vw,62px);margin:0 auto 16px;border-radius:8px}
.still-public-skeleton .skeleton-heading-left .skeleton-title{margin-left:0}
.still-public-skeleton .skeleton-description{width:min(78%,410px);height:10px;margin:0 auto}
.still-public-skeleton .skeleton-heading-left .skeleton-description{margin-left:0}
.still-public-skeleton .skeleton-filter-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;padding:14px;margin:0 0 24px;border:1px solid var(--border);border-radius:16px;background:var(--panel)}
.still-public-skeleton .skeleton-filter-row .skeleton-line{height:42px;border:1px solid var(--border);background:var(--bg)}
.still-public-skeleton .skeleton-card-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.still-public-skeleton .skeleton-card{overflow:hidden;border:1px solid var(--border);border-radius:var(--radius-lg);background:var(--panel)}
.still-public-skeleton .skeleton-media{height:245px;position:relative;overflow:hidden;background:var(--panel-2)}
.still-public-skeleton .skeleton-card-body{display:grid;gap:12px;padding:20px}
.still-public-skeleton .skeleton-card-body .skeleton-eyebrow{width:72px;margin:0}
.still-public-skeleton .skeleton-card-title{height:24px;width:68%}
.still-public-skeleton .skeleton-short{width:62%}
.still-public-skeleton .skeleton-button{position:relative;overflow:hidden;height:42px;margin-top:7px;border-radius:999px;background:var(--panel-2)}
.still-public-skeleton .skeleton-room-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
@media(max-width:760px){.still-public-skeleton-home{padding-top:calc(72px + 36px)}
.still-public-skeleton .skeleton-filter-row{grid-template-columns:1fr 1fr}
.still-public-skeleton .skeleton-card-grid,.still-public-skeleton .skeleton-room-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.still-public-skeleton .skeleton-media{height:180px}
.still-public-skeleton .skeleton-card-body{padding:15px}}
@media(max-width:480px){.still-public-skeleton .skeleton-heading{margin-bottom:28px}
.still-public-skeleton .skeleton-filter-row{grid-template-columns:1fr}
.still-public-skeleton .skeleton-card-grid,.still-public-skeleton .skeleton-room-grid{grid-template-columns:1fr}
.still-public-skeleton .skeleton-media{height:220px}}
@media(prefers-reduced-motion:reduce){.still-public-skeleton .skeleton-line:after,.still-public-skeleton .skeleton-media:after,.still-public-skeleton .skeleton-button:after{animation:none!important}}
.still-inline-room-media{height:245px;position:relative;overflow:hidden;background:var(--panel-2)}
.still-inline-room-media:after,.still-inline-room-body span:after,.still-inline-room-body i:after{content:"";position:absolute;inset:0;transform:translateX(-100%);background:linear-gradient(90deg,transparent,rgba(217,251,98,.12),transparent);animation:still-skeleton-shimmer 1.8s ease-in-out infinite}
.still-inline-room-body{display:grid;gap:12px;padding:20px}
.still-inline-room-body span,.still-inline-room-body i{height:12px;position:relative;overflow:hidden;border-radius:5px;background:var(--panel-2)}
.still-inline-room-body span:first-child{width:68%;height:24px}
.still-inline-room-body span:nth-child(2){width:85%}
.still-inline-room-body span:nth-child(3){width:54%}
.still-inline-room-body i{height:42px;margin-top:7px;border-radius:999px}
@media(max-width:767px){.still-inline-room-media{height:180px}
.still-inline-room-body{padding:15px}}
@media(prefers-reduced-motion:reduce){.still-inline-room-media:after,.still-inline-room-body span:after,.still-inline-room-body i:after{animation:none!important}}
.still-public-skeleton-home{padding-top:calc(var(--header) + 44px)}
.still-form-skeleton{min-height:68vh;display:grid;place-items:center;padding:40px 20px;background:var(--bg)}
.still-form-skeleton-card{display:grid;gap:16px;width:min(100%,620px);padding:clamp(22px,4vw,42px);border:1px solid var(--border);border-radius:var(--radius-xl);background:var(--panel);box-shadow:var(--shadow-sm)}
.still-form-skeleton :where(span:not(.sr-only)){position:relative;display:block;overflow:hidden;border-radius:7px;background:var(--panel-2)}
.still-form-skeleton :where(span:not(.sr-only)):after{content:"";position:absolute;inset:0;transform:translateX(-100%);background:linear-gradient(90deg,transparent,rgba(217,251,98,.12),transparent);animation:still-skeleton-shimmer 1.8s ease-in-out infinite}
.still-skeleton-kicker{width:100px;height:8px}
.still-skeleton-title{width:min(70%,340px);height:40px}
.still-skeleton-copy{width:min(90%,430px);height:11px;margin-bottom:10px}
.still-skeleton-field-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.still-form-skeleton .still-skeleton-field{height:52px}
.still-form-skeleton .still-skeleton-action{height:48px;width:190px;margin-top:8px;border-radius:999px;background:var(--volt)}
@media(max-width:600px){.still-skeleton-field-grid{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.still-form-skeleton :where(span:not(.sr-only)):after{animation:none!important}}
.reservation-detail-skeleton{width:min(960px,calc(100% - 48px));margin:40px auto;padding:30px;border:1px solid var(--border);border-radius:var(--radius-xl);background:var(--panel);display:grid;gap:16px}
.reservation-detail-skeleton>span:not(.sr-only),.reservation-detail-skeleton>i,.reservation-detail-skeleton>div>i{display:block;position:relative;overflow:hidden;height:12px;border-radius:5px;background:var(--panel-2)}
.reservation-detail-skeleton>span:first-child{width:95px;height:8px}
.reservation-detail-skeleton>span:nth-child(2){width:260px;height:36px}
.reservation-detail-skeleton>span:nth-child(3){width:180px}
.reservation-detail-skeleton>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:16px}
.reservation-detail-skeleton>i{height:130px}
.reservation-detail-skeleton :where(span,i):after{content:"";position:absolute;inset:0;transform:translateX(-100%);background:linear-gradient(90deg,transparent,rgba(217,251,98,.12),transparent);animation:still-skeleton-shimmer 1.8s ease-in-out infinite}
@media(max-width:600px){.reservation-detail-skeleton{width:calc(100% - 32px);padding:20px}
.reservation-detail-skeleton>div{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.reservation-detail-skeleton :where(span,i):after{animation:none!important}}
.still-public-skeleton{ width:100%; min-height:70svh; padding:clamp(42px,7vw,92px) 0; background:var(--st-warm-paper); color:var(--st-forest-ink); }
.still-public-skeleton-inner{ width:min(1240px,calc(100% - 64px)); margin:0 auto; min-width:0; }
.still-public-skeleton-heading{ display:grid; gap:14px; max-width:700px; margin-bottom:30px; }
.still-skeleton-kicker{ width:170px; height:8px; font:9px var(--st-mono); letter-spacing:.16em; text-transform:uppercase; color:var(--st-clay-coral); }
.still-skeleton-title{ width:min(620px,90%); height:clamp(40px,6vw,72px); border-radius:8px; font:400 clamp(38px,6vw,72px)/.95 var(--st-serif); letter-spacing:-.05em; }
.still-skeleton-copy{ width:min(480px,85%); height:12px; }
.still-public-skeleton :where(.still-skeleton-kicker,.still-skeleton-title,.still-skeleton-copy,.still-public-skeleton-pill-row span,.still-public-skeleton-cards span,.still-public-skeleton-split span,.still-public-skeleton-split i,.still-public-skeleton-gallery span){ display:block; position:relative; overflow:hidden; background:var(--st-paper-muted); border-radius:6px; }
.still-public-skeleton :where(.still-skeleton-title,.still-skeleton-copy){ color:transparent; }
.still-public-skeleton :where(.still-skeleton-title)::after,.still-public-skeleton :where(.still-skeleton-copy)::after,.still-public-skeleton :where(.still-skeleton-kicker)::after,.still-public-skeleton :where(.still-public-skeleton-pill-row span,.still-public-skeleton-cards span,.still-public-skeleton-split span,.still-public-skeleton-split i,.still-public-skeleton-gallery span)::after{ content:""; position:absolute; inset:0; transform:translateX(-100%); background:linear-gradient(90deg,transparent,rgba(217,251,98,.16),transparent); animation:admin-skeleton-sheen 1.7s ease-in-out infinite; }
.still-public-skeleton-pill-row{ display:flex; gap:10px; margin:26px 0; flex-wrap:wrap; }
.still-public-skeleton-pill-row span{ width:120px; height:38px; border:1px solid var(--st-line); border-radius:999px; }
.still-public-skeleton-cards{ display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:16px; }
.still-public-skeleton-cards article{ min-width:0; padding:14px; border:1px solid var(--st-line); border-radius:18px; background:var(--st-soft-surface); }
.still-public-skeleton-cards .media{ height:200px; width:100%; border-radius:12px; }
.still-public-skeleton-cards .kicker{ height:8px; width:35%; margin-top:18px; }
.still-public-skeleton-cards .title{ height:20px; width:70%; margin-top:13px; }
.still-public-skeleton-cards .copy{ height:10px; width:92%; margin-top:12px; }
.still-public-skeleton-cards .copy.short{ width:58%; margin-top:8px; }
.still-public-skeleton-gallery{ display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; }
.still-public-skeleton-gallery span{ min-height:190px; border-radius:16px; border:1px solid var(--st-line); }
.still-public-skeleton-gallery span:first-child{ grid-row:span 2; min-height:392px; }
.still-public-skeleton-split{ display:grid; grid-template-columns:minmax(0,1fr) minmax(320px,.86fr); gap:clamp(24px,5vw,72px); }
.still-public-skeleton-split section{ display:grid; align-content:start; gap:14px; min-width:0; padding:24px; border:1px solid var(--st-line); background:var(--st-soft-surface); border-radius:20px; }
.still-public-skeleton-split section span{ height:13px; width:88%; }
.still-public-skeleton-split section span:nth-child(2){ width:70%; height:26px; }
.still-public-skeleton-split section span:nth-child(3){ width:95%; height:100px; }
.still-public-skeleton-split section span:nth-child(4){ width:50%; }
.still-public-skeleton-split section i{ height:46px; width:60%; border-radius:999px; background:var(--st-volt-citron); }
@media(max-width:800px){.still-public-skeleton-inner{ width:calc(100% - 40px); }
.still-public-skeleton-cards{ grid-template-columns:repeat(2,minmax(0,1fr)); }
.still-public-skeleton-gallery{ grid-template-columns:repeat(3,minmax(0,1fr)); }
.still-public-skeleton-split{ grid-template-columns:1fr; }}
@media(max-width:560px){.still-public-skeleton{ padding:38px 0 60px; }
.still-public-skeleton-inner{ width:calc(100% - 32px); }
.still-public-skeleton-cards{ grid-template-columns:1fr; }
.still-public-skeleton-gallery{ grid-template-columns:repeat(2,minmax(0,1fr)); gap:9px; }
.still-public-skeleton-gallery span,.still-public-skeleton-gallery span:first-child{ min-height:138px; }
.still-public-skeleton-gallery span:first-child{ grid-row:span 2; min-height:286px; }
.still-public-skeleton-split section{ padding:18px; }}
@media(prefers-reduced-motion:reduce){.still-public-skeleton :where(*)::after{ animation:none!important; }}
.still-public-skeleton-home{ padding:0 0 72px; }
.still-public-skeleton-home .still-public-skeleton-heading{
 display:flex; flex-direction:column; justify-content:flex-end; width:100%; max-width:none; min-height:clamp(580px,78svh,900px); margin:0;
 padding:clamp(130px,17vh,190px) max(32px,calc((100% - 1240px)/2)) 54px;
 background:linear-gradient(90deg,rgba(14,21,16,.92),rgba(14,21,16,.3)),linear-gradient(0deg,rgba(14,21,16,.5),transparent 65%),var(--st-deep-forest); color:#F0F0E7;
}
.still-public-skeleton-home .still-skeleton-kicker{ width:210px; background:rgba(217,251,98,.24); }
.still-public-skeleton-home .still-skeleton-title{ width:min(760px,90%); height:clamp(90px,15vw,180px); background:rgba(241,239,230,.13); }
.still-public-skeleton-home .still-skeleton-copy{ background:rgba(241,239,230,.16); }
.still-public-skeleton-home .still-public-skeleton-pill-row,.still-public-skeleton-home .still-public-skeleton-cards{ width:min(1240px,calc(100% - 64px)); margin-inline:auto; }
.still-public-skeleton-home .still-public-skeleton-pill-row{ margin-top:30px; }
@media(max-width:640px){.still-public-skeleton-home .still-public-skeleton-heading{ min-height:78svh; padding:120px 18px 40px; }
.still-public-skeleton-home .still-public-skeleton-pill-row,.still-public-skeleton-home .still-public-skeleton-cards{ width:calc(100% - 32px); }
.still-public-skeleton-home .still-public-skeleton-cards{ grid-template-columns:1fr; }}
.still-gallery-skeleton-grid{ min-width:0; }
.still-gallery-skeleton-card{ min-width:0; padding:10px; border:1px solid var(--st-line); border-radius:16px; background:var(--st-soft-surface); }
.still-gallery-skeleton-card span{ display:block; position:relative; overflow:hidden; background:var(--st-paper-muted); border-radius:8px; }
.still-gallery-skeleton-card span::after{ content:""; position:absolute; inset:0; transform:translateX(-100%); background:linear-gradient(90deg,transparent,rgba(217,251,98,.15),transparent); animation:admin-skeleton-sheen 1.7s ease-in-out infinite; }
.still-gallery-skeleton-card .media{ height:clamp(130px,17vw,230px); width:100%; border-radius:11px; }
.still-gallery-skeleton-card .line{ height:9px; width:55%; margin-top:13px; }
.still-gallery-skeleton-card .line.wide{ width:82%; height:12px; margin-top:16px; }
@media(prefers-reduced-motion:reduce){.still-gallery-skeleton-card span::after{ animation:none!important; }}
.still-rooms-page .still-inline-room-media{ height:220px; border-radius:12px; background:var(--st-paper-muted); }
.still-rooms-page .still-inline-room-body{ display:grid; gap:10px; padding:16px 4px 8px; }
.still-rooms-page .still-inline-room-body::before,.still-rooms-page .still-inline-room-body::after{ content:""; display:block; height:12px; border-radius:5px; background:var(--st-paper-muted); }
.still-rooms-page .still-inline-room-body::before{ width:75%; height:20px; }
.still-public-skeleton-home-hero{
  position:relative;
  display:flex;
  min-height:clamp(700px,88svh,920px);
  align-items:center;
  overflow:hidden;
  border-radius:0;
  padding:clamp(150px,20vh,220px) max(32px,calc((100% - 1440px)/2)) 150px;
  background:var(--st-deep-forest);
  isolation:isolate;
}
.still-home-skeleton-media{
  position:absolute;
  inset:0;
  z-index:-1;
  display:block;
  background:
    linear-gradient(90deg,rgba(14,21,16,.84),rgba(14,21,16,.44) 54%,rgba(14,21,16,.2)),
    linear-gradient(0deg,rgba(14,21,16,.64),transparent 58%),
    radial-gradient(ellipse at 72% 28%,rgba(168,178,164,.4),transparent 38%),
    var(--st-deep-forest-2);
}
.still-home-skeleton-copy{ position:relative; z-index:1; display:grid; width:min(760px,calc(100% - 340px)); gap:15px; align-content:center; }
.still-public-skeleton-home-hero .still-skeleton-kicker{ background:rgba(217,251,98,.22); }
.still-home-skeleton-title,.still-home-skeleton-description,.still-home-skeleton-actions span,.still-home-skeleton-search :where(span,i),.still-home-skeleton-search-action,.still-home-skeleton-progress,.still-home-skeleton-support span,.still-home-skeleton-support i,.still-home-skeleton-support b{
  position:relative;
  display:block;
  overflow:hidden;
  border-radius:6px;
  background:rgba(240,240,231,.15);
}
.still-home-skeleton-title{ width:min(680px,96%); height:clamp(66px,10vw,118px); margin-top:5px; }
.still-home-skeleton-description{ width:min(500px,82%); height:13px; background:rgba(240,240,231,.25); }
.still-home-skeleton-actions{ display:flex; flex-wrap:wrap; gap:10px; margin-top:12px; }
.still-home-skeleton-actions span{ width:148px; height:45px; border:1px solid rgba(240,240,231,.28); border-radius:999px; }
.still-home-skeleton-actions span:first-child{ background:rgba(217,251,98,.28); border-color:rgba(217,251,98,.2); }
.still-home-skeleton-search{
  position:absolute;
  z-index:2;
  top:50%;
  right:max(32px,calc((100% - 1440px)/2));
  display:grid;
  grid-template-columns:minmax(0,1fr);
  gap:12px;
  width:300px;
  max-width:calc(100% - 36px);
  margin:0;
  padding:20px;
  transform:translateY(-18%);
  border:1px solid rgba(240,240,231,.22);
  border-radius:18px;
  background:rgba(14,21,16,.7);
  backdrop-filter:blur(14px);
}
.still-home-skeleton-search>div{ display:grid; gap:9px; min-width:0; }
.still-home-skeleton-search :where(span,i){ width:76%; height:8px; }
.still-home-skeleton-search :where(i){ width:92%; height:12px; background:rgba(240,240,231,.23); }
.still-home-skeleton-search-action{ align-self:stretch; min-height:44px; border-radius:999px; background:rgba(217,251,98,.27); }
.still-home-skeleton-progress{ position:absolute; right:28px; bottom:26px; width:130px; height:3px; background:rgba(240,240,231,.18); }
.still-home-skeleton-progress i{ display:block; width:38%; height:100%; background:var(--st-volt-citron); }
.still-public-skeleton-home-support{ display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:14px; margin-top:24px; }
.still-public-skeleton-home-support article{ display:grid; gap:12px; min-width:0; padding:20px; border:1px solid var(--st-line); border-radius:16px; background:var(--st-soft-surface); }
.still-public-skeleton-home-support span{ width:34px; height:8px; }
.still-public-skeleton-home-support i{ width:54%; height:20px; }
.still-public-skeleton-home-support b{ width:86%; height:10px; }
.still-public-skeleton-home-support b:last-child{ width:62%; }
.still-public-skeleton-about-hero{
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(300px,.86fr);
  gap:clamp(28px,5vw,76px);
  align-items:stretch;
  min-height:540px;
}
.still-public-skeleton-about-copy{
  display:flex;
  flex-direction:column;
  justify-content:center;
  align-items:flex-start;
  gap:16px;
  min-width:0;
  padding:28px 0;
}
.still-public-skeleton-about-copy .still-skeleton-title{ width:min(580px,95%); height:clamp(64px,8vw,98px); }
.still-public-skeleton-about-copy .still-skeleton-copy{ width:min(480px,92%); }
.still-public-skeleton-about-copy .still-skeleton-copy.short{ width:min(330px,75%); }
.still-public-skeleton-about-actions{ display:flex; align-items:center; gap:15px; margin-top:9px; }
.still-public-skeleton-about-actions span,.still-public-skeleton-about-actions i{
  display:block; height:42px; border-radius:999px; background:var(--st-paper-muted);
}
.still-public-skeleton-about-actions span{ width:164px; background:var(--st-forest-ink); opacity:.16; }
.still-public-skeleton-about-actions i{ width:122px; height:9px; }
.still-public-skeleton-about-meta{ display:grid; gap:8px; width:86%; max-width:370px; margin-top:25px; padding-top:18px; border-top:1px solid var(--st-line); }
.still-public-skeleton-about-meta span{ display:block; width:110px; height:8px; border-radius:5px; background:var(--st-paper-muted); }
.still-public-skeleton-about-meta i{ display:block; width:78%; height:12px; border-radius:5px; background:var(--st-paper-muted); }
.still-public-skeleton-about-image{
  display:block;
  min-height:460px;
  border-radius:18px;
  border:1px solid var(--st-line);
  background:
    linear-gradient(0deg,rgba(14,21,16,.28),transparent 45%),
    radial-gradient(ellipse at 62% 30%,rgba(168,178,164,.28),transparent 42%),
    var(--st-paper-muted);
}
.still-public-skeleton-about-support{ display:grid; grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr); gap:28px; margin-top:52px; padding-top:28px; border-top:1px solid var(--st-line); }
.still-public-skeleton-about-support>div:first-child{ display:grid; gap:13px; align-content:start; }
.still-public-skeleton-about-support>div:first-child span{ width:70%; height:28px; border-radius:6px; background:var(--st-paper-muted); }
.still-public-skeleton-about-support>div:first-child i,.still-public-skeleton-about-support>div:first-child b{ width:90%; height:10px; border-radius:5px; background:var(--st-paper-muted); }
.still-public-skeleton-about-support>div:first-child b{ width:62%; }
.still-public-skeleton-about-cards{ display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; }
.still-public-skeleton-about-cards span{ display:block; min-height:138px; border:1px solid var(--st-line); border-radius:14px; background:var(--st-soft-surface); }
@media(max-width:980px){.still-public-skeleton-home-hero{ min-height:890px; align-items:flex-start; padding:150px 22px 470px; }
.still-home-skeleton-copy{ width:min(100%,720px); }
.still-home-skeleton-title{ height:clamp(76px,9vw,110px); }
.still-home-skeleton-search{ top:auto; right:22px; bottom:94px; left:22px; width:auto; max-width:none; transform:none; grid-template-columns:repeat(2,minmax(0,1fr)); }
.still-home-skeleton-search-action{ grid-column:2; min-height:42px; }
.still-public-skeleton-about-hero{ grid-template-columns:1fr; gap:18px; }
.still-public-skeleton-about-image{ min-height:340px; }
.still-public-skeleton-about-support{ grid-template-columns:1fr; gap:20px; }}
@media(max-width:560px){.still-public-skeleton-home-hero{ min-height:920px; padding:132px 18px 500px; border-radius:0; align-items:flex-start; }
.still-home-skeleton-copy{ width:100%; gap:13px; }
.still-home-skeleton-title{ height:66px; width:96%; }
.still-home-skeleton-description{ width:92%; }
.still-home-skeleton-actions span{ width:130px; height:42px; }
.still-home-skeleton-search{ right:18px; bottom:104px; left:18px; grid-template-columns:repeat(2,minmax(0,1fr)); gap:11px 9px; padding:14px; }
.still-home-skeleton-search>div:first-child,.still-home-skeleton-search>div:nth-child(2){grid-column:auto}
.still-home-skeleton-search>div:nth-child(3),.still-home-skeleton-search-action{grid-column:1/-1}
.still-home-skeleton-progress{right:18px;bottom:19px;}
.still-public-skeleton-home-support{ grid-template-columns:1fr; }
.still-public-skeleton-home-support article{ padding:15px; }
.still-public-skeleton-about-image{ min-height:300px; }
.still-public-skeleton-about-cards{ grid-template-columns:1fr; }
.still-public-skeleton-about-cards span{ min-height:98px; }}
@media(max-width:340px){.still-public-skeleton-home-hero{min-height:980px;padding:120px 14px 535px}
.still-home-skeleton-search{right:14px;bottom:110px;left:14px;grid-template-columns:1fr;padding:12px}
.still-home-skeleton-search>div:nth-child(3),.still-home-skeleton-search-action{grid-column:1}}
@media(prefers-reduced-motion:reduce){.still-home-skeleton-title::after,.still-home-skeleton-description::after,.still-home-skeleton-actions span::after,.still-home-skeleton-search :where(span,i)::after,.still-home-skeleton-search-action::after{ animation:none!important;transform:none!important; }}
.still-public-skeleton-home .still-public-skeleton-inner{
  width:100%;
  max-width:none;
  margin:0;
}
.still-public-skeleton-home-hero :where(.still-home-skeleton-title,.still-home-skeleton-description,.still-home-skeleton-actions span,.still-home-skeleton-search :where(span,i),.still-home-skeleton-search-action)::after{
  content:"";
  position:absolute;
  inset:0;
  transform:translateX(-100%);
  background:linear-gradient(90deg,transparent,rgba(240,240,231,.16),transparent);
  animation:admin-skeleton-sheen 1.8s ease-in-out infinite;
}
.still-home-skeleton-search-action::after,.still-home-skeleton-actions span::after{ background:linear-gradient(90deg,transparent,rgba(217,251,98,.2),transparent); }
.still-home-skeleton-title{ border-radius:9px; }
.still-home-skeleton-description{ border-radius:6px; }
@media(prefers-reduced-motion:reduce){.still-public-skeleton-home-hero :where(.still-home-skeleton-title,.still-home-skeleton-description,.still-home-skeleton-actions span,.still-home-skeleton-search span,.still-home-skeleton-search i,.still-home-skeleton-search-action)::after{
    animation:none!important;
    transform:none!important;
  }}
.still-my-bookings-loading{background:var(--st-warm-paper);padding:24px}
.still-my-bookings-loading>div{width:min(100%,480px)}
.still-my-bookings-loading>div>div{height:108px;border:1px solid var(--st-line);border-radius:18px;background:linear-gradient(90deg,var(--st-soft-surface),var(--st-paper-muted),var(--st-soft-surface));background-size:200% 100%;animation:still-account-shimmer 1.8s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.still-my-bookings-loading>div>div{animation:none!important}}
.still-my-bookings-loading{ min-height: 60svh; padding: 32px 16px; }
:where(.still-inline-room-skeleton, .still-form-skeleton, .reservation-detail-skeleton){ min-width: 0; max-width: 100%; }
.still-gallery-page .still-gallery-skeleton-grid{grid-template-columns:repeat(4,minmax(0,1fr))}
.still-gallery-page .still-gallery-skeleton-card{border:1px solid var(--border);border-radius:16px;padding:10px;background:var(--panel)}
.still-gallery-page .still-gallery-skeleton-card .media{display:block;aspect-ratio:1.1;border-radius:11px;background:var(--panel-2)}
.still-gallery-page .still-gallery-skeleton-card .line{display:block;width:58%;height:8px;margin:10px 0 0;border-radius:99px;background:var(--panel-2)}
.still-gallery-page .still-gallery-skeleton-card .line.wide{width:80%}
.still-public-skeleton,.still-form-skeleton,.reservation-detail-skeleton{min-width:0;max-width:100%;color:var(--text)}
.still-public-skeleton .skeleton-card,.still-form-skeleton-card{border-color:var(--border)!important;background:var(--panel)!important}
.still-public-skeleton .skeleton-line,.still-public-skeleton .skeleton-media,.still-public-skeleton .skeleton-button{background:var(--panel-2)!important}
.still-inline-room-media{aspect-ratio:1.25;height:auto;background:var(--panel-2)}
.still-inline-room-body{display:grid;gap:10px;padding:17px}
.still-inline-room-body span,.still-inline-room-body i{display:block;height:9px;border-radius:99px;background:var(--panel-2)}
.still-inline-room-body span:nth-child(2){width:70%}
.still-inline-room-body i{width:42%;height:32px;margin-top:9px}
.still-route-skeleton-line{
  display:block;
  position:relative;
  overflow:hidden;
  min-width:0;
  height:11px;
  border-radius:999px;
  background:var(--panel-2);
}
.still-route-skeleton-line:after{
  content:"";
  position:absolute;
  inset:0;
  transform:translateX(-100%);
  background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--volt) 23%,transparent),transparent);
  animation:admin-skeleton-sheen 1.7s ease-in-out infinite;
}
.still-route-skeleton-line.kicker{ width:154px; height:8px; }
.still-route-skeleton-line.title{ width:min(570px,90%); height:clamp(35px,5vw,64px); border-radius:7px; }
.still-route-skeleton-line.copy{ width:min(490px,88%); }
.still-route-skeleton-line.copy.short{ width:min(280px,65%); }
.still-route-skeleton-line.label{ width:86px; height:8px; }
.still-route-skeleton-line.input{ width:100%; height:49px; border:1px solid var(--border); border-radius:11px; }
.still-route-skeleton-line.action{ width:100%; height:49px; border-radius:999px; background:color-mix(in srgb,var(--volt) 42%,var(--panel-2)); }
.still-route-skeleton-line.alt-action{ width:100%; height:45px; border:1px solid var(--border); background:var(--panel); }
.still-route-skeleton-line.panel{ width:100%; height:72px; border-radius:13px; }
.still-route-skeleton-line.media{ width:100%; height:155px; border-radius:12px; }
.still-route-skeleton-line.icon{ width:40px; height:40px; border-radius:50%; }
.still-route-skeleton-line.toggle{ width:34px; height:18px; border-radius:999px; }
.still-route-skeleton-heading{ display:grid; gap:13px; max-width:760px; margin-bottom:34px; }
.still-route-skeleton-auth{ display:grid; justify-items:center; gap:22px; width:min(100%,520px); margin:0 auto; }
.still-route-skeleton-brand{ display:flex; align-items:center; gap:12px; }
.still-route-skeleton-brand>span{ width:48px; height:48px; border-radius:13px; background:var(--deep); }
.still-route-skeleton-brand>div{ display:grid; gap:8px; }
.still-route-skeleton-brand i{ width:170px; height:18px; border-radius:5px; background:var(--panel-2); }
.still-route-skeleton-brand b{ width:130px; height:7px; border-radius:5px; background:var(--panel-2); }
.still-route-skeleton-auth-card{ display:grid; gap:14px; width:100%; padding:clamp(22px,4vw,40px); border:1px solid var(--border); border-radius:var(--radius-xl); background:var(--panel); box-shadow:var(--shadow-sm); }
.still-route-skeleton-auth-card .still-route-skeleton-links{ display:flex; align-items:center; justify-content:space-between; gap:15px; }
.still-route-skeleton-auth-card .still-route-skeleton-links span{ width:100px; }
.still-route-skeleton-field{ display:grid; gap:8px; }
.still-route-skeleton-filter{ display:flex; flex-wrap:wrap; gap:9px; margin-bottom:20px; }
.still-route-skeleton-filter span{ width:106px; height:38px; border:1px solid var(--border); border-radius:999px; }
.still-route-skeleton-bookings{ display:grid; gap:14px; }
.still-route-skeleton-bookings article{
  display:grid; grid-template-columns:minmax(0,1fr) minmax(180px,.55fr); gap:20px;
  padding:22px; border:1px solid var(--border); border-radius:var(--radius-lg); background:var(--panel);
}
.still-route-skeleton-bookings article>div{ display:grid; align-content:start; gap:13px; }
.still-route-skeleton-detail{ display:grid; grid-template-columns:minmax(0,1.2fr) minmax(280px,.8fr); gap:20px; }
.still-route-skeleton-detail>div,.still-route-skeleton-detail>aside{
  display:grid; align-content:start; gap:14px; min-width:0; padding:clamp(18px,3vw,30px);
  border:1px solid var(--border); border-radius:var(--radius-xl); background:var(--panel);
}
.still-route-skeleton-detail .facts{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
.still-route-skeleton-detail .facts span{ height:55px; border:1px solid var(--border); border-radius:11px; }
.still-route-skeleton-voucher{ width:min(900px,100%); margin:0 auto; overflow:hidden; border:1px solid var(--border); border-radius:var(--radius-xl); background:var(--panel); }
.still-route-skeleton-voucher>header{ display:grid; gap:14px; padding:clamp(24px,5vw,48px); background:var(--deep); }
.still-route-skeleton-voucher>header .still-route-skeleton-line{ background:rgba(241,239,230,.18); }
.still-route-skeleton-voucher .voucher-body{ display:grid; grid-template-columns:minmax(0,1fr) minmax(180px,.45fr); gap:26px; padding:clamp(22px,4vw,42px); }
.still-route-skeleton-voucher .voucher-body>div{ display:grid; align-content:start; gap:13px; }
.still-route-skeleton-voucher>footer{ display:flex; flex-wrap:wrap; gap:20px; padding:24px clamp(22px,4vw,42px); border-top:1px solid var(--border); }
.still-route-skeleton-voucher>footer span{ flex:1 1 110px; }
.still-route-skeleton-legal{ display:grid; border-top:1px solid var(--border); }
.still-route-skeleton-legal section{ display:grid; grid-template-columns:minmax(150px,.55fr) minmax(0,1fr); gap:26px; padding:24px 0; border-bottom:1px solid var(--border); }
.still-route-skeleton-legal section>div{ display:grid; gap:12px; }
.still-route-skeleton-legal section .title{ width:160px; height:20px; }
.still-route-skeleton-cookie{ display:grid; gap:16px; padding:clamp(20px,4vw,42px); border:1px solid var(--border); border-radius:var(--radius-xl); background:var(--panel); }
.still-route-skeleton-cookie>span:first-child{ width:240px; height:28px; margin-bottom:8px; }
.still-route-skeleton-cookie section{ display:grid; grid-template-columns:40px minmax(0,1fr) 38px; align-items:center; gap:14px; padding:18px 0; border-bottom:1px solid var(--border); }
.still-route-skeleton-cookie section>div{ display:grid; gap:8px; }
.still-route-skeleton-cookie>.action{ width:190px; margin-top:8px; }
@media(max-width:767px){.still-route-skeleton-bookings article{ grid-template-columns:minmax(0,1fr); gap:15px; }
.still-route-skeleton-detail{ grid-template-columns:minmax(0,1fr); }
.still-route-skeleton-voucher .voucher-body{ grid-template-columns:minmax(0,1fr); }
.still-route-skeleton-voucher .voucher-body>div:last-child{ grid-row:1; }
.still-route-skeleton-legal section{ grid-template-columns:minmax(0,1fr); gap:10px; }}
@media(max-width:480px){.still-route-skeleton-auth-card{ padding:22px 18px; }
.still-route-skeleton-detail .facts{ grid-template-columns:minmax(0,1fr); }
.still-route-skeleton-cookie section{ grid-template-columns:34px minmax(0,1fr) 30px; gap:10px; }}
@media(prefers-reduced-motion:reduce){.still-route-skeleton-line:after{ animation:none!important; }}



.skeleton{min-width:0;width:100%}
`}</style>
    <div role="status" aria-busy="true" aria-label={"Loading " + page.title} className={"skeleton min-w-0 isolate" + " still-public-skeleton still-public-skeleton-" + variant}>
      <div className="still-public-skeleton-inner">
        {home ? (
          <>
            <section className="still-public-skeleton-home-hero" aria-label="Homepage hero loading">
              <span className="still-home-skeleton-media" aria-hidden="true" />
              <div className="still-home-skeleton-copy">
                <span className="still-skeleton-kicker">{page.label}</span>
                <span className="still-home-skeleton-title" />
                <span className="still-home-skeleton-description" />
                <div className="still-home-skeleton-actions"><span /><span /></div>
              </div>
              <div className="still-home-skeleton-search" aria-hidden="true">
                <div><span /><i /></div><div><span /><i /></div><div><span /><i /></div>
                <span className="still-home-skeleton-search-action" />
              </div>
              <span className="still-home-skeleton-progress" aria-hidden="true"><i /></span>
            </section>
            <div className="still-public-skeleton-home-support">
              {Array.from({ length: page.blocks }, (_, index) => <article key={index}><span /><i /><b /></article>)}
            </div>
          </>
        ) : about ? (
          <>
            <section className="still-public-skeleton-about-hero" aria-label="About page loading">
              <div className="still-public-skeleton-about-copy">
                <span className="still-skeleton-kicker">{page.label}</span>
                <span className="still-skeleton-title" />
                <span className="still-skeleton-copy" /><span className="still-skeleton-copy short" />
                <div className="still-public-skeleton-about-actions"><span /><i /></div>
                <div className="still-public-skeleton-about-meta"><span /><i /></div>
              </div>
              <span className="still-public-skeleton-about-image" />
            </section>
            <div className="still-public-skeleton-about-support">
              <div><span /><i /><b /></div>
              <div className="still-public-skeleton-about-cards">
                {Array.from({ length: page.blocks }, (_, index) => <span key={index} />)}
              </div>
            </div>
          </>
        ) : auth ? (
          <section className="still-route-skeleton-auth">
            <div className="still-route-skeleton-brand"><span /><div><i /><b /></div></div>
            <div className="still-route-skeleton-auth-card">
              <SkeletonLine className="kicker" />
              <SkeletonLine className="title" />
              <SkeletonLine className="copy" />
              {Array.from({ length: page.blocks }, (_, index) => (
                <div className="still-route-skeleton-field" key={index}><SkeletonLine className="label" /><SkeletonLine className="input" /></div>
              ))}
              <SkeletonLine className="action" />
              <SkeletonLine className="alt-action" />
              <div className="still-route-skeleton-links"><SkeletonLine /><SkeletonLine /></div>
            </div>
          </section>
        ) : bookings ? (
          <>
            <header className="still-route-skeleton-heading">
              <SkeletonLine className="kicker" /><SkeletonLine className="title" /><SkeletonLine className="copy" />
            </header>
            <div className="still-route-skeleton-filter"><SkeletonLine /><SkeletonLine /><SkeletonLine /></div>
            <div className="still-route-skeleton-bookings">
              {Array.from({ length: page.blocks }, (_, index) => (
                <article key={index}>
                  <div><SkeletonLine className="label" /><SkeletonLine className="title" /><SkeletonLine className="copy" /></div>
                  <div><SkeletonLine /><SkeletonLine /><SkeletonLine className="action" /></div>
                </article>
              ))}
            </div>
          </>
        ) : bookingDetail ? (
          <>
            <header className="still-route-skeleton-heading">
              <SkeletonLine className="kicker" /><SkeletonLine className="title" /><SkeletonLine className="copy" />
            </header>
            <div className="still-route-skeleton-detail">
              <div><SkeletonLine className="label" /><SkeletonLine className="title" /><div className="facts">{Array.from({ length: 4 }, (_, index) => <SkeletonLine key={index} />)}</div><SkeletonLine className="panel" /><SkeletonLine className="panel" /></div>
              <aside><SkeletonLine className="label" /><SkeletonLine className="title" />{Array.from({ length: 4 }, (_, index) => <SkeletonLine key={index} />)}<SkeletonLine className="action" /><SkeletonLine className="action" /></aside>
            </div>
          </>
        ) : voucher ? (
          <div className="still-route-skeleton-voucher">
            <header><SkeletonLine className="kicker" /><SkeletonLine className="title" /><SkeletonLine className="copy" /></header>
            <div className="voucher-body"><div><SkeletonLine className="label" /><SkeletonLine className="title" />{Array.from({ length: 5 }, (_, index) => <SkeletonLine key={index} />)}</div><div><SkeletonLine className="media" /><SkeletonLine className="copy" /></div></div>
            <footer><SkeletonLine /><SkeletonLine /><SkeletonLine /></footer>
          </div>
        ) : legal ? (
          <>
            <header className="still-route-skeleton-heading">
              <SkeletonLine className="kicker" /><SkeletonLine className="title" /><SkeletonLine className="copy" /><SkeletonLine className="copy short" />
            </header>
            <div className="still-route-skeleton-legal">
              {Array.from({ length: page.blocks }, (_, index) => <section key={index}><SkeletonLine className="title" /><div><SkeletonLine /><SkeletonLine /><SkeletonLine className="copy short" /></div></section>)}
            </div>
          </>
        ) : cookie ? (
          <>
            <header className="still-route-skeleton-heading">
              <SkeletonLine className="kicker" /><SkeletonLine className="title" /><SkeletonLine className="copy" />
            </header>
            <div className="still-route-skeleton-cookie">
              <SkeletonLine className="title" />
              {Array.from({ length: page.blocks }, (_, index) => <section key={index}><SkeletonLine className="icon" /><div><SkeletonLine className="label" /><SkeletonLine className="copy" /></div><SkeletonLine className="toggle" /></section>)}
              <SkeletonLine className="action" />
            </div>
          </>
        ) : (
          <>
            <header className="still-public-skeleton-heading">
              <span className="still-skeleton-kicker">{page.label}</span>
              <span className="still-skeleton-title">{page.title}</span>
              <span className="still-skeleton-copy">{page.description}</span>
            </header>
            {gallery ? (
              <div className="still-public-skeleton-gallery">
                {Array.from({ length: page.blocks }, (_, index) => <span key={index} />)}
              </div>
            ) : split ? (
              <div className="still-public-skeleton-split">
                <section><span /><span /><span /><span /></section>
                <section><span /><span /><span /><span /><i /></section>
              </div>
            ) : (
              <>
                <div className="still-public-skeleton-pill-row"><span /><span /><span /></div>
                <div className="still-public-skeleton-cards">
                  {Array.from({ length: page.blocks }, (_, index) => <article key={index}><span className="media" /><span className="kicker" /><span className="title" /><span className="copy" /><span className="copy short" /></article>)}
                </div>
              </>
            )}
          </>
        )}
      </div>
      <span className="sr-only">Loading {page.title}…</span>
    </div>
    </>
  );
}

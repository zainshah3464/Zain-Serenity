import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const routes = [
  ["src/app/page.tsx", "home"],
  ["src/app/rooms/page.tsx", "rooms"],
  ["src/components/RoomDetailContent.tsx", "room-detail"],
  ["src/app/booking/BookingContent.tsx", "booking"],
  ["src/app/gallery/page.tsx", "gallery"],
  ["src/app/contact/page.tsx", "contact"],
  ["src/components/AboutContent.tsx", "about"],
  ["src/app/login/LoginContent.tsx", "login"],
  ["src/app/register/page.tsx", "register"],
  ["src/app/forgot-password/page.tsx", "forgot-password"],
  ["src/app/reset-password/ResetPasswordContent.tsx", "reset-password"],
  ["src/app/my-bookings/page.tsx", "my-bookings"],
  ["src/app/my-bookings/[id]/page.tsx", "guest-booking-detail"],
  ["src/app/my-bookings/[id]/voucher/page.tsx", "voucher"],
  ["src/app/privacy/page.tsx", "privacy"],
  ["src/app/terms/page.tsx", "terms"],
  ["src/app/cookie-preferences/page.tsx", "cookie-preferences"],
  ["src/app/admin/(public)/login/page.tsx", "admin-login"],
  ["src/components/admin/AdminDashboard.tsx", "admin-dashboard"],
  ["src/app/admin/(private)/analytics/page.tsx", "admin-analytics"],
  ["src/app/admin/(private)/audit-logs/page.tsx", "admin-audit-logs"],
  ["src/app/admin/(private)/bookings/page.tsx", "admin-bookings"],
  ["src/app/admin/(private)/bookings/[id]/page.tsx", "admin-booking-detail"],
  ["src/app/admin/(private)/cancellations/page.tsx", "admin-cancellations"],
  ["src/app/admin/(private)/demo/page.tsx", "admin-demo"],
  ["src/app/admin/(private)/emails/page.tsx", "admin-emails"],
  ["src/app/admin/(private)/enquiries/page.tsx", "admin-enquiries"],
  ["src/app/admin/(private)/gallery/page.tsx", "admin-gallery"],
  ["src/app/admin/(private)/housekeeping/page.tsx", "admin-housekeeping"],
  ["src/app/admin/(private)/messages/page.tsx", "admin-messages"],
  ["src/app/admin/(private)/payments/page.tsx", "admin-payments"],
  ["src/app/admin/(private)/reports/page.tsx", "admin-reports"],
  ["src/app/admin/(private)/reviews/page.tsx", "admin-reviews"],
  ["src/app/admin/(private)/rooms/page.tsx", "admin-rooms"],
  ["src/app/admin/(private)/rooms/new/page.tsx", "admin-room-new"],
  ["src/app/admin/(private)/rooms/[id]/edit/page.tsx", "admin-room-edit"],
  ["src/app/admin/(private)/settings/page.tsx", "admin-settings"],
  ["src/app/admin/(private)/users/page.tsx", "admin-users"],
  ["src/app/admin/(private)/visitors/page.tsx", "admin-visitors"],
];

test("all 39 screen implementations expose their expected STILL SOLA identity", async () => {
  assert.equal(routes.length, 39);
  const counts = { guest: 0, admin: 0 };
  for (const [file, screen] of routes) {
    const source = await readFile(new URL("../" + file, import.meta.url), "utf8");
    const tags = source.match(/<[^>]*data-sola-screen="[^"]+"[^>]*>/g) || [];
    assert.ok(tags.length > 0, file + " is missing its route identity");
    for (const tag of tags) {
      const marker = tag.match(/data-sola-screen="([^"]+)"/);
      assert.ok(marker, file + " contains an invalid route identity");
      assert.equal(marker[1], screen, file + " contains a route identity for a different screen");
      assert.equal((tag.match(/data-sola-screen=/g) || []).length, 1, file + " has more than one marker on a single element");
    }
  }
  for (const [file] of routes) {
    counts[file.includes("/admin/") || file.includes("/admin/(") || file.startsWith("src/components/admin/") ? "admin" : "guest"] += 1;
  }
  assert.deepEqual(counts, { guest: 17, admin: 22 });
});

test("canonical route registry covers 39 unique guest and admin screens", async () => {
  const registry = await readFile(new URL("../src/lib/stillSolaRoutes.ts", import.meta.url), "utf8");
  const entries = [...registry.matchAll(/area: "(guest|admin)", screen: "([^"]+)", path:/g)];
  assert.equal(entries.length, 39);
  const screens = entries.map((entry) => entry[2]);
  assert.equal(new Set(screens).size, 39, "Screen identities must be unique");
  assert.equal(entries.filter((entry) => entry[1] === "guest").length, 17);
  assert.equal(entries.filter((entry) => entry[1] === "admin").length, 22);
  for (const screen of routes.map(([, screen]) => screen)) {
    assert.ok(screens.includes(screen), "Missing canonical route identity: " + screen);
  }
  for (const pattern of [
    String.raw`match: /^\/rooms\/[^/]+$/`,
    String.raw`match: /^\/my-bookings\/[^/]+$/`,
    String.raw`match: /^\/my-bookings\/[^/]+\/voucher$/`,
    String.raw`match: /^\/admin\/bookings\/[^/]+$/`,
    String.raw`match: /^\/admin\/rooms\/[^/]+\/edit$/`,
  ]) {
    assert.ok(registry.includes(pattern), "Missing dynamic route matcher: " + pattern);
  }
  assert.match(registry, /export function getStillSolaScreenId/);
});

test("public and admin shells expose the canonical route identity, including loading layouts", async () => {
  const publicShell = await readFile(new URL("../src/components/PublicLayoutWrapper.tsx", import.meta.url), "utf8");
  const adminShell = await readFile(new URL("../src/app/admin/(private)/layout.tsx", import.meta.url), "utf8");
  const adminLogin = await readFile(new URL("../src/app/admin/(public)/login/page.tsx", import.meta.url), "utf8");
  assert.match(publicShell, /getStillSolaScreenId\(pathname\)/);
  assert.match(publicShell, /data-sola-route=\{screenId/);
  assert.match(adminShell, /getStillSolaScreenId\(pathname\)/);
  assert.match(adminShell, /data-sola-route=\{screenId/);
  assert.match(adminShell, /className="admin-route admin-route-scope"/, "Every private admin screen must inherit the reference route scope");
  assert.match(adminShell, /AdminLoadingScreen screenId=\{screenId\}/);
  assert.match(adminLogin, /data-sola-route="admin-login"/);
});

test("global CSS is a compact foundation and route styling is page-owned", async () => {
  const globals = await readFile(new URL("../src/app/globals.css", import.meta.url), "utf8");
  const home = await readFile(new URL("../src/app/home.global.css", import.meta.url), "utf8");
  const publicShell = await readFile(new URL("../src/components/PublicLayoutWrapper.global.css", import.meta.url), "utf8");
  const adminShell = await readFile(new URL("../src/app/admin/admin-shell.css", import.meta.url), "utf8");
  assert.equal((globals.match(/@import/g) || []).length, 1, "Only Tailwind should be imported globally");
  assert.ok(globals.includes("--st-forest-ink"));
  assert.ok(globals.includes("--st-ux-gutter"));
  assert.ok(!globals.includes("src/styles/"));
  assert.ok(home.includes(".sola-homepage"));
  assert.ok(publicShell.includes(".still-public-main"));
  assert.ok(adminShell.includes(".admin-theme"));
});

test("page and admin route styles are scoped and loaded at their owning route", async () => {
  const adminPage = await readFile(new URL("../src/app/admin/(private)/analytics/page.tsx", import.meta.url), "utf8");
  const adminRouteCss = await readFile(new URL("../src/app/admin/(private)/analytics/route-migration.css", import.meta.url), "utf8");
  const home = await readFile(new URL("../src/app/home.global.css", import.meta.url), "utf8");
  const rooms = await readFile(new URL("../src/app/rooms/rooms.global.css", import.meta.url), "utf8");
  const adminShell = await readFile(new URL("../src/app/admin/(private)/layout.tsx", import.meta.url), "utf8");
  assert.ok(adminPage.includes('import "./route-migration.css";'));
  assert.ok(adminRouteCss.includes("admin-analytics") || adminRouteCss.includes("sola-page-analytics"));
  assert.ok(home.includes(".sola-homepage"));
  assert.ok(rooms.includes(".still-rooms-page"));
  assert.ok(adminShell.includes("admin-shell.css"));
  assert.ok(!adminShell.includes("route-migration.css"), "Admin route styles must not be loaded by the shared shell");
});

test("interactive and loading components own their visual styles", async () => {
  const pairs = [
    ["src/components/ThemeToggle.tsx", "src/components/ThemeToggle.global.css", "still-theme-toggle"],
    ["src/components/StoryHero.tsx", "src/components/StoryHero.global.css", "still-video-loader__sun"],
    ["src/components/PublicPageSkeleton.tsx", "src/components/PublicPageSkeleton.global.css", "still-public-skeleton"],
    ["src/components/admin/AdminPageSkeleton.tsx", "src/components/admin/AdminPageSkeleton.global.css", "admin-skeleton-block"],
    ["src/components/BookingMessages.tsx", "src/components/BookingMessages.global.css", "still-booking-messages"],
    ["src/components/ReviewForm.tsx", "src/components/ReviewForm.global.css", "still-review-form"],
    ["src/components/SearchBar.tsx", "src/components/SearchBar.global.css", "still-search-panel"],
    ["src/components/Room3DViewer.tsx", "src/components/Room3DViewer.global.css", "still-room-3d-viewer"],
  ];
  for (const [componentPath, cssPath, selector] of pairs) {
    const component = await readFile(new URL("../" + componentPath, import.meta.url), "utf8");
    const css = await readFile(new URL("../" + cssPath, import.meta.url), "utf8");
    assert.ok(component.includes(cssPath.split("/").pop()), componentPath + " must import its owned global stylesheet");
    assert.ok(css.includes(selector), cssPath + " must own " + selector);
  }
});

test("SOLA tokens, responsive layouts and reduced-motion support survive migration", async () => {
  const globals = await readFile(new URL("../src/app/globals.css", import.meta.url), "utf8");
  const home = await readFile(new URL("../src/app/home-reference.css", import.meta.url), "utf8");
  const publicSkeleton = await readFile(new URL("../src/components/PublicPageSkeleton.global.css", import.meta.url), "utf8");
  const adminSkeleton = await readFile(new URL("../src/components/admin/AdminPageSkeleton.global.css", import.meta.url), "utf8");
  for (const token of ["#17211B", "#F1EFE6", "#FBFAF5", "#D9FB62", "#E47A5F", "#0E1510", "#223129", "#D9DED3"]) {
    assert.ok(globals.includes(token), "Missing shared SOLA token " + token);
  }
  assert.ok(home.includes("max-width:767px"));
  assert.ok(globals.includes("prefers-reduced-motion:reduce"));
  assert.ok(home.includes("prefers-reduced-motion"));
  assert.ok(publicSkeleton.includes("still-skeleton-shimmer"));
  assert.ok(adminSkeleton.includes("admin-skeleton-sheen"));
});

test("root loading boundary selects a route-specific skeleton for all 39 screens", async () => {
  const loader = await readFile(new URL("../src/components/RouteLoadingSkeleton.tsx", import.meta.url), "utf8");
  const rootLoading = await readFile(new URL("../src/app/loading.tsx", import.meta.url), "utf8");
  const adminLoginLoading = await readFile(new URL("../src/app/admin/(public)/login/loading.tsx", import.meta.url), "utf8");
  const adminPrivateLoading = await readFile(new URL("../src/app/admin/(private)/loading.tsx", import.meta.url), "utf8");
  assert.match(rootLoading, /RouteLoadingSkeleton/);
  for (const screen of ["home", "rooms", "room-detail", "booking", "gallery", "about", "contact", "login", "register", "forgot-password", "reset-password", "my-bookings", "guest-booking-detail", "voucher", "privacy", "terms", "cookie-preferences"]) {
    assert.ok(loader.includes('"'+screen+'"'), "Missing guest skeleton mapping for "+screen);
  }
  assert.match(adminLoginLoading, /still-admin-auth-skeleton/);
  assert.match(adminPrivateLoading, /AdminPageSkeleton/);
});

test("page roots do not clip horizontal content or hide responsive endpoints", async () => {
  const globals = await readFile(new URL("../src/app/globals.css", import.meta.url), "utf8");
  const publicShell = await readFile(new URL("../src/components/PublicLayoutWrapper.global.css", import.meta.url), "utf8");
  const adminShellCss = await readFile(new URL("../src/app/admin/admin-shell.css", import.meta.url), "utf8");
  const adminLayout = await readFile(new URL("../src/app/admin/(private)/layout.tsx", import.meta.url), "utf8");
  const roomDetail = await readFile(new URL("../src/components/RoomDetailContent.tsx", import.meta.url), "utf8");
  const roomCss = await readFile(new URL("../src/components/RoomDetailContent.global.css", import.meta.url), "utf8");
  const roomViewer = await readFile(new URL("../src/components/Room3DViewer.tsx", import.meta.url), "utf8");
  assert.ok(roomViewer.includes('useGLTF.setDecoderPath("/draco/")'));
  assert.ok(!roomViewer.includes("Environment preset="));
  assert.ok(!globals.includes("overflow-x:clip"));
  assert.ok(!publicShell.includes("overflow-x:clip"));
  assert.ok(!roomDetail.includes('overflow-x-clip'));
  assert.ok(!roomCss.includes("overflow-x:clip"));
  assert.ok(!adminShellCss.includes(".still-admin-main{min-width:0;max-width:100%;width:100%;overflow-x:clip"));
  assert.ok(!adminLayout.includes("overflow-x-clip"));
});

test("hero and secondary availability searches retain separate responsive compositions", async () => {
  const home = await readFile(new URL("../src/app/home-reference.css", import.meta.url), "utf8");
  const homePolish = await readFile(new URL("../src/app/home.global.css", import.meta.url), "utf8");
  assert.ok((home + homePolish).includes(".sola-homepage .hero-search .still-search-panel"));
  assert.ok((home + homePolish).includes(".sola-homepage .search-band"));
});

test("shared actions, room media and mobile navigation keep their STILL contrast", async () => {
  const globals = await readFile(new URL("../src/app/globals.css", import.meta.url), "utf8");
  const roomCss = await readFile(new URL("../src/components/RoomDetailContent.global.css", import.meta.url), "utf8");
  const navbarCss = await readFile(new URL("../src/components/Navbar.global.css", import.meta.url), "utf8");
  const adminShellCss = await readFile(new URL("../src/app/admin/admin-shell.css", import.meta.url), "utf8");
  const adminSidebar = await readFile(new URL("../src/components/admin/AdminSidebar.tsx", import.meta.url), "utf8");
  const adminTopbar = await readFile(new URL("../src/components/admin/AdminTopbar.tsx", import.meta.url), "utf8");
  const navbar = await readFile(new URL("../src/components/Navbar.tsx", import.meta.url), "utf8");
  assert.ok(globals.includes("still-booking-submit"));
  assert.ok(roomCss.includes("still-room-detail-image-stage img"));
  assert.ok(navbarCss.includes("mobile-nav-link"));
  assert.ok(adminShellCss.includes(".admin-reference-page .admin-route"));
  assert.ok(adminSidebar.includes("bg-[var(--st-forest-ink)]"));
  assert.ok(adminTopbar.includes("sticky top-0"));
  assert.ok(navbar.includes("<link.icon size={17}"));
});

test("booking conversations expose persisted read receipts and refresh while visible", async () => {
  const route = await readFile(new URL("../src/app/api/bookings/[id]/messages/route.ts", import.meta.url), "utf8");
  const component = await readFile(new URL("../src/components/BookingMessages.tsx", import.meta.url), "utf8");
  assert.ok(route.indexOf("await BookingMessage.updateMany") < route.indexOf("const messages = await BookingMessage.find"), "Read receipts must be persisted before the inbox response is fetched");
  assert.match(route, /select\("_id senderRole message createdAt readAt"\)/);
  assert.match(component, /item\.readAt \? "Read" : "Unread"/);
  assert.match(component, /window\.setInterval\(\(\) =>/);
});

test("analytics renewals are counted and reports export their traffic and enquiry totals", async () => {
  const analytics = await readFile(new URL("../src/components/Analytics.tsx", import.meta.url), "utf8");
  const reports = await readFile(new URL("../src/app/api/admin/reports/route.ts", import.meta.url), "utf8");
  assert.match(analytics, /getItem\(SESSION_STARTED_KEY\) !== sessionId/);
  assert.match(reports, /\["traffic", "page_views"/);
  assert.match(reports, /\["traffic", "unique_visitors"/);
  assert.match(reports, /\["enquiries", "new_enquiries"/);
});

test("room detail uses real property arrival policies and contact details", async () => {
  const route = await readFile(new URL("../src/app/rooms/[id]/page.tsx", import.meta.url), "utf8");
  const component = await readFile(new URL("../src/components/RoomDetailContent.tsx", import.meta.url), "utf8");
  assert.match(route, /checkInTime checkOutTime arrivalInstructions cancellationPolicy address contactPhone/);
  assert.match(component, /The details of your stay\./);
  assert.match(component, /propertyDetails\.cancellationPolicy/);
  assert.match(component, /propertyDetails\.arrivalInstructions/);
});

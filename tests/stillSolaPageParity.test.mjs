import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join, sep } from "node:path";
import { fileURLToPath } from "node:url";

const sourceRoot = fileURLToPath(new URL("../src/", import.meta.url));

async function listCssFiles(directory = sourceRoot, prefix = "") {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const relative = prefix ? join(prefix, entry.name) : entry.name;
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) return listCssFiles(absolute, relative);
    return entry.isFile() && entry.name.endsWith(".css") && !entry.name.endsWith(".module.css") ? [relative.split(sep).join("/")] : [];
  }));
  return nested.flat();
}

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
  ["src/app/admin/(private)/overview/page.tsx", "admin-overview"],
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

test("all 40 screen implementations expose their expected STILL SOLA identity", async () => {
  assert.equal(routes.length, 40);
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
  assert.deepEqual(counts, { guest: 17, admin: 23 });
});

test("canonical route registry covers 40 unique guest and admin screens", async () => {
  const registry = await readFile(new URL("../src/lib/stillSolaRoutes.ts", import.meta.url), "utf8");
  const entries = [...registry.matchAll(/area: "(guest|admin)", screen: "([^"]+)", path:/g)];
  assert.equal(entries.length, 40);
  const screens = entries.map((entry) => entry[2]);
  assert.equal(new Set(screens).size, 40, "Screen identities must be unique");
  assert.equal(entries.filter((entry) => entry[1] === "guest").length, 17);
  assert.equal(entries.filter((entry) => entry[1] === "admin").length, 23);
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

test("the TSX-first architecture has only two shared application stylesheets", async () => {
  const globals = await readFile(new URL("../src/app/globals.css", import.meta.url), "utf8");
  const adminShellCss = await readFile(new URL("../src/app/admin/admin-shell.css", import.meta.url), "utf8");
  const cssFiles = (await listCssFiles()).sort();
  assert.deepEqual(cssFiles, ["app/admin/admin-shell.css", "app/globals.css"]);
  assert.equal((globals.match(/@import/g) || []).length, 1, "Only Tailwind should be imported globally");
  assert.ok(globals.includes("--st-forest-ink"));
  assert.ok(globals.includes("--st-ux-gutter"));
  assert.ok(globals.includes(".still-auth-page"), "Shared auth presentation belongs to the app foundation");
  assert.ok(globals.includes(".legal-page"), "Shared legal presentation belongs to the app foundation");
  assert.ok(adminShellCss.includes(".admin-theme"));
  assert.ok(adminShellCss.includes(".admin-route-scope"));
  assert.ok(globals.includes("--st-action-primary-bg:#17211B"), "Light mode defines a semantic primary action surface");
  assert.ok(globals.includes("--st-action-primary-bg:#D9FB62"), "Dark mode defines a semantic primary action surface");
  assert.ok(globals.includes("--st-input-bg:#FBFAF5"), "Light mode defines semantic input tokens");
  assert.ok(globals.includes("--st-input-bg:#17221B"), "Dark mode defines semantic input tokens");
});
test("route styles are colocated in their owning TSX files", async () => {
  const home = await readFile(new URL("../src/app/page.tsx", import.meta.url), "utf8");
  const hero = await readFile(new URL("../src/components/StillSolaHero.tsx", import.meta.url), "utf8");
  const heroStyles = await readFile(new URL("../src/components/StillSolaHero.module.css", import.meta.url), "utf8");
  const rooms = await readFile(new URL("../src/app/rooms/page.tsx", import.meta.url), "utf8");
  const adminPage = await readFile(new URL("../src/app/admin/(private)/analytics/page.tsx", import.meta.url), "utf8");
  const adminShell = await readFile(new URL("../src/app/admin/(private)/layout.tsx", import.meta.url), "utf8");
  assert.ok(home.includes("homePageStyles"));
  assert.ok(home.includes("dangerouslySetInnerHTML"), "Server-rendered home styles must be emitted as a native style element");
  assert.ok(hero.includes("styles.searchPanel"), "The extracted hero owns its search panel component");
  assert.ok(heroStyles.includes(".searchPanel :global(.still-search-panel--hero)"), "Hero search layout belongs to the hero CSS module");
  assert.ok(rooms.includes("<style jsx global>"));
  assert.ok(rooms.includes(".still-rooms-page"));
  assert.ok(adminPage.includes("<style jsx>"), "Analytics owns its scoped page styles in TSX");
  assert.ok(adminPage.includes("admin-analytics"));
  assert.ok(!adminPage.includes("route-migration.css"));
  assert.ok(adminShell.includes("admin-shell.css"));
  assert.ok(!adminShell.includes("route-migration.css"), "Admin route styles must not be loaded by the shared shell");
  assert.doesNotMatch(home, /import\s+["'][^"']+\.css["']/);
  assert.doesNotMatch(rooms, /import\s+["'][^"']+\.css["']/);
});
test("interactive and loading components own their visual styles in TSX", async () => {
  const pairs = [
    ["src/components/ThemeToggle.tsx", "still-theme-toggle"],
    ["src/components/StoryHero.tsx", "still-video-loader__sun"],
    ["src/components/PublicPageSkeleton.tsx", "still-public-skeleton"],
    ["src/components/admin/AdminPageSkeleton.tsx", "admin-skeleton-block"],
    ["src/components/BookingMessages.tsx", "still-booking-messages"],
    ["src/components/ReviewForm.tsx", "still-review-form"],
    ["src/components/SearchBar.tsx", "still-search-panel"],
    ["src/components/Room3DViewer.tsx", "still-room-3d-viewer"],
  ];
  for (const [componentPath, selector] of pairs) {
    const component = await readFile(new URL("../" + componentPath, import.meta.url), "utf8");
    assert.ok(component.includes("<style"), componentPath + " must emit its colocated styles");
    assert.ok(component.includes(selector), componentPath + " must own " + selector);
    assert.doesNotMatch(component, /import\\s+["'][^"']+\\.css["']/);
  }
  const registry = await readFile(new URL("../src/components/StyledJsxRegistry.tsx", import.meta.url), "utf8");
  const rootLayout = await readFile(new URL("../src/app/layout.tsx", import.meta.url), "utf8");
  assert.match(registry, /useServerInsertedHTML/);
  assert.match(registry, /StyleRegistry/);
  assert.match(rootLayout, /StyledJsxRegistry/);
});
test("SOLA tokens, responsive layouts and reduced-motion support survive migration", async () => {
  const globals = await readFile(new URL("../src/app/globals.css", import.meta.url), "utf8");
  const adminShellCss = await readFile(new URL("../src/app/admin/admin-shell.css", import.meta.url), "utf8");
  const home = await readFile(new URL("../src/app/page.tsx", import.meta.url), "utf8");
  const publicSkeleton = await readFile(new URL("../src/components/PublicPageSkeleton.tsx", import.meta.url), "utf8");
  const adminSkeleton = await readFile(new URL("../src/components/admin/AdminPageSkeleton.tsx", import.meta.url), "utf8");
  for (const token of ["#17211B", "#F1EFE6", "#FBFAF5", "#D9FB62", "#E47A5F", "#0E1510", "#223129", "#D9DED3"]) {
    assert.ok(globals.includes(token), "Missing shared SOLA token " + token);
  }
  assert.ok(home.includes("max-width:767px"));
  assert.ok(globals.includes("prefers-reduced-motion:reduce"));
  assert.ok(home.includes("prefers-reduced-motion"));
  assert.ok(publicSkeleton.includes("still-skeleton-shimmer"));
  assert.ok(adminSkeleton.includes("admin-skeleton-sheen"));
  assert.ok(adminShellCss.includes("prefers-reduced-motion"));
});
test("public, auth and protected admin loading boundaries have one clear owner", async () => {
  const loader = await readFile(new URL("../src/components/RouteLoadingSkeleton.tsx", import.meta.url), "utf8");
  const rootLoading = await readFile(new URL("../src/app/loading.tsx", import.meta.url), "utf8");
  const adminLoginLoading = await readFile(new URL("../src/app/admin/(public)/login/loading.tsx", import.meta.url), "utf8");
  const privateLayout = await readFile(new URL("../src/app/admin/(private)/layout.tsx", import.meta.url), "utf8");
  const adminSkeleton = await readFile(new URL("../src/components/admin/AdminPageSkeleton.tsx", import.meta.url), "utf8");
  const privateLoadingPath = new URL("../src/app/admin/(private)/loading.tsx", import.meta.url);

  assert.match(rootLoading, /RouteLoadingSkeleton/);
  for (const screen of ["home", "rooms", "room-detail", "booking", "gallery", "about", "contact", "login", "register", "forgot-password", "reset-password", "my-bookings", "guest-booking-detail", "voucher", "privacy", "terms", "cookie-preferences"]) {
    assert.ok(loader.includes('"'+screen+'"'), "Missing guest skeleton mapping for "+screen);
  }
  assert.match(loader, /screen\?\.startsWith\("admin-"\)/);
  assert.match(loader, /return null/);
  assert.ok(!loader.includes("AdminPageSkeleton"), "The root fallback must not replace the admin shell with a second full-page skeleton");
  assert.match(privateLayout, /function AdminLoadingScreen/);
  assert.match(privateLayout, /status === "loading"/);
  assert.match(privateLayout, /AdminLoadingScreen screenId=\{screenId\}/);
  assert.match(adminLoginLoading, /still-admin-auth-skeleton/);
  assert.equal((adminSkeleton.match(/pathname\.startsWith\("\/admin\/visitors"\)/g) || []).length, 1);
  assert.match(adminSkeleton, /title: "Visitors"[\s\S]*?kind: "insights"/);


  for (const routePrefix of [
    '/admin/bookings/', '/admin/bookings', '/admin/rooms/new', '/edit',
    '/admin/rooms', '/admin/gallery', '/admin/settings', '/admin/messages',
    '/admin/housekeeping', '/admin/users', '/admin/visitors', '/admin/analytics',
    '/admin/reports', '/admin/payments', '/admin/cancellations', '/admin/reviews',
    '/admin/enquiries', '/admin/audit-logs', '/admin/emails', '/admin/demo',
  ]) {
    assert.ok(adminSkeleton.includes(routePrefix), "Missing protected admin route description: "+routePrefix);
  }
  await assert.rejects(
    readFile(privateLoadingPath),
    { code: "ENOENT" },
    "Protected admin routes must not add a second route loading boundary"
  );
});

test("page roots do not clip horizontal content or hide responsive endpoints", async () => {
  const globals = await readFile(new URL("../src/app/globals.css", import.meta.url), "utf8");
  const publicShell = await readFile(new URL("../src/components/PublicLayoutWrapper.tsx", import.meta.url), "utf8");
  const adminShellCss = await readFile(new URL("../src/app/admin/admin-shell.css", import.meta.url), "utf8");
  const adminLayout = await readFile(new URL("../src/app/admin/(private)/layout.tsx", import.meta.url), "utf8");
  const roomDetail = await readFile(new URL("../src/components/RoomDetailContent.tsx", import.meta.url), "utf8");
  const roomViewer = await readFile(new URL("../src/components/Room3DViewer.tsx", import.meta.url), "utf8");
  assert.ok(roomViewer.includes('new DRACOLoader()'), "The original GLB is decoded with Three.js Draco");
  assert.ok(roomViewer.includes('decoder.setDecoderPath("/draco/")'), "The room GLB uses the same-origin Draco decoder");
  assert.ok(roomViewer.includes('new GLTFLoader()'), "The GLTF loader decodes the original public model file");
  assert.ok(roomViewer.includes('const ROOM_MODEL_URL = "/models/bedroom.glb"'));
  assert.ok(!roomViewer.includes("Environment preset="));
  assert.ok(!globals.includes("overflow-x:clip"));
  assert.ok(!publicShell.includes("overflow-x:clip"));
  assert.ok(!roomDetail.includes("overflow-x:clip"));
  assert.ok(!adminShellCss.includes(".still-admin-main{min-width:0;max-width:100%;width:100%;overflow-x:clip"));
  assert.ok(!adminLayout.includes("overflow-x-clip"));
});
test("hero and secondary availability searches retain separate responsive compositions", async () => {
  const home = await readFile(new URL("../src/app/page.tsx", import.meta.url), "utf8");
  const heroStyles = await readFile(new URL("../src/components/StillSolaHero.module.css", import.meta.url), "utf8");
  const searchBar = await readFile(new URL("../src/components/SearchBar.tsx", import.meta.url), "utf8");
  assert.ok(heroStyles.includes(".searchPanel :global(.still-search-panel--hero)"));
  assert.ok(home.includes(".sola-homepage .search-band"));
  assert.ok(searchBar.includes("still-search-panel"));
});
test("shared actions, room media and mobile navigation keep their STILL contrast", async () => {
  const globals = await readFile(new URL("../src/app/globals.css", import.meta.url), "utf8");
  const roomDetail = await readFile(new URL("../src/components/RoomDetailContent.tsx", import.meta.url), "utf8");
  const navbar = await readFile(new URL("../src/components/Navbar.tsx", import.meta.url), "utf8");
  const adminShellCss = await readFile(new URL("../src/app/admin/admin-shell.css", import.meta.url), "utf8");
  const adminSidebar = await readFile(new URL("../src/components/admin/AdminSidebar.tsx", import.meta.url), "utf8");
  const adminTopbar = await readFile(new URL("../src/components/admin/AdminTopbar.tsx", import.meta.url), "utf8");
  assert.ok(globals.includes("still-booking-submit"));
  assert.ok(roomDetail.includes(".still-room-detail-image-stage img"));
  assert.ok(navbar.includes("mobile-nav-link"));
  assert.ok(adminShellCss.includes(".admin-theme .admin-route-scope"));
  assert.ok(adminSidebar.includes("bg-[var(--st-sidebar-bg)]"));
  assert.ok(adminSidebar.includes("text-[var(--st-sidebar-text)]"));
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
test("second-pass guest experience, invoice and operational overview have page-owned implementations", async () => {
  const footer = await readFile(new URL("../src/components/Footer.tsx", import.meta.url), "utf8");
  const searchBar = await readFile(new URL("../src/components/SearchBar.tsx", import.meta.url), "utf8");
  const gallery = await readFile(new URL("../src/app/gallery/page.tsx", import.meta.url), "utf8");
  const privacy = await readFile(new URL("../src/app/privacy/page.tsx", import.meta.url), "utf8");
  const terms = await readFile(new URL("../src/app/terms/page.tsx", import.meta.url), "utf8");
  const contact = await readFile(new URL("../src/app/contact/page.tsx", import.meta.url), "utf8");
  const bookingDetail = await readFile(new URL("../src/app/my-bookings/[id]/page.tsx", import.meta.url), "utf8");
  const guestBookingApi = await readFile(new URL("../src/app/api/bookings/[id]/route.ts", import.meta.url), "utf8");
  const invoice = await readFile(new URL("../src/lib/createInvoicePdf.ts", import.meta.url), "utf8");
  const invoiceRoute = await readFile(new URL("../src/app/api/bookings/[id]/invoice/route.ts", import.meta.url), "utf8");
  const overview = await readFile(new URL("../src/components/admin/AdminOverview.tsx", import.meta.url), "utf8");
  const overviewApi = await readFile(new URL("../src/app/api/admin/overview/route.ts", import.meta.url), "utf8");
  const overviewRoute = await readFile(new URL("../src/app/admin/(private)/overview/page.tsx", import.meta.url), "utf8");
  const notification = await readFile(new URL("../src/components/admin/AdminTopbar.tsx", import.meta.url), "utf8");

  assert.ok(footer.includes("Designed &amp; Developed by"));
  assert.ok(footer.includes("Zain Shah"), "The public developer credit must use the approved display name");
  assert.ok(footer.includes("https://github.com/zainshah3464"), "The footer links to the supplied GitHub profile");
  assert.ok(!footer.includes("Ceylivo Studio"));
  assert.ok(!footer.includes("github.com/ceylivo"));
  assert.ok(footer.includes("Quick Links") && footer.includes("Legal"));
  assert.ok(searchBar.includes("withPortal={isMobilePicker}"));
  assert.ok(searchBar.includes('isMobilePicker ? "bottom" : "bottom-start"'));
  assert.ok(gallery.includes(".still-gallery-page-top"));
  assert.ok(gallery.includes(".still-gallery-intro"));
  assert.ok(!gallery.includes("window.setTimeout"));
  assert.ok(privacy.includes('aria-label="On this page"'));
  assert.ok(terms.includes('aria-label="On this page"'));
  assert.ok(privacy.includes("scroll-margin-top"));
  assert.ok(terms.includes("scroll-margin-top"));
  assert.ok(contact.includes(".contact-submit:disabled"));
  assert.ok(contact.includes(".contact-status-error"));
  assert.ok(bookingDetail.includes("still-payment-history"));
  assert.ok(bookingDetail.includes("outstandingBalance"));
  assert.ok(guestBookingApi.includes("userId: session.user.id"), "Guest booking details remain restricted to the signed-in guest");
  assert.ok(invoice.includes("RESERVATION TOTAL"));
  assert.ok(invoice.includes('sectionHeading("Recorded payment activity")'));
  assert.ok(invoice.includes("processor settlement"));
  assert.ok(invoiceRoute.includes("transactions:"));
  assert.ok(invoiceRoute.includes("addOns"));
  assert.ok(overviewRoute.includes('data-sola-screen="admin-overview"'));
  assert.ok(overview.includes("/api/admin/overview"));
  assert.ok(overview.includes("Recorded financial activity"));
  assert.ok(overviewApi.includes('session.user.role !== "admin"'));
  assert.ok(overviewApi.includes("PaymentLedger.aggregate"));
  assert.ok(overviewApi.includes("HousekeepingTask.aggregate"));
  assert.ok(overviewApi.includes("overdue: ["));
  assert.ok(overviewApi.includes("inspected: ["));
  assert.ok(notification.includes('aria-controls="admin-notifications-menu"'));
  assert.ok(notification.includes("position:fixed!important"));
});

test("recovery screens and scrollbar treatments are branded, visible and theme-aware", async () => {
  const notFound = await readFile(new URL("../src/app/not-found.tsx", import.meta.url), "utf8");
  const routeError = await readFile(new URL("../src/app/error.tsx", import.meta.url), "utf8");
  const globalError = await readFile(new URL("../src/app/global-error.tsx", import.meta.url), "utf8");
  const offline = await readFile(new URL("../public/offline.html", import.meta.url), "utf8");
  const globals = await readFile(new URL("../src/app/globals.css", import.meta.url), "utf8");
  assert.ok(notFound.includes("still-not-found"));
  assert.ok(routeError.includes("reset") && routeError.includes("TRY AGAIN"));
  assert.ok(!routeError.includes("{error.message}"));
  assert.ok(globalError.includes("<html lang=") && globalError.includes("<body>"));
  assert.ok(globalError.includes("localStorage.getItem(\"still-theme\")"));
  assert.ok(offline.includes("not available in the current offline cache"));
  assert.ok(offline.includes("protected information or booking actions"));
  assert.ok(globals.includes("*::-webkit-scrollbar-track{background:transparent}"));
  assert.ok(globals.includes("--st-sidebar-bg:#1E2A24"), "Dark admin navigation uses a distinct charcoal-forest surface");
  assert.ok(globals.includes("--st-sidebar-hover:rgba(241,239,230,.075)"));
  assert.ok(globals.includes(".no-scrollbar{scrollbar-width:thin"));
  assert.ok(!globals.includes(".no-scrollbar::-webkit-scrollbar{display:none}"));
});

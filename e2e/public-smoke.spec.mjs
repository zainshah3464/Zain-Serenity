import { test, expect } from "@playwright/test";

const viewportHeights = { 375: 812, 390: 844, 768: 1024, 1366: 768, 1920: 1080 };

async function revealPageForScreenshot(page) {
  await page.evaluate(async () => {
    const previousBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";
    const step = Math.max(320, Math.floor(window.innerHeight * 0.75));
    let y = 0;
    let stableBottomFrames = 0;
    while (stableBottomFrames < 2) {
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      y = Math.min(y + step, maxScroll);
      window.scrollTo(0, y);
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      if (y >= Math.max(0, document.documentElement.scrollHeight - window.innerHeight)) {
        stableBottomFrames += 1;
      } else {
        stableBottomFrames = 0;
      }
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    window.scrollTo(0, 0);
    document.documentElement.style.scrollBehavior = previousBehavior;
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
  });
}

test("home page renders the hospitality demo", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.locator("body")).toContainText(/Zain|Serenity|Rooms/i);
});

test("room catalogue renders its primary heading", async ({ page }) => {
  const response = await page.goto("/rooms");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: /rooms\s*&\s*suites\./i })).toBeVisible();
});

test("contact page renders a usable page heading", async ({ page }) => {
  const response = await page.goto("/contact");
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1").first()).toBeVisible();
});

test("public property settings endpoint returns safe defaults and no-store", async ({ request }) => {
  const response = await request.get("/api/property-settings");
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toContain("no-store");
  const settings = await response.json();
  expect(settings).toHaveProperty("propertyName");
  expect(settings).toHaveProperty("currency");
  expect(settings).toHaveProperty("taxRate");
});

test("booking API rejects anonymous booking attempts", async ({ request }) => {
  const response = await request.post("/api/bookings", { data: {} });
  expect(response.status()).toBe(401);
});



test("booking summary uses the verified room record instead of editable URL metadata", async ({ page }) => {
  const query = new URLSearchParams({
    roomId: "650000000000000000000002",
    roomName: "Injected URL Room",
    price: "0.01",
    image: "/images/hero-fallback.jpg",
    rating: "5",
  });
  await page.goto("/booking?" + query.toString());

  const bookingPage = page.locator(".still-booking-page");
  await expect(bookingPage.getByRole("heading", { name: "E2E Test Room" })).toBeVisible();
  await expect(bookingPage.getByRole("heading", { name: "Injected URL Room" })).toHaveCount(0);
  await expect(bookingPage.getByText(/120\.00/).first()).toBeVisible();
  await expect(bookingPage.getByText("(5.0/5)")).toHaveCount(0);
});

test("booking without a real room selection explains the next step", async ({ page }) => {
  const query = new URLSearchParams({ roomName: "Injected URL Room", price: "0.01" });
  await page.goto("/booking?" + query.toString());

  await expect(page.getByRole("heading", { name: "Choose a room before booking." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Injected URL Room" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /browse available rooms/i })).toBeVisible();
});

test("robots.txt keeps private guest and admin routes out of search indexing", async ({ request }) => {
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toContain("Disallow: /admin");
  expect(body).toContain("Disallow: /my-bookings");
  expect(body).toContain("Disallow: /api");
  expect(body).toContain("Sitemap:");
});


test("health endpoint reports database readiness without caching", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toContain("no-store");
  const health = await response.json();
  expect(health.status).toBe("ok");
  expect(health.database).toBe("connected");
  expect(health.responseTimeMs).toEqual(expect.any(Number));
});

test("public pages remain horizontally contained at mobile widths", async ({ page }, testInfo) => {
  test.setTimeout(600_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const routes = [
    { path: "/", screen: "home" },
    { path: "/about", screen: "about" },
    { path: "/contact", screen: "contact" },
    { path: "/gallery", screen: "gallery" },
    { path: "/booking?roomId=650000000000000000000005&checkIn=2027-03-20&checkOut=2027-03-21&guests=2", screen: "booking" },
    { path: "/rooms", screen: "rooms" },
    { path: "/rooms/650000000000000000000005", screen: "room-detail" },
    { path: "/login", screen: "login" },
    { path: "/register", screen: "register" },
    { path: "/forgot-password", screen: "forgot-password" },
    { path: "/reset-password?email=e2e@example.test&token=invalid", screen: "reset-password" },
    { path: "/privacy", screen: "privacy" },
    { path: "/terms", screen: "terms" },
    { path: "/cookie-preferences", screen: "cookie-preferences" },
  ];
  const intermediateWidthRoutes = routes.filter((item) =>
    ["home", "booking", "rooms", "room-detail"].includes(item.screen)
  );

  async function verifyRoute(item, width, theme, capture = false) {
    await page.setViewportSize({ width, height: viewportHeights[width] ?? 900 });
    const response = await page.goto(item.path, { waitUntil: "domcontentloaded" });
    expect(response?.status(), item.path + " should load at " + width + "px").toBe(200);
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await expect(
      page.locator('[data-sola-route="' + item.screen + '"]').first(),
      item.path + " should expose its canonical screen identity"
    ).toBeVisible();
    // The room-detail concept model is intentionally lazy-loaded below the fold.
    // Its busy marker must not be treated as a blocking page skeleton.
    const blockingLoadingSelectors = [
      item.screen === "room-detail"
        ? '[aria-busy="true"]:not(.still-room-3d-skeleton)'
        : '[aria-busy="true"]',
      ".still-public-skeleton",
      ".still-gallery-skeleton-grid",
      ...(item.screen === "room-detail" ? [] : [".still-inline-room-skeleton"]),
    ].join(", ");
    await expect(page.locator(blockingLoadingSelectors)).toHaveCount(0, { timeout: 15000 });
    await expect.poll(
      () => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)),
      { message: item.path + " should not overflow horizontally at " + width + "px in " + theme + " mode" }
    ).toBeLessThanOrEqual(width);

    if (item.screen === "home" && width === 320) {
      await expect(page.locator("[data-theme-toggle]").first()).toBeVisible();
      await expect(page.locator(".mobile-menu").first()).toBeVisible();
    }

    if (capture) {
      await revealPageForScreenshot(page);
      if (item.screen === "room-detail") {
        await expect(page.locator(".still-room-3d-viewer").first()).toHaveAttribute(
          "data-preview-state", /^(ready|stalled|error)$/, { timeout: 12_000 }
        );
        // Chromium's full-page compositor can stall on a live WebGL canvas.
        // Keep the route layout in the review artifact and replace only the GPU
        // surface with a lightweight static preview for this screenshot.
        await page.addStyleTag({ content: `
          .still-room-3d-viewer canvas { display: none !important; }
          .still-room-3d-viewer::after {
            content: "Interactive room preview";
            position: absolute; inset: 0; display: grid; place-items: center;
            color: #26342b; font: 600 14px/1.5 system-ui, sans-serif;
            background: radial-gradient(ellipse at 50% 35%, #f7f1e6 0%, #d8cbbb 100%);
            pointer-events: none;
          }
        ` });
      }
      await page.screenshot({
        path: testInfo.outputPath("guest-" + item.screen + "-" + theme + "-" + width + ".png"),
        fullPage: item.screen !== "room-detail",
        animations: "disabled",
        caret: "hide",
      });
    }
  }

  for (const theme of ["light", "dark"]) {
    await page.addInitScript((appearance) => window.localStorage.setItem("still-theme", appearance), theme);

    // Every guest route is checked at a narrow phone width and a wide desktop
    // width in both themes. Capture the visual review once per route/theme at
    // desktop size; mobile checks stay focused on layout and overflow.
    for (const item of routes) {
      await verifyRoute(item, 320, theme);
      await verifyRoute(item, 1440, theme, true);
    }

    // Exercise intermediate responsive breakpoints on the layout-heavy routes
    // without repeating expensive full-page captures for every breakpoint.
    for (const width of [375, 390, 768, 1366, 1920]) {
      for (const item of intermediateWidthRoutes) {
        await verifyRoute(item, width, theme);
      }
    }
  }
});


test("analytics consent banner records an explicit visitor choice", async ({ page }) => {
  await page.goto("/");
  const banner = page.getByTestId("analytics-consent-banner");
  await expect(banner).toBeVisible();
  await banner.getByRole("button", { name: /accept analytics/i }).click();
  await expect(banner).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.cookie)).toContain("analytics_consent=accepted");
});

test("theme selection persists across navigation and switches the shared palette", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.evaluate(() => window.localStorage.removeItem("still-theme"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.locator("[data-theme-toggle]").first().click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect.poll(() => page.evaluate(() => window.localStorage.getItem("still-theme"))).toBe("dark");
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(17, 25, 19)");
  await page.goto("/about");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.locator("[data-theme-toggle]").first().click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(241, 239, 230)");
});

test("unknown room routes render the designed 404 instead of a blank page", async ({ page }) => {
  // The nested loading.tsx boundary streams the route shell first; Next.js can
  // therefore send HTTP 200 even though notFound() renders the 404 UI.
  await page.goto("/rooms/not-a-valid-room-id");
  await expect(page.getByRole("heading", { name: "This page took a different turn." })).toBeVisible();
  await expect(page.getByRole("link", { name: /return home/i })).toBeVisible();
});


test("About story carousel exposes working accessible scene controls", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/about");
  const next = page.getByRole("button", { name: "Next story scene" });
  await expect(next).toBeVisible();
  await expect(page.getByRole("button", { name: "Show scene 1: THE SETTING" })).toHaveAttribute("aria-pressed", "true");
  await next.click();
  await expect(page.getByRole("button", { name: "Show scene 2: THE DETAILS" })).toHaveAttribute("aria-pressed", "true");
});


test("SOLA Volt buttons keep Forest Ink contrast in both themes", async ({ page }) => {
  await page.goto("/rooms");
  const results = await page.evaluate(() => {
    const host = document.querySelector(".still-interior-main");
    if (!host) throw new Error("Public route wrapper missing");
    const volt = document.createElement("a");
    volt.className = "btn btn--volt";
    const legacy = document.createElement("button");
    legacy.className = "bg-cyan-700 text-white";
    legacy.textContent = "Action";
    host.append(volt, legacy);
    const read = (element) => ({ background: getComputedStyle(element).backgroundColor, color: getComputedStyle(element).color });
    const light = { btn: read(volt), legacy: read(legacy) };
    document.documentElement.dataset.theme = "dark";
    const dark = { btn: read(volt), legacy: read(legacy) };
    volt.remove(); legacy.remove();
    return { light, dark };
  });
  for (const theme of [results.light, results.dark]) {
    expect(theme.btn.background).toBe("rgb(217, 251, 98)");
    expect(theme.btn.color).toBe("rgb(23, 33, 27)");
    expect(theme.legacy.background).toBe("rgb(217, 251, 98)");
    expect(theme.legacy.color).toBe("rgb(23, 33, 27)");
  }
});


test("room availability search carries dates and guest count through detail to booking", async ({ page }) => {
  const checkIn = "2027-03-20";
  const checkOut = "2027-03-21";
  const query = new URLSearchParams({ checkIn, checkOut, guests: "2" });
  await page.goto("/rooms?" + query.toString());

  await expect(page.locator('input[name="checkIn"]')).toHaveValue(checkIn);
  await expect(page.locator('input[name="checkOut"]')).toHaveValue(checkOut);
  await expect(page.locator('select[name="guests"]')).toHaveValue("2");

  const roomLink = page.getByRole("link", { name: "View details for E2E Test Room" });
  await expect(roomLink).toBeVisible();
  await expect(roomLink).toHaveAttribute("href", /checkIn=2027-03-20/);
  await expect(roomLink).toHaveAttribute("href", /checkOut=2027-03-21/);
  await roomLink.click();

  await expect.poll(() => new URL(page.url()).pathname).toBe("/rooms");
  const bookingLink = page.getByRole("link", { name: /book now/i });
  await expect(bookingLink).toHaveAttribute("href", /checkIn=2027-03-20/);
  await expect(bookingLink).toHaveAttribute("href", /checkOut=2027-03-21/);
  await expect(bookingLink).toHaveAttribute("href", /guests=2/);
});

test("room category chips filter the live room catalogue", async ({ page }) => {
  await page.goto("/rooms");
  const filters = page.locator(".still-rooms-filter-row");
  const all = filters.getByRole("button", { name: "All rooms" });
  const featured = filters.getByRole("button", { name: "Featured" });
  await expect(all).toHaveAttribute("aria-pressed", "true");
  await featured.click();
  await expect(featured).toHaveAttribute("aria-pressed", "true");
  await expect(all).toHaveAttribute("aria-pressed", "false");
  await all.click();
  await expect(all).toHaveAttribute("aria-pressed", "true");
});

test("room catalogue service failures show a retry state instead of a false empty result", async ({ page }) => {
  await page.route("**/api/rooms*", (route) => route.fulfill({
    status: 503,
    contentType: "application/json",
    body: JSON.stringify({ error: "E2E room service outage" }),
  }));
  await page.goto("/rooms");
  await expect(page.getByRole("heading", { name: "Room catalogue unavailable." })).toBeVisible();
  await expect(page.getByText("E2E room service outage")).toBeVisible();
  const retry = page.getByRole("button", { name: /try again/i });
  await expect(retry).toBeVisible();
  await page.unroute("**/api/rooms*");
  await retry.click();
  await expect(page.getByRole("link", { name: "View details for E2E Test Room" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Room catalogue unavailable." })).toHaveCount(0);
});

test("homepage guest selector, secondary stay search and featured rooms stay readable in both themes", async ({ page }) => {
  for (const theme of ["light", "dark"]) {
    await page.addInitScript((appearance) => window.localStorage.setItem("still-theme", appearance), theme);
    for (const width of [375, 390, 768, 1366, 1920]) {
      await page.setViewportSize({ width, height: viewportHeights[width] ?? 900 });
      await page.goto("/");
      const heroSearch = page.getByRole("complementary", { name: "Find your stay" });
      const guestSelect = heroSearch.getByLabel("Number of guests");
      await expect(guestSelect).toBeVisible();
      const guestStyle = await guestSelect.evaluate((node) => ({
        color: getComputedStyle(node).color,
        background: getComputedStyle(node).backgroundColor,
        optionColor: getComputedStyle(node.querySelector("option")).color,
        optionBackground: getComputedStyle(node.querySelector("option")).backgroundColor,
        height: node.getBoundingClientRect().height,
        width: node.getBoundingClientRect().width,
      }));
      expect(guestStyle.color).toBe(theme === "dark" ? "rgb(241, 239, 230)" : "rgb(23, 33, 27)");
      expect(guestStyle.height).toBeGreaterThanOrEqual(38);
      expect(guestStyle.width).toBeGreaterThan(0);
      if (width <= 375) {
        const card = await heroSearch.boundingBox();
        const submit = await heroSearch.locator('button[type="submit"]:visible').first().boundingBox();
        expect(card).not.toBeNull();
        expect(submit).not.toBeNull();
        expect(submit?.width || 0).toBeGreaterThan(80);
        expect((card?.height || 0)).toBeLessThan(390);
      }
      const featured = page.locator(".still-featured-rooms .room-card").first();
      await expect(featured).toBeVisible();
      const featuredTextStyle = await featured.evaluate((node) => ({
        surface: getComputedStyle(node.querySelector(".room-info")).backgroundColor,
        title: getComputedStyle(node.querySelector(".room-card-title")).color,
        description: getComputedStyle(node.querySelector(".room-card-description")).color,
        price: getComputedStyle(node.querySelector(".room-price strong")).color,
      }));
      expect(featuredTextStyle.surface).toBe(
        theme === "dark" ? "rgb(23, 34, 27)" : "rgb(251, 250, 245)"
      );
      expect(featuredTextStyle.title).toBe(
        theme === "dark" ? "rgb(241, 239, 230)" : "rgb(23, 33, 27)"
      );
      expect(featuredTextStyle.description).toBe(
        theme === "dark" ? "rgba(241, 239, 230, 0.67)" : "rgb(88, 99, 90)"
      );
      expect(featuredTextStyle.price).toBe(
        theme === "dark" ? "rgb(217, 251, 98)" : "rgb(23, 33, 27)"
      );
      const secondary = page.locator("#stay-search-secondary:visible .still-search-panel").first();
      await expect(secondary).toBeVisible();
      await expect.poll(async () => secondary.evaluate((node) => node.getBoundingClientRect().width)).toBeGreaterThan(250);
      const secondaryCheckIn = secondary.getByLabel("Check-in date");
      await expect(secondaryCheckIn).toBeVisible();
      const dateStyle = await secondaryCheckIn.evaluate((node) => ({ background: getComputedStyle(node).backgroundColor, color: getComputedStyle(node).color }));
      expect(dateStyle).toEqual({ background: "rgb(251, 250, 245)", color: "rgb(23, 33, 27)" });
      const secondaryAction = secondary.locator('button[type="submit"]');
      const actionStyle = await secondaryAction.evaluate((node) => ({ background: getComputedStyle(node).backgroundColor, color: getComputedStyle(node).color }));
      expect(actionStyle).toEqual({ background: "rgb(23, 33, 27)", color: "rgb(241, 239, 230)" });
      const secondaryHeading = page.locator("#stay-search-secondary:visible .search-band-heading strong:visible").first();
      await expect(secondaryHeading).toHaveCSS("color", "rgb(23, 33, 27)");
      await expect.poll(() => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth))).toBeLessThanOrEqual(width);
    }
  }
});

test("footer uses the approved developer credit and working configured contact links", async ({ page }) => {
  await page.goto("/");
  const footer = page.locator("footer.still-footer").last();
  await expect(footer).toBeAttached();
  await expect(footer.locator(".footer-author")).toHaveText("Zain Shah");
  const github = footer.getByRole("link", { name: "GitHub profile" });
  await expect(github).toHaveAttribute("href", "https://github.com/zainshah3464");
  await expect(github).toHaveAttribute("target", "_blank");
  const developerEmail = footer.getByRole("link", { name: "zainshahas110@gmail.com" });
  await expect(developerEmail).toHaveAttribute("href", "mailto:zainshahas110@gmail.com");
  const emailLink = footer.locator('a[href^="mailto:"]').first();
  await expect(emailLink).toBeAttached();
  const emailHref = await emailLink.getAttribute("href");
  expect(emailHref?.startsWith("mailto:")).toBe(true);
  expect(emailHref?.includes("@")).toBe(true);
  const phoneLink = footer.locator('a[href^="tel:"]').first();
  await expect(phoneLink).toBeAttached();
  const phoneHref = await phoneLink.getAttribute("href");
  expect(phoneHref?.startsWith("tel:")).toBe(true);
  expect(phoneHref?.slice(4)).toMatch(/^[+0-9]+$/);
  const addressLink = footer.locator('a[href*="google.com/maps/search"]').first();
  await expect(addressLink).toBeAttached();
  await expect(addressLink).toHaveAttribute("target", "_blank");
});

test("about CTA, gallery introduction, contact layout and mobile footer keep clear contrast and spacing", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 850 });
  await page.goto("/about");
  const aboutCta = page.locator(".still-about-primary-link:visible");
  await expect(aboutCta).toBeVisible();
  await expect.poll(() => aboutCta.evaluate((node) => getComputedStyle(node).color)).toBe("rgb(23, 33, 27)");
  await page.goto("/gallery");
  const intro = page.locator(".still-gallery-intro:visible").first();
  await expect(intro).toBeVisible();
  const introRect = await intro.boundingBox();
  const titleRect = await page.locator(".still-gallery-title:visible").first().boundingBox();
  expect(introRect).not.toBeNull();
  expect(titleRect).not.toBeNull();
  expect(introRect?.y || 0).toBeGreaterThan((titleRect?.y || 0) + (titleRect?.height || 0));
  await page.goto("/contact");
  await expect(page.locator(".contact-form-panel:visible").first()).toBeVisible();
  await expect(page.locator(".contact-editorial:visible").first()).toBeVisible();
  const contactHeader = await page.locator(".site-header").boundingBox();
  const contactHeading = await page.locator(".still-contact-page-heading:visible").first().boundingBox();
  expect(contactHeader).not.toBeNull();
  expect(contactHeading).not.toBeNull();
  expect(contactHeading?.y || 0).toBeGreaterThanOrEqual((contactHeader?.height || 0) + 20);
  const footer = page.locator("footer.still-footer");
  await expect(footer).toBeAttached();
  const footerWidth = await footer.evaluate((node) => node.scrollWidth - node.clientWidth);
  expect(footerWidth).toBeLessThanOrEqual(1);
  await expect.poll(() => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth))).toBeLessThanOrEqual(375);
});

test("gallery renders seeded local imagery, category filters and an accessible lightbox", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/gallery");
  const intro = page.locator(".still-gallery-intro:visible").first();
  await expect(intro).toBeVisible();
  await expect.poll(async () => (await intro.boundingBox())?.width || 0).toBeGreaterThan(300);
  const tiles = page.locator(".still-gallery-tile");
  await expect(tiles).toHaveCount(4);
  await expect(page.locator(".still-gallery-tile-image").first()).toBeVisible();
  await tiles.first().click();
  await expect(page.getByRole("dialog", { name: "Gallery image preview" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Gallery image preview" })).toHaveCount(0);
  await page.getByRole("button", { name: "All", exact: true }).click();
  await expect(tiles).toHaveCount(9);
});

test("room detail loads the original GLB model locally without external HDRI services", async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  await page.route("https://**", (route) => route.abort());
  const failedRoomAssets = [];
  const decoderRequests = [];
  const decoderResponses = [];
  const modelErrors = [];
  page.on("pageerror", (error) => modelErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && /DRACOLoader|GLTFLoader|bedroom\.glb|draco/i.test(message.text())) {
      modelErrors.push(message.text());
    }
  });
  page.on("request", (request) => {
    if (request.url().includes("/draco/")) decoderRequests.push(new URL(request.url()).pathname);
  });
  page.on("response", (response) => {
    if (response.url().includes("/draco/")) {
      decoderResponses.push({ path: new URL(response.url()).pathname, status: response.status() });
    }
  });
  page.on("requestfailed", (request) => {
    if (/\/(models\/bedroom\.glb|draco\/)/.test(request.url())) {
      failedRoomAssets.push({ url: request.url(), failure: request.failure()?.errorText || "unknown" });
    }
  });
  const modelResponsePromise = page.waitForResponse((response) =>
    new URL(response.url()).pathname === "/models/bedroom.glb"
  );
  const documentResponse = await page.goto("/rooms/650000000000000000000005");
  const contentSecurityPolicy = documentResponse?.headers()["content-security-policy"] || "";
  expect(contentSecurityPolicy).toContain("'wasm-unsafe-eval'");
  expect(contentSecurityPolicy).toContain("connect-src 'self' blob:");
  const viewerSection = page.locator(".still-room-detail-viewer").first();
  await expect(viewerSection).toBeVisible();
  await viewerSection.scrollIntoViewIfNeeded();
  const viewer = viewerSection.locator(".still-room-3d-viewer");
  await expect(viewer).toBeVisible();
  const modelResponse = await modelResponsePromise;
  expect(modelResponse.status()).toBe(200);
  await page.waitForTimeout(4_000);
  const loaderDiagnostics = {
    decoderRequests,
    decoderResponses,
    failedRoomAssets,
    modelErrors,
    viewer: await viewer.evaluate((node) => ({
      state: node.getAttribute("data-preview-state"),
      modelError: node.getAttribute("data-model-error"),
      modelProgress: node.getAttribute("data-model-progress"),
      canvasCount: node.querySelectorAll("canvas").length,
    })),
  };
  console.log("[room-glb-diagnostics]", JSON.stringify(loaderDiagnostics));
  await testInfo.attach("room-glb-diagnostics.json", {
    body: Buffer.from(JSON.stringify(loaderDiagnostics, null, 2)),
    contentType: "application/json",
  });
  expect(modelResponse.headers()["content-type"] || "").toMatch(/model\/gltf-binary|application\/octet-stream/i);
  await expect(page.getByText("3D Model Load Failed")).toHaveCount(0);
  await expect.poll(async () => viewer.getAttribute("data-preview-state"), { timeout: 45_000, message: () => JSON.stringify({ decoderRequests, decoderResponses, failedRoomAssets, modelErrors }) }).toBe("ready");
  await expect(viewer.locator("canvas")).toBeVisible();
  expect(failedRoomAssets).toEqual([]);
  expect(decoderRequests.some((path) => path.endsWith("draco_wasm_wrapper.js"))).toBeTruthy();
  expect(decoderRequests.some((path) => path.endsWith("draco_decoder.wasm"))).toBeTruthy();
  expect(decoderResponses.length).toBeGreaterThan(0);
  expect(decoderResponses.every((response) => response.status === 200), JSON.stringify(decoderResponses)).toBeTruthy();
  expect(modelErrors).toEqual([]);
});

test("room detail keeps one thumbnail scroller, a compact gallery and the guest review section at responsive sizes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const sizes = [
    { width: 375, height: 812 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1366, height: 768 },
    { width: 1920, height: 1080 },
  ];
  for (const theme of ["light", "dark"]) {
    await page.addInitScript((appearance) => window.localStorage.setItem("still-theme", appearance), theme);
    for (const size of sizes) {
      await page.setViewportSize(size);
      const response = await page.goto("/rooms/650000000000000000000005");
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.locator('[data-sola-route="room-detail"]:visible').last()).toBeVisible({ timeout: 15000 });
      const routePage = page.locator('[data-sola-route="room-detail"]:visible').last();
      const gallery = routePage.locator(".still-room-detail-gallery:visible").last();
      const stage = gallery.locator(".still-room-detail-image-stage:visible").last();
      const strip = gallery.locator(".still-room-detail-thumbnails:visible").last();
      await expect(gallery).toBeVisible();
      await expect(stage).toBeVisible();
      await expect(strip.locator("button").first()).toBeVisible();
      const layout = await page.evaluate(() => {
        const wrapper = document.querySelector(".still-room-detail-gallery .still-room-detail-thumbnails-wrap");
        const stripNode = document.querySelector(".still-room-detail-gallery .still-room-detail-thumbnails");
        const description = document.querySelector(".still-room-detail-description");
        if (!wrapper || !stripNode || !description) throw new Error("Room gallery layout nodes are missing.");
        const wrapperStyle = getComputedStyle(wrapper);
        const stripStyle = getComputedStyle(stripNode);
        const stripRect = stripNode.getBoundingClientRect();
        const descriptionRect = description.getBoundingClientRect();
        return {
          wrapperOverflowX: wrapperStyle.overflowX,
          stripOverflowX: stripStyle.overflowX,
          stripOverflowY: stripStyle.overflowY,
          descriptionGap: Math.round(descriptionRect.top - stripRect.bottom),
          wrapperHeight: Math.round(wrapper.getBoundingClientRect().height),
          stripHeight: Math.round(stripRect.height),
          descriptionTop: Math.round(descriptionRect.top),
          stripBottom: Math.round(stripRect.bottom),
          documentWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
          overflowNodes: Array.from(document.querySelectorAll("body *")).map((node) => {
            const rect = node.getBoundingClientRect();
            const style = getComputedStyle(node);
            return { tag: node.tagName, className: String(node.className || "").slice(0,120), left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width), overflowX: style.overflowX };
          }).filter((node) => node.width > 0 && (node.left < -1 || node.right > document.documentElement.clientWidth + 1)).slice(0,12),
        };
      });
      expect(["auto", "scroll"]).not.toContain(layout.wrapperOverflowX);
      expect(layout.stripOverflowX).toBe("auto");
      expect(layout.stripOverflowY).toBe("hidden");
      expect(layout.descriptionGap, JSON.stringify(layout)).toBeLessThanOrEqual(24);
      expect(layout.wrapperHeight).toBeLessThanOrEqual(layout.stripHeight + 2);
      expect(layout.documentWidth, JSON.stringify(layout)).toBeLessThanOrEqual(size.width);
      const reviews = routePage.locator(".still-room-detail-reviews:visible").last();
      await reviews.scrollIntoViewIfNeeded();
      await expect(reviews.getByRole("heading", { name: "Guest Reviews" })).toBeVisible();
      await expect(reviews.getByText("No reviews yet. Be the first to share your experience!")).toBeVisible();
      await expect(reviews.getByRole("link", { name: "login" })).toBeVisible();
    }
  }
});

test("a slow room model exits the 3D loading state and shows a useful fallback", async ({ page }) => {
  test.setTimeout(30_000);
  await page.route("**/models/bedroom.glb", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 15_000));
    await route.abort();
  });
  await page.goto("/rooms/650000000000000000000005");
  const viewerSection = page.locator(".still-room-detail-viewer").first();
  await expect(viewerSection).toBeVisible();
  await viewerSection.scrollIntoViewIfNeeded();
  const viewer = viewerSection.locator(".still-room-3d-viewer");
  await expect(viewer).toBeVisible();
  await expect(viewer).toHaveAttribute("data-preview-state", "stalled", { timeout: 18_000 });
  await expect(viewer.getByTestId("room-3d-stalled")).toBeVisible();
  await expect(viewer.getByTestId("room-3d-stalled")).toContainText(/room preview remains usable/i);
  await expect(viewer.locator("canvas")).toBeVisible();
});

test("homepage hero search keeps its stacked fields readable and stays contained on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await expect(page.locator("#stay-search").first()).toBeVisible();
  await expect(page.locator("#stay-search-secondary").first()).toBeVisible();
  const heroSearch = page.locator("#stay-search").first();
  const fields = heroSearch.locator(".still-search-panel > .still-search-checkin, .still-search-panel > .still-search-checkout, .still-search-panel > .still-search-guests");
  await expect(fields).toHaveCount(3);
  const desktopRects = await fields.evaluateAll((nodes) => nodes.map((node) => {
    const rect = node.getBoundingClientRect();
    return { top: rect.top, height: rect.height, width: rect.width };
  }));
  const submit = await heroSearch.locator(".still-search-panel > button[type=submit]:visible").first().boundingBox();
  expect(submit).not.toBeNull();
  const fieldTops = desktopRects.map((rect) => rect.top);
  expect(Math.abs(fieldTops[0] - fieldTops[1])).toBeLessThan(2);
  expect(fieldTops[2]).toBeGreaterThan(fieldTops[0] + desktopRects[0].height - 2);
  const widths = desktopRects.map((rect) => rect.width);
  expect(Math.abs(widths[0] - widths[1])).toBeLessThan(2);
  expect(widths[2]).toBeGreaterThan(widths[0]);
  expect(widths[0]).toBeGreaterThan(100);
  expect(submit?.y || 0).toBeGreaterThan(desktopRects[2].top + desktopRects[2].height - 2);
  expect(submit?.width || 0).toBeGreaterThan(180);

  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: viewportHeights[width] ?? 900 });
    const mobileCta = await page.locator(".hero-cta").boundingBox();
    const mobileSearchCard = await page.locator("#stay-search").first().boundingBox();
    expect(mobileCta).not.toBeNull();
    expect(mobileSearchCard).not.toBeNull();
    expect(mobileSearchCard?.y || 0).toBeGreaterThan((mobileCta?.y || 0) + (mobileCta?.height || 0) + 12);
    await expect.poll(
      () => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth))
    ).toBeLessThanOrEqual(width);
    await expect(page.locator("#stay-search .still-search-panel > button[type=submit]:visible").first()).toBeVisible();
  }
});

test("homepage featured collection renders three active room cards with local photographs", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await revealPageForScreenshot(page);
  const cards = page.locator(".still-featured-rooms .room-card");
  await expect(cards).toHaveCount(3);
  const cardTitles = await cards.locator(".room-card-title").allTextContents();
  expect(cardTitles).toHaveLength(3);
  expect(cardTitles.every((title) => title.trim().length > 0)).toBeTruthy();
  const loadedImages = await cards.locator("img").evaluateAll((images) =>
    images.length === 3 && images.every((image) => image.complete && image.naturalWidth > 0)
  );
  expect(loadedImages).toBeTruthy();
});


test("unknown public routes such as /asd render the designed 404 at every responsive breakpoint", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const theme of ["light", "dark"]) {
    await page.addInitScript((appearance) => window.localStorage.setItem("still-theme", appearance), theme);
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: viewportHeights[width] ?? 900 });
      const response = await page.goto("/asd");
      expect(response?.status()).toBe(404);
      await expect(page.getByRole("heading", { name: "This page took a different turn." })).toBeVisible();
      await expect(page.getByRole("link", { name: /return home/i })).toBeVisible();
      await expect.poll(() => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth))).toBeLessThanOrEqual(width);
    }
  }
});


test("guest booking list, reservation inbox and voucher stay readable at every breakpoint", async ({ page }, testInfo) => {
  test.setTimeout(600_000);
  await page.goto("/login");
  await page.locator('main form input[type="email"]').fill(process.env.E2E_GUEST_EMAIL);
  await page.locator('main form input[type="password"]').fill(process.env.E2E_GUEST_PASSWORD);
  await page.getByRole("button", { name: /^sign in$/i }).click();
  await expect(page).toHaveURL(/\/$/);

  const bookingPath = "/my-bookings/650000000000000000000004";
  for (const theme of ["light", "dark"]) {
    await page.addInitScript((appearance) => window.localStorage.setItem("still-theme", appearance), theme);
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: viewportHeights[width] ?? 900 });
      await page.goto("/my-bookings");
      await expect(page.locator('[data-sola-route="my-bookings"]')).toBeVisible();
      const bookingCard = page.locator(".still-booking-list-card").filter({ hasText: "E2E guest booking journey" });
      await expect(bookingCard).toBeVisible();
      await expect.poll(() => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth))).toBeLessThanOrEqual(width);
      await page.screenshot({
        path: testInfo.outputPath("guest-bookings-" + theme + "-" + width + ".png"),
        fullPage: true,
        animations: "disabled",
        caret: "hide",
      });
      await bookingCard.getByRole("link", { name: "Booking details" }).click();
      await expect(page.locator('[data-sola-route="guest-booking-detail"]')).toBeVisible();
      await expect(page.getByText("E2E guest booking journey")).toBeVisible();
      await expect(page.getByText("E2E unread message status verification")).toBeVisible();
      const receipt = page.locator(".still-booking-message-read");
      await expect(receipt).toContainText("Read");
      await page.getByRole("button", { name: "Refresh messages" }).click();
      await expect(receipt).toContainText("Read");
      await expect.poll(() => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth))).toBeLessThanOrEqual(width);
      await page.screenshot({
        path: testInfo.outputPath("guest-booking-detail-" + theme + "-" + width + ".png"),
        fullPage: true,
        animations: "disabled",
        caret: "hide",
      });

      await page.goto(bookingPath + "/voucher");
      await expect(page.locator('[data-sola-route="voucher"]')).toBeVisible();
      await expect(page.locator(".still-voucher-field-label:visible").filter({ hasText: "Booking reference" }).first()).toBeVisible();
      await expect.poll(() => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth))).toBeLessThanOrEqual(width);
      await page.screenshot({
        path: testInfo.outputPath("guest-voucher-" + theme + "-" + width + ".png"),
        fullPage: true,
        animations: "disabled",
        caret: "hide",
      });
    }
  }
});


test("mobile navigation icons and brand marks stay legible in both themes", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 850 });
  await page.goto("/rooms");
  const lightMark = page.locator(".brand-mark-light").first();
  const darkMark = page.locator(".brand-mark-dark").first();
  await expect(lightMark).toBeVisible();
  await expect(darkMark).toBeHidden();
  await page.locator("[data-theme-toggle]").first().click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(lightMark).toBeHidden();
  await expect(darkMark).toBeVisible();

  await page.getByRole("button", { name: "Open menu" }).click();
  const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(mobileNav).toBeVisible();
  await expect(mobileNav.locator(".mobile-nav-link")).toHaveCount(6);
  await expect(mobileNav.locator(".mobile-nav-link svg")).toHaveCount(6);
  await expect(mobileNav.getByRole("link", { name: /find a room/i })).toBeVisible();
});


test("unknown public paths show the branded not-found recovery", async ({ page }) => {
  await page.goto("/asd");
  await expect(page.getByRole("heading", { name: "This page took a different turn." })).toBeVisible();
  await expect(page.getByRole("link", { name: /return home/i })).toBeVisible();
});


test("room concept viewer shows an accessible fallback when the original model request fails", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/models/bedroom.glb", (route) => route.abort("failed"));
  await page.goto("/rooms/650000000000000000000005");
  const viewerSection = page.locator(".still-room-detail-viewer").first();
  await expect(viewerSection).toBeVisible();
  await viewerSection.scrollIntoViewIfNeeded();
  const viewer = viewerSection.locator(".still-room-3d-viewer");
  await expect(viewer).toBeVisible();
  await expect(viewer).toHaveAttribute("data-preview-state", "error", { timeout: 15_000 });
  await expect(viewer.locator(".still-room-3d-fallback")).toBeVisible();
  await expect(viewer.locator(".still-room-3d-fallback")).toContainText("Interactive preview unavailable");
});


test("active desktop navigation remains legible against both header surfaces", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const theme of ["light", "dark"]) {
    await page.addInitScript((appearance) => window.localStorage.setItem("still-theme", appearance), theme);
    await page.goto("/rooms");
    const activeLink = page.locator('.site-nav a[aria-current="page"]');
    await expect(activeLink).toBeVisible();
    const color = await activeLink.evaluate((node) => getComputedStyle(node).color);
    expect(color).toBe(theme === "dark" ? "rgb(217, 251, 98)" : "rgb(23, 33, 27)");
  }
});


test("room detail photography stays fully framed and the mobile heading never overlaps it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: viewportHeights[width] ?? 900 });
    await page.goto("/rooms/650000000000000000000005");
    const heading = page.locator(".still-room-detail-heading:visible").first();
    const imageStage = page.locator(".still-room-detail-image-stage").first();
    const roomImage = imageStage.locator("img").first();
    await expect(heading).toBeVisible();
    await expect(imageStage).toBeVisible();
    await expect(roomImage).toBeVisible();
    await expect.poll(() => roomImage.evaluate((node) => getComputedStyle(node).objectFit)).toBe("contain");
    if (width <= 375) {
      const headingRect = await heading.boundingBox();
      const imageRect = await imageStage.boundingBox();
      expect(headingRect).not.toBeNull();
      expect(imageRect).not.toBeNull();
      expect(imageRect?.y || 0).toBeGreaterThanOrEqual((headingRect?.y || 0) + (headingRect?.height || 0) + 12);
    }
    await expect.poll(() => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth))).toBeLessThanOrEqual(width);
  }
});


test("room 3D viewer defers its WebGL canvas and model request until near the viewport", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const modelRequests = [];
  page.on("request", (request) => {
    if (request.url().includes("/models/bedroom.glb")) modelRequests.push(request.url());
  });

  await page.goto("/rooms/650000000000000000000005");
  const viewer = page.locator(".still-room-detail-viewer").first();
  await expect(viewer).toBeVisible();
  await expect(viewer.locator("canvas")).toHaveCount(0);
  expect(modelRequests).toHaveLength(0);

  await viewer.scrollIntoViewIfNeeded();
  await expect(viewer.locator("canvas")).toHaveCount(1, { timeout: 20_000 });
  await expect.poll(() => modelRequests.length).toBe(1);
});


test("the hero keeps scene navigation usable when its lazy film cannot load", async ({ page }) => {
  let mediaRequests = 0;
  await page.route("**/videos/hero-video.mp4", async (route) => {
    mediaRequests += 1;
    await route.abort();
  });

  await page.goto("/");
  const filmStatus = page.locator("main .hero .scene-topline:visible").last();
  await expect(filmStatus).toContainText("FILM UNAVAILABLE", { timeout: 15_000 });
  await expect(page.locator(".hero-media video").last()).toBeAttached();
  await expect.poll(() => mediaRequests).toBe(1);

  const secondScene = page.getByRole("button", { name: "Show scene 2: Find your room" }).last();
  await secondScene.click();
  await expect(secondScene).toHaveAttribute("aria-current", "step");
  await expect(page.locator("main .hero .hero-scene-name:visible").last()).toHaveText("Find your room");
  await expect(filmStatus).toContainText("FILM UNAVAILABLE");
  await expect(page.locator(".hero-play:visible")).toHaveCount(0);
});

test("mobile hero date range opens an in-viewport calendar sheet and searches the selected stay", async ({ browser }) => {
  const viewport = { width: 320, height: 844 };
  const context = await browser.newContext({
    baseURL: "http://localhost:3000",
    viewport,
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  try {
    await page.goto("/");
    const heroSearch = page.locator(".hero-search");
    const checkIn = heroSearch.getByRole("textbox", { name: "Check-in date" });
    const checkOut = heroSearch.getByRole("textbox", { name: "Check-out date" });
    await expect(checkIn).toBeVisible();
    await expect(checkOut).toBeVisible();

    async function chooseFirstAvailableDay() {
      const portal = page.locator(".react-datepicker__portal");
      await expect(portal).toBeVisible();
      const calendar = portal.locator(".still-datepicker");
      await expect(calendar).toBeVisible();
      const rect = await calendar.boundingBox();
      expect(rect).not.toBeNull();
      expect(rect?.x || 0).toBeGreaterThanOrEqual(0);
      expect((rect?.x || 0) + (rect?.width || 0)).toBeLessThanOrEqual(viewport.width);
      expect(rect?.y || 0).toBeGreaterThanOrEqual(0);
      expect((rect?.y || 0) + (rect?.height || 0)).toBeLessThanOrEqual(viewport.height);

      for (let attempt = 0; attempt < 2; attempt += 1) {
        const days = calendar.locator(
          '.react-datepicker__day:not(.react-datepicker__day--disabled):not(.react-datepicker__day--outside-month)'
        );
        if (await days.count()) {
          await days.first().tap();
          return;
        }
        await calendar.locator(".react-datepicker__navigation--next").tap();
      }
      throw new Error("No available date was rendered in the mobile date picker");
    }

    await checkIn.tap();
    await chooseFirstAvailableDay();
    await expect(checkIn).not.toHaveValue("");

    await checkOut.tap();
    await chooseFirstAvailableDay();
    await expect(checkOut).not.toHaveValue("");

    await heroSearch.getByRole("button", { name: /check availability/i }).tap();
    await expect.poll(() => new URL(page.url()).pathname).toBe("/rooms");
    const url = new URL(page.url());
    expect(url.searchParams.get("checkIn")).toBeTruthy();
    expect(url.searchParams.get("checkOut")).toBeTruthy();
    expect(url.searchParams.get("guests")).toBe("2");
    await expect.poll(() => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth))).toBeLessThanOrEqual(viewport.width);
  } finally {
    await context.close();
  }
});

test("public editorial content remains constrained and centered on 2K, 4K and 8K displays", async ({ page }) => {
  for (const width of [1920, 2560, 3840, 7680]) {
    await page.setViewportSize({ width, height: 1100 });
    await page.goto("/");
    // Next.js can retain a hidden route-transition copy beside the active page.
    const heroContent = page.locator(".sola-homepage .hero-content:visible");
    await expect(heroContent).toHaveCount(1);
    await expect(heroContent).toBeVisible();
    const heroCopy = await heroContent.boundingBox();
    expect(heroCopy).not.toBeNull();
    expect(heroCopy?.width || 0).toBeLessThanOrEqual(1440);
    expect(heroCopy?.x || 0).toBeGreaterThanOrEqual(0);
    await page.goto("/rooms");
    const roomsContentLocator = page.locator(".rooms-page-inner:visible");
    await expect(roomsContentLocator).toHaveCount(1);
    const roomsContent = await roomsContentLocator.boundingBox();
    expect(roomsContent).not.toBeNull();
    expect(roomsContent?.width || 0).toBeLessThanOrEqual(1560);
    await page.goto("/gallery");
    const galleryPage = page.locator(".still-gallery-page:visible");
    const galleryInner = page.locator(".still-gallery-page:visible > .still-gallery-inner:visible");
    await expect(galleryPage).toHaveCount(1);
    await expect(galleryInner).toHaveCount(1);
    await expect(galleryPage).toBeVisible();
    await expect(galleryInner).toBeVisible();
    const galleryContent = await galleryInner.boundingBox();
    expect(galleryContent).not.toBeNull();
    expect(galleryContent?.width || 0).toBeLessThanOrEqual(1440);
    expect((galleryContent?.x || 0) + (galleryContent?.width || 0)).toBeLessThanOrEqual(width);
    await expect.poll(() => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth))).toBeLessThanOrEqual(width);
  }
});


test("guest authentication submit actions keep a readable citron foreground in both themes", async ({ browser }) => {
  const routes = [
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password?token=visual-test-token&email=guest%40example.com",
  ];

  for (const theme of ["light", "dark"]) {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.addInitScript((value) => window.localStorage.setItem("still-theme", value), theme);

    for (const route of routes) {
      await page.goto(route);
      const submit = page.locator('.still-auth-page button[type="submit"]').first();
      await expect(submit).toBeVisible();
      const colors = await submit.evaluate((node) => ({
        background: getComputedStyle(node).backgroundColor,
        foreground: getComputedStyle(node).color,
      }));
      expect(colors, `${route} should keep dark label ink in ${theme} mode`).toEqual({
        background: "rgb(217, 251, 98)",
        foreground: "rgb(23, 33, 27)",
      });
    }
    await context.close();
  }
});

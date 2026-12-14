import { test, expect } from "@playwright/test";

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

test("public pages remain horizontally contained at mobile widths", async ({ page }) => {
  const routes = ["/", "/about", "/contact", "/gallery", "/booking", "/rooms", "/rooms/650000000000000000000005", "/login", "/register", "/forgot-password", "/my-bookings", "/privacy", "/terms", "/cookie-preferences"];
  for (const width of [320, 375, 768]) {
    await page.setViewportSize({ width, height: 820 });
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), route + " should load at " + width + "px").toBe(200);
      await expect.poll(
        () => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)),
        { message: route + " should not overflow horizontally at " + width + "px" }
      ).toBeLessThanOrEqual(width);
      if (route === "/" && width <= 360) {
        await expect(page.locator("[data-theme-toggle]").first()).toBeVisible();
        await expect(page.locator(".mobile-menu").first()).toBeVisible();
      }
    }
  }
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
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(14, 21, 16)");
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

  await expect(page).toHaveURL(/checkIn=2027-03-20/);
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

import { test, expect } from "@playwright/test";

test("home page renders the hospitality demo", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.locator("body")).toContainText(/Zain|Serenity|Rooms/i);
});

test("room catalogue renders its primary heading", async ({ page }) => {
  const response = await page.goto("/rooms");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: /our rooms/i })).toBeVisible();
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
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 820 });
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), route + " should load at " + width + "px").toBe(200);
      await expect.poll(
        () => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)),
        { message: route + " should not overflow horizontally at " + width + "px" }
      ).toBeLessThanOrEqual(width);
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

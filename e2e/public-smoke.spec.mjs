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

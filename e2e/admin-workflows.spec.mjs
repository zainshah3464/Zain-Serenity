import { test, expect } from "@playwright/test";

async function signInAsAdmin(page) {
  await page.goto("/admin/login");
  await page.locator('input[type="email"]').fill(process.env.E2E_ADMIN_EMAIL);
  await page.locator('input[type="password"]').fill(process.env.E2E_ADMIN_PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin(?:\?.*)?$/);
}

test("admin can edit homepage hero content and save property settings", async ({ page }) => {
  await signInAsAdmin(page);
  await page.goto("/admin/settings");
  await expect(page.getByRole("heading", { name: /property settings/i })).toBeVisible();
  const heroHeadline = page.getByLabel("Hero headline");
  await expect(heroHeadline).toHaveValue("Aerial Awakening");
  await heroHeadline.fill("A Place to Exhale");
  await page.getByRole("button", { name: /save property settings/i }).click();
  await expect(page.getByRole("status")).toContainText("Property settings saved.");
  const response = await page.request.get("/api/property-settings");
  expect((await response.json()).heroTitle).toBe("A Place to Exhale");
});

test("housekeeping assignment can put a room into maintenance and release it after inspection", async ({ page }) => {
  await signInAsAdmin(page);
  await page.goto("/admin/housekeeping");
  await expect(page.getByRole("heading", { name: /^housekeeping$/i })).toBeVisible();
  await page.getByLabel("Room").selectOption({ label: "E2E Test Room" });
  await page.getByLabel("Task notes").fill("E2E turnover clean");
  await page.getByLabel("Assigned to").fill("E2E Staff Member");
  await page.getByLabel("Staff email").fill("staff@example.test");
  await page.getByRole("button", { name: /add task/i }).click();
  await expect(page.getByRole("status")).toContainText("Task created.");
  const taskCard = page.locator("article").filter({ hasText: "E2E turnover clean" }).last();
  const statusSelect = taskCard.getByLabel("Update status for E2E Test Room");
  const maintenanceUpdate = page.waitForResponse((response) => response.url().includes("/api/admin/housekeeping") && response.request().method() === "PATCH");
  await statusSelect.selectOption("maintenance");
  expect((await maintenanceUpdate).ok()).toBeTruthy();
  let roomsResponse = await page.request.get("/api/admin/rooms?limit=50");
  let rooms = await roomsResponse.json();
  expect(rooms.find((room) => room.name === "E2E Test Room")?.status).toBe("maintenance");
  const inspectionUpdate = page.waitForResponse((response) => response.url().includes("/api/admin/housekeeping") && response.request().method() === "PATCH");
  await statusSelect.selectOption("inspected");
  expect((await inspectionUpdate).ok()).toBeTruthy();
  await expect(statusSelect).toHaveValue("inspected");
  roomsResponse = await page.request.get("/api/admin/rooms?limit=50");
  rooms = await roomsResponse.json();
  expect(rooms.find((room) => room.name === "E2E Test Room")?.status).toBe("active");
});

test("admin can approve a guest cancellation request and close it from the queue", async ({ page }) => {
  await signInAsAdmin(page);
  await page.goto("/admin/cancellations");
  await expect(page.getByText("E2E cancellation workflow verification")).toBeVisible();
  await page.getByRole("button", { name: /approve cancellation/i }).click();
  await expect(page.getByRole("status")).toContainText("Cancellation approved");
  const response = await page.request.get("/api/admin/cancellations");
  expect(await response.json()).toEqual([]);
});

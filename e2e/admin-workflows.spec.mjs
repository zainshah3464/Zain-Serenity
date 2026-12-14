import { test, expect } from "@playwright/test";

async function signInAsAdmin(page, email = process.env.E2E_ADMIN_EMAIL, password = process.env.E2E_ADMIN_PASSWORD) {
  await page.goto("/admin/login");
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin(?:\?.*)?$/);
}

test("admin can edit homepage hero content and save property settings", async ({ page }) => {
  await signInAsAdmin(page);
  await page.goto("/admin/settings");
  await expect(page.getByRole("heading", { name: /property settings/i })).toBeVisible();
  const heroHeadline = page.getByLabel("Opening scene title");
  await expect(heroHeadline).toHaveValue("A place to pause");
  await heroHeadline.fill("A Place to Exhale");
  await page.getByLabel("Instagram profile URL").fill("https://instagram.com/zainsserenity-demo");
  await page.getByRole("button", { name: /save property settings/i }).click();
  await expect(page.getByRole("status")).toContainText("Property settings saved.");
  const response = await page.request.get("/api/property-settings");
  const settings = await response.json();
  expect(settings.heroTitle).toBe("A Place to Exhale");
  expect(settings.instagramUrl).toBe("https://instagram.com/zainsserenity-demo");
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Instagram" })).toHaveAttribute("href", "https://instagram.com/zainsserenity-demo");
});

test("housekeeping assignment can put a room into maintenance and release it after inspection", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_2, process.env.E2E_ADMIN_PASSWORD_2);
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
  const auditResponse = await page.request.get("/api/admin/audit-logs?q=housekeeping.task_updated");
  expect(auditResponse.ok()).toBeTruthy();
  const auditData = await auditResponse.json();
  expect(auditData.logs.some((entry) => entry.action === "housekeeping.task_updated")).toBeTruthy();
  roomsResponse = await page.request.get("/api/admin/rooms?limit=50");
  rooms = await roomsResponse.json();
  expect(rooms.find((room) => room.name === "E2E Test Room")?.status).toBe("active");
});

test("admin can approve and reject guest reviews before public display", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_3, process.env.E2E_ADMIN_PASSWORD_3);
  await page.goto("/admin/reviews");
  const review = page.locator("article").filter({ hasText: "E2E moderation verification" });
  await expect(review).toBeVisible();
  await review.getByRole("button", { name: /approve & publish/i }).click();
  await expect(page.getByRole("status")).toContainText("Review approved and published.");
  await page.getByLabel("Review status").selectOption("approved");
  const publishedReview = page.locator("article").filter({ hasText: "E2E moderation verification" });
  await expect(publishedReview).toBeVisible();
  await publishedReview.getByRole("button", { name: /^reject$/i }).click();
  await expect(page.getByRole("status")).toContainText("Review rejected and hidden.");
  await page.goto("/rooms/650000000000000000000005");
  await expect(page.getByText("E2E moderation verification")).toHaveCount(0);
});

test("admin can approve a guest cancellation request and close it from the queue", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_4, process.env.E2E_ADMIN_PASSWORD_4);
  await page.goto("/admin/cancellations");
  await expect(page.getByText("E2E cancellation workflow verification")).toBeVisible();
  await page.getByRole("button", { name: /approve cancellation/i }).click();
  await expect(page.getByRole("status")).toContainText("Cancellation approved");
  const response = await page.request.get("/api/admin/cancellations");
  expect(await response.json()).toEqual([]);
});

test("check-in requires a ready room and checkout automatically creates a turnover task", async ({ page }) => {
  await signInAsAdmin(page);
  const roomId = "650000000000000000000005";
  const bookingId = "650000000000000000000006";
  const futureBookingId = "650000000000000000000008";
  const earlyNoShow = await page.request.patch(`/api/admin/bookings/${futureBookingId}`, { data: { status: "no_show" } });
  expect(earlyNoShow.status()).toBe(409);
  const earlyCheckout = await page.request.patch(`/api/admin/bookings/${futureBookingId}`, { data: { status: "checked_out" } });
  expect(earlyCheckout.status()).toBe(409);
  const taskResponse = await page.request.post("/api/admin/housekeeping", {
    data: { roomId, notes: "Readiness gate E2E cleaning", dueAt: new Date(Date.now() + 60 * 60 * 1000).toISOString() },
  });
  expect(taskResponse.status()).toBe(201);
  const task = await taskResponse.json();

  const blockedCheckIn = await page.request.patch(`/api/admin/bookings/${bookingId}`, { data: { status: "checked_in" } });
  expect(blockedCheckIn.status()).toBe(409);

  const inspection = await page.request.patch("/api/admin/housekeeping", { data: { id: task._id, status: "inspected" } });
  expect(inspection.ok()).toBeTruthy();
  const checkIn = await page.request.patch(`/api/admin/bookings/${bookingId}`, { data: { status: "checked_in" } });
  expect(checkIn.ok()).toBeTruthy();

  const checkOut = await page.request.patch(`/api/admin/bookings/${bookingId}`, { data: { status: "checked_out" } });
  expect(checkOut.ok()).toBeTruthy();
  const tasksResponse = await page.request.get("/api/admin/housekeeping");
  const tasks = await tasksResponse.json();
  const turnoverTask = tasks.find((item) => item.roomId === roomId && item.notes.includes("Post-checkout room turnover"));
  expect(turnoverTask).toBeTruthy();
  expect(turnoverTask.status).toBe("needs_cleaning");
  const turnoverInspection = await page.request.patch("/api/admin/housekeeping", { data: { id: turnoverTask._id, status: "inspected" } });
  expect(turnoverInspection.ok()).toBeTruthy();

  const roomsResponse = await page.request.get("/api/admin/rooms?limit=50");
  const rooms = await roomsResponse.json();
  expect(rooms.find((room) => room._id === roomId)?.status).toBe("active");
});


test("guest can save and revoke optional analytics consent without a reload", async ({ page }) => {
  await page.goto("/cookie-preferences");
  const analytics = page.getByRole("checkbox", { name: /optional analytics/i });
  await analytics.check();
  await page.getByRole("button", { name: /save preferences/i }).click();
  await expect(page.getByRole("status")).toContainText("Your preference has been saved");
  await expect.poll(() => page.evaluate(() => document.cookie)).toContain("analytics_consent=accepted");
  await analytics.uncheck();
  await page.getByRole("button", { name: /save preferences/i }).click();
  await expect(page.getByRole("status")).toContainText("Your preference has been saved");
  await expect.poll(() => page.evaluate(() => document.cookie)).toContain("analytics_consent=rejected");
});


test("newsletter signup requires and records explicit guest consent", async ({ page }) => {
  const email = `newsletter-${Date.now()}@example.test`;
  const rejected = await page.request.post("/api/newsletter", { data: { email, consent: false } });
  expect(rejected.status()).toBe(400);

  await page.goto("/");
  const form = page.locator("footer form").filter({ has: page.locator('input[type="email"]') });
  await form.locator('input[type="email"]').fill(email);
  await form.locator('input[type="checkbox"]').check();
  await form.locator('button[type="submit"]').click();
  await expect(page.locator("footer [role=status]")).toContainText("subscribed");
  await expect(form.locator('input[type="checkbox"]')).not.toBeChecked();
});


test("admin cannot delete a guest account that owns reservation history", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_2, process.env.E2E_ADMIN_PASSWORD_2);
  const response = await page.request.delete("/api/admin/users/650000000000000000000009");
  expect(response.status()).toBe(409);
  expect((await response.json()).error).toContain("reservation or review history");
});


test("admin room edits reject invalid pricing and capacity without mutating inventory", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_3, process.env.E2E_ADMIN_PASSWORD_3);
  const roomId = "650000000000000000000002";
  const invalidPrice = await page.request.put(`/api/admin/rooms/${roomId}`, { data: { price: -1 } });
  expect(invalidPrice.status()).toBe(400);
  const invalidCapacity = await page.request.put(`/api/admin/rooms/${roomId}`, { data: { capacity: 0 } });
  expect(invalidCapacity.status()).toBe(400);
  const room = await page.request.get(`/api/admin/rooms/${roomId}`);
  expect(room.ok()).toBeTruthy();
  expect((await room.json()).price).toBe(120);
});


test("admin archives rooms with reservation history instead of deleting linked records", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_4, process.env.E2E_ADMIN_PASSWORD_4);
  const roomId = "650000000000000000000015";
  const response = await page.request.delete(`/api/admin/rooms/${roomId}`);
  expect(response.ok()).toBeTruthy();
  expect((await response.json()).archived).toBe(true);
  const room = await page.request.get(`/api/admin/rooms/${roomId}`);
  expect(room.ok()).toBeTruthy();
  expect((await room.json()).status).toBe("inactive");
});


test("admin room and housekeeping changes respect an active booking lock", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_4, process.env.E2E_ADMIN_PASSWORD_4);
  const roomId = "650000000000000000000017";
  const deletion = await page.request.delete(`/api/admin/rooms/${roomId}`);
  expect(deletion.status()).toBe(409);
  const edit = await page.request.put(`/api/admin/rooms/${roomId}`, { data: { status: "inactive" } });
  expect(edit.status()).toBe(409);
  const task = await page.request.post("/api/admin/housekeeping", { data: { roomId, notes: "E2E lock guard verification" } });
  expect(task.status()).toBe(409);
});

test("admin pages remain horizontally contained on a narrow mobile viewport", async ({ page }) => {
  await signInAsAdmin(page);
  await page.goto("/admin/bookings");
  const exportLink = page.getByRole("link", { name: "Export CSV" });
  await expect(exportLink).toBeVisible();
  await expect(exportLink).toHaveAttribute("href", "/api/admin/bookings/export");
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/admin/login");
  await expect.poll(
    () => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth))
  ).toBeLessThanOrEqual(320);
  const routes = [
    "/admin",
    "/admin/bookings",
    "/admin/bookings/650000000000000000000006",
    "/admin/rooms",
    "/admin/rooms/650000000000000000000002/edit",
    "/admin/gallery",
    "/admin/settings",
    "/admin/housekeeping",
    "/admin/messages",
    "/admin/payments",
    "/admin/users",
    "/admin/cancellations",
    "/admin/reviews",
    "/admin/enquiries",
    "/admin/audit-logs",
    "/admin/analytics",
    "/admin/reports",
    "/admin/visitors",
    "/admin/emails",
    "/admin/rooms/new",
    "/admin/demo",
  ];
  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator(".still-admin-main")).toBeVisible();
    await expect.poll(
      () => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)),
      { message: route + " should not overflow horizontally at 320px" }
    ).toBeLessThanOrEqual(320);
  }
});


test("admin workspace exposes and persists the shared appearance control", async ({ page }) => {
  await page.goto("/admin/login");
  await page.evaluate(() => window.localStorage.removeItem("still-theme"));
  await page.reload();
  await signInAsAdmin(page);
  const themeToggle = page.locator(".still-topbar [data-theme-toggle]");
  await expect(themeToggle).toBeVisible();
  const current = await page.locator("html").getAttribute("data-theme");
  await themeToggle.click();
  const expected = current === "dark" ? "light" : "dark";
  await expect(page.locator("html")).toHaveAttribute("data-theme", expected);
  await expect.poll(() => page.evaluate(() => window.localStorage.getItem("still-theme"))).toBe(expected);
  await page.goto("/admin/settings");
  await expect(page.locator("html")).toHaveAttribute("data-theme", expected);
  await expect(page.locator(".still-topbar [data-theme-toggle]")).toBeVisible();
});


test("admin primary lists show retry states instead of false empty results on API failure", async ({ page }) => {
  await signInAsAdmin(page);
  const routes = [
    { path: "**/api/bookings", page: "/admin/bookings", title: /reservations unavailable/i },
    { path: "**/api/admin/users*", page: "/admin/users", title: /guest accounts unavailable/i },
    { path: "**/api/admin/rooms**", page: "/admin/rooms", title: /room inventory unavailable/i },
    { path: "**/api/admin/gallery", page: "/admin/gallery", title: /gallery unavailable/i },
    { path: "**/api/admin/dashboard*", page: "/admin", title: /dashboard unavailable/i },
    { path: "**/api/admin/reports", page: "/admin/reports", title: /reports unavailable/i },
    { path: "**/api/admin/visitors", page: "/admin/visitors", title: /visitor sessions unavailable/i },
    { path: "**/api/admin/emails?*", page: "/admin/emails", title: /email activity unavailable/i },
    { path: "**/api/admin/payments", page: "/admin/payments", title: /payment ledger unavailable/i },
    { path: "**/api/admin/analytics?*", page: "/admin/analytics", title: /analytics unavailable/i },
    { path: "**/api/bookings", page: "/admin/messages", title: /booking inbox unavailable/i },
  ];

  for (const item of routes) {
    await page.route(item.path, (route) => route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: "E2E simulated service outage" }),
    }));
    await page.goto(item.page);
    await expect(page.getByRole("heading", { name: item.title })).toBeVisible();
    const retry = page.getByRole("button", { name: /try again|retry/i });
    await expect(retry).toBeVisible();
    await page.unroute(item.path);
    await retry.click();
    await expect(page.locator(".admin-page-skeleton")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: item.title })).toHaveCount(0);
  }
});


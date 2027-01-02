import { test, expect } from "@playwright/test";

const adminViewportHeights = { 375: 812, 390: 844, 768: 1024, 1366: 768, 1920: 1080 };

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
  await page.getByLabel("Room", { exact: true }).selectOption({ label: "E2E Test Room" });
  await page.getByLabel("Task notes").fill("E2E turnover clean");
  await page.getByLabel("Assigned to").fill("E2E Staff Member");
  await page.getByLabel("Staff email").fill("staff@example.test");
  await page.getByRole("button", { name: /add task/i }).click();
  await expect(page.locator('[role="status"]').filter({ hasText: /^Task created\./ })).toBeVisible();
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
  await expect(page.locator('[role="status"]').filter({ hasText: "Review approved and published." })).toBeVisible();
  await page.getByLabel("Review status").selectOption("approved");
  const publishedReview = page.locator("article").filter({ hasText: "E2E moderation verification" });
  await expect(publishedReview).toBeVisible();
  await publishedReview.getByRole("button", { name: /^reject$/i }).click();
  await expect(page.locator('[role="status"]').filter({ hasText: "Review rejected and hidden." })).toBeVisible();
  await page.goto("/rooms/650000000000000000000005");
  await expect(page.getByText("E2E moderation verification")).toHaveCount(0);
});

test("admin can approve a guest cancellation request and close it from the queue", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_4, process.env.E2E_ADMIN_PASSWORD_4);
  await page.goto("/admin/cancellations");
  await expect(page.getByText("E2E cancellation workflow verification")).toBeVisible();
  // The UI deliberately confirms a destructive reservation change. Accept the
  // confirmation in this workflow test so it exercises the real approval path.
  page.once("dialog", async (dialog) => {
    expect(dialog.type()).toBe("confirm");
    await dialog.accept();
  });
  await page.getByRole("button", { name: /approve cancellation/i }).click();
  await expect(page.locator('[role="status"]').filter({ hasText: "Cancellation approved; reservation is now cancelled." })).toBeVisible();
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

  // Retrying checkout after a completed response must reconcile the original
  // operation and must not add a second turnover task.
  const repeatedCheckOut = await page.request.patch(`/api/admin/bookings/${bookingId}`, { data: { status: "checked_out" } });
  expect(repeatedCheckOut.ok()).toBeTruthy();
  const concurrentRetries = await Promise.all([
    page.request.patch(`/api/admin/bookings/${bookingId}`, { data: { status: "checked_out" } }),
    page.request.patch(`/api/admin/bookings/${bookingId}`, { data: { status: "checked_out" } }),
  ]);
  expect(concurrentRetries.every((response) => response.ok())).toBeTruthy();

  const tasksResponse = await page.request.get("/api/admin/housekeeping");
  const tasks = await tasksResponse.json();
  const turnoverTasks = tasks.filter((item) => item.bookingCheckoutId === bookingId);
  expect(turnoverTasks).toHaveLength(1);
  const turnoverTask = turnoverTasks[0];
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
  await expect(page.locator('[data-consent-ready="true"]')).toBeVisible();
  const analytics = page.getByRole("checkbox", { name: /optional analytics/i });
  await analytics.check();
  await expect(analytics).toBeChecked();
  await page.getByRole("button", { name: /save preferences/i }).click();
  await expect(page.getByRole("status")).toContainText("Your preference has been saved");
  await expect.poll(() => page.evaluate(() => document.cookie)).toContain("analytics_consent=accepted");
  await analytics.uncheck();
  await expect(analytics).not.toBeChecked();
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

test("admin login and all private admin routes remain contained on mobile", async ({ page }, testInfo) => {
  test.setTimeout(600_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const theme of ["light", "dark"]) {
    await page.addInitScript((appearance) => window.localStorage.setItem("still-theme", appearance), theme);
    for (const width of [375, 768, 1366]) {
      await page.setViewportSize({ width, height: adminViewportHeights[width] ?? 900 });
      await page.goto("/admin/login");
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.locator('[data-sola-route="admin-login"]')).toBeVisible();
      await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 15000 });
      await expect.poll(
        () => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)),
        { message: "admin login should not overflow at " + width + "px in " + theme + " mode" }
      ).toBeLessThanOrEqual(width);
      await revealPageForScreenshot(page);
      await page.screenshot({
        path: testInfo.outputPath("admin-login-" + theme + "-" + width + ".png"),
        fullPage: true,
        animations: "disabled",
        caret: "hide",
      });
    }
  }

  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_2, process.env.E2E_ADMIN_PASSWORD_2);
  await page.goto("/admin/bookings");
  const exportLink = page.getByRole("link", { name: "Export CSV" });
  await expect(exportLink).toBeVisible();
  await expect(exportLink).toHaveAttribute("href", "/api/admin/bookings/export");

  const routes = [
    { path: "/admin", screen: "admin-dashboard" },
    { path: "/admin/overview", screen: "admin-overview" },
    { path: "/admin/bookings", screen: "admin-bookings" },
    { path: "/admin/bookings/650000000000000000000006", screen: "admin-booking-detail" },
    { path: "/admin/rooms", screen: "admin-rooms" },
    { path: "/admin/rooms/650000000000000000000002/edit", screen: "admin-room-edit" },
    { path: "/admin/gallery", screen: "admin-gallery" },
    { path: "/admin/settings", screen: "admin-settings" },
    { path: "/admin/housekeeping", screen: "admin-housekeeping" },
    { path: "/admin/messages", screen: "admin-messages" },
    { path: "/admin/payments", screen: "admin-payments" },
    { path: "/admin/users", screen: "admin-users" },
    { path: "/admin/cancellations", screen: "admin-cancellations" },
    { path: "/admin/reviews", screen: "admin-reviews" },
    { path: "/admin/enquiries", screen: "admin-enquiries" },
    { path: "/admin/audit-logs", screen: "admin-audit-logs" },
    { path: "/admin/analytics", screen: "admin-analytics" },
    { path: "/admin/reports", screen: "admin-reports" },
    { path: "/admin/visitors", screen: "admin-visitors" },
    { path: "/admin/emails", screen: "admin-emails" },
    { path: "/admin/rooms/new", screen: "admin-room-new" },
    { path: "/admin/demo", screen: "admin-demo" },
  ];
  const routePageErrors = [];
  page.on("pageerror", (error) => routePageErrors.push(error.message));
  for (const theme of ["light", "dark"]) {
    await page.addInitScript((appearance) => window.localStorage.setItem("still-theme", appearance), theme);
    for (const width of [375, 768, 1366]) {
      await page.setViewportSize({ width, height: adminViewportHeights[width] ?? 900 });
      for (const route of routes) {
        routePageErrors.length = 0;
        const routeResponse = await page.goto(route.path);
        expect(routeResponse?.status(), route.path + " should respond successfully at " + width + "px in " + theme + " mode").toBe(200);
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        await expect(page.locator(".still-admin-main")).toBeVisible();
        await expect(page.locator('[data-sola-route="' + route.screen + '"]')).toBeVisible();
        await expect(page.locator(".admin-page-skeleton")).toHaveCount(0, { timeout: 15000 });
        if (route.screen === "admin-overview") {
          await expect(page.getByRole("heading", { name: /the property,/i })).toBeVisible();
          await expect(page.locator(".still-admin-main").getByRole("heading", { name: "Recorded financial activity" })).toBeVisible({ timeout: 15000 });
          await expect(page.locator(".still-admin-main").getByText(/not gateway settlement|not processor settlement/i)).toBeVisible({ timeout: 15000 });
        }
        if (route.screen === "admin-room-edit") {
          const save = page.locator('[data-sola-screen="admin-room-edit"] button[type="submit"]');
          await expect(save).toBeAttached();
          const actionColors = await save.evaluate((node) => ({
            background: getComputedStyle(node).backgroundColor,
            foreground: getComputedStyle(node).color,
          }));
          expect(actionColors).toEqual(theme === "dark"
            ? { background: "rgb(217, 251, 98)", foreground: "rgb(14, 21, 16)" }
            : { background: "rgb(23, 33, 27)", foreground: "rgb(217, 251, 98)" });
        }
        if (route.screen === "admin-dashboard" && width === 375) {
          const notificationButton = page.locator('[aria-controls="admin-notifications-menu"]');
          await expect(notificationButton).toBeVisible();
          await notificationButton.click();
          const notificationPanel = page.locator("#admin-notifications-menu");
          await expect(notificationPanel).toBeVisible();
          const panelRect = await notificationPanel.boundingBox();
          expect(panelRect).not.toBeNull();
          expect(panelRect?.x || 0).toBeGreaterThanOrEqual(0);
          expect((panelRect?.x || 0) + (panelRect?.width || 0)).toBeLessThanOrEqual(width);
          expect(panelRect?.height || 0).toBeLessThanOrEqual(adminViewportHeights[width] ?? 900);
        }
        if (route.screen === "admin-dashboard" && width <= 768) {
          const mobileSidebar = page.locator('aside[aria-label="Mobile property navigation"]');
          await expect(mobileSidebar).toHaveAttribute("aria-hidden", "true");
          await expect(mobileSidebar).toHaveCSS("visibility", "hidden");
          await page.getByRole("button", { name: "Open navigation menu" }).click();
          await expect(mobileSidebar).toHaveAttribute("aria-hidden", "false");
          await expect(mobileSidebar).toHaveCSS("visibility", "visible");
          await page.getByRole("button", { name: "Close navigation menu" }).click();
          await expect(mobileSidebar).toHaveAttribute("aria-hidden", "true");
          await expect(mobileSidebar).toHaveCSS("visibility", "hidden");
        }
        if (route.screen === "admin-dashboard") {
          const heading = page.getByRole("heading", { name: /Good morning\./i });
          await expect(heading).toBeVisible();
          await expect(heading).toContainText("Here's the picture.");
          const values = page.locator(".still-dashboard-metric-value");
          await expect(values.first()).toBeVisible();
          if (width === 375) {
            await expect.poll(async () => page.locator(".still-dashboard-metric-label").evaluateAll((nodes) => nodes.every((node) => {
            const style = getComputedStyle(node);
            return style.wordBreak === "normal" && style.overflowWrap === "normal" && style.hyphens === "none";
          }))).toBeTruthy();
          const metricLabels = await page.locator(".still-dashboard-metric-label").allTextContents();
          expect(metricLabels.some((label) => /check[\s\u2011-]ins|check[\s\u2011-]outs/i.test(label))).toBeTruthy();
          }
          await expect.poll(async () => values.evaluateAll((nodes) => nodes.every((node) => {
            const style = getComputedStyle(node);
            return style.whiteSpace === "nowrap" && node.getBoundingClientRect().height <= 30 && node.scrollHeight <= node.clientHeight + 1;
          }))).toBeTruthy();
        }
        const routeContent = page.locator(".still-admin-main > .admin-reference-page");
        await expect(routeContent).toBeVisible();
        await expect(routeContent).toHaveCSS("opacity", "1");
        await expect.poll(
          () => page.locator(".still-admin-main").evaluate((main) => main.scrollWidth - main.clientWidth),
          { message: route.path + " main content must not overflow at " + width + "px in " + theme + " mode" }
        ).toBeLessThanOrEqual(1);
        const verticalScrollOwners = await page.evaluate(() => {
          const main = document.querySelector(".still-admin-main");
          return {
            documentHeight: document.documentElement.scrollHeight,
            viewportHeight: document.documentElement.clientHeight,
            pageScrollY: window.scrollY,
            mainOverflowY: main ? getComputedStyle(main).overflowY : "",
            mainScrollHeight: main?.scrollHeight ?? 0,
            mainClientHeight: main?.clientHeight ?? 0,
          };
        });
        expect(verticalScrollOwners.pageScrollY, route.path + " must not create a second document scroller").toBe(0);
        expect(
          verticalScrollOwners.documentHeight,
          route.path + " document root must stay viewport-height: " + JSON.stringify(verticalScrollOwners)
        ).toBeLessThanOrEqual(verticalScrollOwners.viewportHeight + 2);
        expect(["auto", "scroll"]).toContain(verticalScrollOwners.mainOverflowY);
        const documentWidth = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth));
        if (documentWidth > width) {
          const overflowNodes = await page.evaluate(() => {
            const viewportWidth = document.documentElement.clientWidth;
            return Array.from(document.querySelectorAll("body *"))
              .map((element) => {
                const rect = element.getBoundingClientRect();
                const style = getComputedStyle(element);
                return {
                  tag: element.tagName.toLowerCase(),
                  className: String(element.className || "").slice(0, 180),
                  left: Math.round(rect.left),
                  right: Math.round(rect.right),
                  width: Math.round(rect.width),
                  scrollWidth: element.scrollWidth,
                  clientWidth: element.clientWidth,
                  overflowX: style.overflowX,
                  position: style.position,
                };
              })
              .filter((item) => item.width > 0 && (item.right > viewportWidth + 1 || item.left < -1))
              .sort((a, b) => b.right - a.right)
              .slice(0, 16);
          });
          console.log("[admin-mobile-overflow]", route.path, theme, width, JSON.stringify({ documentWidth, overflowNodes }));
          await page.screenshot({ path: testInfo.outputPath("overflow-" + route.screen + "-" + theme + "-" + width + ".png"), fullPage: true });
        }
        expect(documentWidth, route.path + " should not overflow horizontally at " + width + "px in " + theme + " mode").toBeLessThanOrEqual(width);
        if ([375, 1366].includes(width)) await revealPageForScreenshot(page);
        if (route.screen === "admin-gallery") {
          const thumbnails = page.locator(".admin-card-grid img[alt*='E2E visual fixture']");
          await expect(thumbnails).toHaveCount(9);
          await expect.poll(async () => thumbnails.evaluateAll((images) =>
            images.every((img) => img.complete && img.naturalWidth > 0)
          )).toBeTruthy();
        }
        if ([375, 1366].includes(width)) {
          await page.screenshot({
            path: testInfo.outputPath("admin-" + route.screen + "-" + theme + "-" + width + ".png"),
            fullPage: true,
            animations: "disabled",
            caret: "hide",
          });
        }
        expect(routePageErrors, route.path + " should not throw browser runtime errors").toEqual([]);
      }
    }
  }
});

test("guest booking history, reservation detail and printable voucher are responsive for the authenticated booking owner", async ({ page }, testInfo) => {
  test.setTimeout(360_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_5, process.env.E2E_ADMIN_PASSWORD_5);
  const bookingId = "650000000000000000000018";
  const reservationResponse = await page.request.get("/api/bookings");
  expect(reservationResponse.ok()).toBeTruthy();
  const reservations = await reservationResponse.json();
  const printableBooking = reservations.find((booking) => booking._id === bookingId);
  expect(printableBooking).toBeTruthy();
  const bookingDay = new Date(printableBooking.checkIn).toISOString().slice(0, 10);
  await page.goto("/my-bookings");
  await page.getByLabel("CHECK-IN FROM").fill(bookingDay);
  await page.getByLabel("CHECK-IN TO").fill(bookingDay);
  const printableCard = page.locator(".still-booking-list-card").filter({ hasText: "Dedicated printable voucher E2E fixture" });
  await expect(printableCard).toBeVisible();
  await page.getByLabel("Filter reservations by status").selectOption("expired");
  await expect(page.locator(".still-bookings-empty-copy")).toContainText("No reservations match");
  await page.locator(".still-bookings-toolbar .still-bookings-clear-all").click();
  await expect(printableCard).toBeVisible();

  const routes = [
    { path: "/my-bookings", screen: "my-bookings", selector: ".still-my-bookings-page" },
    { path: "/my-bookings/" + bookingId, screen: "guest-booking-detail", selector: ".still-guest-booking-detail" },
    { path: "/my-bookings/" + bookingId + "/voucher", screen: "voucher", selector: ".booking-voucher article.still-voucher" },
  ];

  for (const theme of ["light", "dark"]) {
    await page.addInitScript((appearance) => window.localStorage.setItem("still-theme", appearance), theme);
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: adminViewportHeights[width] ?? 900 });
      for (const route of routes) {
        const routeResponse = await page.goto(route.path);
        expect(routeResponse?.status(), route.path + " should respond successfully at " + width + "px in " + theme + " mode").toBe(200);
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        await expect(page.locator('[data-sola-route="' + route.screen + '"]')).toBeVisible();
        await expect(page.locator(route.selector).last()).toBeVisible();
        await expect(page.locator('[aria-busy="true"], .still-my-bookings-loading')).toHaveCount(0, { timeout: 15000 });
        await expect.poll(
          () => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)),
          { message: route.path + " should not overflow horizontally at " + width + "px in " + theme + " mode" }
        ).toBeLessThanOrEqual(width);
        await revealPageForScreenshot(page);
        await page.screenshot({
          path: testInfo.outputPath("guest-" + route.screen + "-" + theme + "-" + width + ".png"),
          fullPage: true,
          animations: "disabled",
          caret: "hide",
        });
      }
    }
  }
});

test("admin workspace exposes and persists the shared appearance control", async ({ page }) => {
  await page.goto("/admin/login");
  await page.evaluate(() => window.localStorage.removeItem("still-theme"));
  await page.reload();
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_4, process.env.E2E_ADMIN_PASSWORD_4);
  const themeToggle = page.locator(".still-theme-toggle");
  await expect(themeToggle).toBeVisible();
  const current = await page.locator("html").getAttribute("data-theme");
  await themeToggle.click();
  const expected = current === "dark" ? "light" : "dark";
  await expect(page.locator("html")).toHaveAttribute("data-theme", expected);
  await expect.poll(() => page.evaluate(() => window.localStorage.getItem("still-theme"))).toBe(expected);
  await page.goto("/admin/settings");
  await expect(page.locator("html")).toHaveAttribute("data-theme", expected);
  await expect(page.locator(".still-theme-toggle")).toBeVisible();
});


test("admin primary lists show retry states instead of false empty results on API failure", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_2, process.env.E2E_ADMIN_PASSWORD_2);
  const routes = [
    { path: "**/api/bookings", page: "/admin/bookings", title: /reservations unavailable/i },
    { path: "**/api/admin/users*", page: "/admin/users", title: /guest accounts unavailable/i },
    { path: "**/api/admin/rooms**", page: "/admin/rooms", title: /room inventory unavailable/i },
    { path: "**/api/admin/gallery", page: "/admin/gallery", title: /gallery unavailable/i },
    { path: "**/api/admin/dashboard*", page: "/admin", title: /dashboard unavailable/i },
    { path: "**/api/admin/reports", page: "/admin/reports", title: /reports unavailable/i },
    { path: "**/api/admin/visitors*", page: "/admin/visitors", title: /visitor sessions unavailable/i },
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

test("guest reservation workspace distinguishes API outages from an empty booking history", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_5, process.env.E2E_ADMIN_PASSWORD_5);
  await page.route("**/api/bookings", (route) => route.fulfill({
    status: 503,
    contentType: "application/json",
    body: JSON.stringify({ error: "E2E reservation service outage" }),
  }));
  await page.goto("/my-bookings");
  await expect(page.locator(".still-bookings-feedback.is-error")).toContainText("E2E reservation service outage");
  await expect(page.getByText(/No reservations yet/i)).toHaveCount(0);
  const retry = page.getByRole("button", { name: /try again/i });
  await expect(retry).toBeVisible();
  await page.unroute("**/api/bookings");
  await retry.click();
  await expect(page.locator(".still-bookings-feedback.is-error")).toHaveCount(0);
  await expect(page.getByText("E2E Test Room").first()).toBeVisible();
});

test("guest voucher keeps its booking facts readable and hides navigation controls in print layout", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_5, process.env.E2E_ADMIN_PASSWORD_5);
  await page.goto("/my-bookings/650000000000000000000018/voucher");
  await expect(page.locator(".still-voucher-document").first()).toBeVisible();
  await expect(page.getByText("Dedicated printable voucher E2E fixture")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /print or save reservation voucher/i })).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("button", { name: /print or save reservation voucher/i })).toBeHidden();
  await expect(page.locator(".still-voucher-document").first()).toBeVisible();
  await expect(page.locator(".still-voucher-document .still-voucher-reference").first()).toContainText("00000018");
  await page.emulateMedia({ media: "screen" });
  await expect(page.getByRole("button", { name: /print or save reservation voucher/i })).toBeVisible();
});


test("consented guest visits populate admin analytics and report exports", async ({ page }) => {
  await page.goto("/cookie-preferences");
  await expect(page.locator('[data-consent-ready="true"]')).toBeVisible();
  const analyticsConsent = page.getByRole("checkbox", { name: /optional analytics/i });
  await analyticsConsent.check();
  await expect(analyticsConsent).toBeChecked();
  const consentEvent = page.waitForResponse((response) => response.url().includes("/api/analytics/events") && response.request().method() === "POST");
  await page.getByRole("button", { name: /save preferences/i }).click();
  expect((await consentEvent).ok()).toBeTruthy();
  await expect.poll(() => page.evaluate(() => document.cookie)).toContain("analytics_consent=accepted");

  const roomPageEvent = page.waitForResponse((response) => response.url().includes("/api/analytics/events") && response.request().method() === "POST");
  await page.goto("/rooms");
  expect((await roomPageEvent).ok()).toBeTruthy();

  await signInAsAdmin(page);
  const analyticsResponse = await page.request.get("/api/admin/analytics?range=7d");
  expect(analyticsResponse.ok()).toBeTruthy();
  const analytics = await analyticsResponse.json();
  expect(analytics.summary.pageViews).toBeGreaterThanOrEqual(2);
  expect(analytics.summary.sessions).toBeGreaterThanOrEqual(1);
  expect(analytics.summary.visitors).toBeGreaterThanOrEqual(1);

  const csvResponse = await page.request.get("/api/admin/reports?format=csv");
  expect(csvResponse.ok()).toBeTruthy();
  const csv = await csvResponse.text();
  expect(csv).toContain('"traffic","page_views"');
  expect(csv).toContain('"traffic","unique_visitors"');
  expect(csv).toContain('"enquiries","new_enquiries"');
});

test("admin users summary and filters stay readable and usable at narrow widths", async ({ page }, testInfo) => {
  test.setTimeout(180_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_3, process.env.E2E_ADMIN_PASSWORD_3);

  for (const theme of ["light", "dark"]) {
    await page.addInitScript((appearance) => window.localStorage.setItem("still-theme", appearance), theme);
    for (const width of [320, 375, 768]) {
      await page.setViewportSize({ width, height: adminViewportHeights[width] ?? 900 });
      await page.goto("/admin/users");
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.locator('[data-sola-screen="admin-users"]')).toBeVisible();
      await expect(page.locator(".admin-page-skeleton")).toHaveCount(0, { timeout: 15000 });

      const descriptor = page.getByText("Property operations", { exact: true });
      if (width >= 768) {
        await expect(descriptor).toBeVisible();
        await expect(descriptor).toHaveCSS("white-space", "nowrap");
      } else {
        await expect(descriptor).toBeHidden();
      }
      await expect(page.locator('header[role="banner"] img[src*="still-horizontal"]:visible')).toHaveCount(1);

      const labels = page.locator(".still-stat-label");
      await expect(labels).toHaveCount(6);
      await expect.poll(async () => labels.evaluateAll((nodes) => nodes.every((node) => {
        const style = getComputedStyle(node);
        return style.overflowWrap === "normal" && style.wordBreak === "normal" && style.hyphens === "none";
      }))).toBeTruthy();
      await expect.poll(async () => labels.evaluateAll((nodes) => nodes.every((node) => node.scrollWidth <= node.clientWidth + 1))).toBeTruthy();
      for (const text of ["Admins", "Unverified"]) {
        const label = page.locator(".still-stat-label").filter({ hasText: new RegExp(`^${text}$`, "i") });
        await expect(label).toHaveCount(1);
        const lineCount = await label.evaluate((node) => {
          const range = document.createRange();
          range.selectNodeContents(node);
          return range.getClientRects().length;
        });
        expect(lineCount).toBe(1);
      }

      const search = page.locator("#user-search");
      await expect(search).toBeVisible();
      const searchBox = await search.boundingBox();
      expect(searchBox.width).toBeGreaterThanOrEqual(200);
      expect(searchBox.x).toBeGreaterThanOrEqual(0);
      expect(searchBox.x + searchBox.width).toBeLessThanOrEqual(width + 0.5);

      for (const id of ["user-role", "user-verified"]) {
        const select = page.locator(`#${id}`);
        await expect(select).toBeVisible();
        const box = await select.boundingBox();
        expect(box.height).toBeGreaterThanOrEqual(40);
        expect(box.width).toBeGreaterThanOrEqual(120);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width + 0.5);
        await expect.poll(() => select.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBeTruthy();
      }

      await page.getByRole("button", { name: "Open navigation menu" }).click();
      const mobileSidebar = page.locator('aside[aria-label="Mobile property navigation"]');
      await expect(mobileSidebar).toHaveAttribute("aria-hidden", "false");
      await page.getByRole("button", { name: "Close navigation menu" }).click();
      await expect(mobileSidebar).toHaveAttribute("aria-hidden", "true");

      const themeToggle = page
        .locator('header[role="banner"] button')
        .filter({ has: page.locator('svg.lucide-sun, svg.lucide-moon') })
        .first();
      await expect(themeToggle).toBeVisible();
      const beforeTheme = await page.locator("html").getAttribute("data-theme");
      await themeToggle.click();
      const afterTheme = await page.locator("html").getAttribute("data-theme");
      expect(afterTheme).not.toBe(beforeTheme);
      await themeToggle.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", beforeTheme);

      await page.getByRole("button", { name: /^Notifications/ }).click();
      await expect(page.getByRole("menu", { name: "Notifications" })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("menu", { name: "Notifications" })).toHaveCount(0);

      await page.getByRole("button", { name: "Open account menu" }).click();
      await expect(page.getByRole("menu", { name: "Account menu" })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("menu", { name: "Account menu" })).toHaveCount(0);

      const deleteButton = page.getByRole("button", { name: /^Delete / }).first();
      await expect(deleteButton).toBeVisible();
      await deleteButton.click();
      await expect(page.getByRole("dialog", { name: "Delete account?" })).toBeVisible();
      await page.getByRole("button", { name: "Cancel" }).click();
      await expect(page.getByRole("dialog", { name: "Delete account?" })).toHaveCount(0);

      const documentWidth = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth));
      expect(documentWidth).toBeLessThanOrEqual(width);

      if (width === 320) {
        await page.screenshot({
          path: testInfo.outputPath(`admin-users-${theme}-${width}.png`),
          fullPage: true,
          animations: "disabled",
          caret: "hide",
        });
        await page.goto("/admin");
        await expect(page.locator('[data-sola-route="admin-dashboard"]')).toBeVisible();
        await page.screenshot({
          path: testInfo.outputPath(`admin-dashboard-${theme}-${width}.png`),
          fullPage: true,
          animations: "disabled",
          caret: "hide",
        });
      }
    }
  }
});

test("password reset persists sessionVersion and revokes existing JWT sessions", async ({ page }) => {
  test.setTimeout(180_000);
  const mongooseModule = await import("mongoose");
  const mongoose = mongooseModule.default;
  const { createHash, randomBytes } = await import("node:crypto");
  const bcrypt = await import("bcryptjs");
  const { decode } = await import("next-auth/jwt");
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required for the session revocation test.");
  await mongoose.connect(uri);
  let userId;
  try {
    const db = mongoose.connection.db;
    if (!db) throw new Error("MongoDB connection did not expose a database.");
    const now = new Date();
    const email = `e2e-session-revocation-${Date.now()}@example.test`;
    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(rawToken).digest("hex");
    const oldPassword = "OldPassword1";
    const newPassword = "NewPassword1";
    const passwordHash = await bcrypt.hash(oldPassword, 10);
    userId = new mongoose.Types.ObjectId();
    // Deliberately omit sessionVersion to verify existing user documents that
    // predate the schema field are treated as version 0.
    await db.collection("users").insertOne({
      _id: userId,
      name: "E2E Session Revocation",
      email,
      passwordHash,
      role: "admin",
      isVerified: true,
      resetToken: tokenHash,
      resetTokenExpiry: Date.now() + 60_000,
      createdAt: now,
      updatedAt: now,
    });

    // Sign in with credentials and establish the old privileged session.
    await page.goto("/admin/login");
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[type="password"]').fill(oldPassword);
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/admin(?:\?.*)?$/);
    const beforeReset = await page.request.get("/api/admin/rooms?limit=1");
    expect(beforeReset.ok()).toBeTruthy();

    // An invalid token must fail without incrementing sessionVersion.
    const invalidReset = await page.request.post("/api/auth/reset-password", {
      data: { email, token: "b".repeat(64), newPassword },
    });
    expect(invalidReset.status()).toBe(400);
    let userDoc = await db.collection("users").findOne({ _id: userId });
    expect(userDoc.sessionVersion ?? 0).toBe(0);

    // An expired token must also fail without incrementing sessionVersion.
    await db.collection("users").updateOne({ _id: userId }, { $set: { resetTokenExpiry: Date.now() - 1_000 } });
    const expiredReset = await page.request.post("/api/auth/reset-password", {
      data: { email, token: rawToken, newPassword },
    });
    expect(expiredReset.status()).toBe(400);
    userDoc = await db.collection("users").findOne({ _id: userId });
    expect(userDoc.sessionVersion ?? 0).toBe(0);
    await db.collection("users").updateOne({ _id: userId }, { $set: { resetTokenExpiry: Date.now() + 60_000 } });

    // The valid reset atomically updates the password, consumes the token, and
    // increments the stored session version.
    const validReset = await page.request.post("/api/auth/reset-password", {
      data: { email, token: rawToken, newPassword },
    });
    expect(validReset.ok()).toBeTruthy();
    userDoc = await db.collection("users").findOne({ _id: userId });
    expect(userDoc.sessionVersion).toBe(1);
    expect(userDoc.resetToken).toBeUndefined();
    expect(userDoc.resetTokenExpiry).toBeUndefined();

    // The old JWT no longer accesses admin APIs and no longer has its admin identity.
    const oldAdminResponse = await page.request.get("/api/admin/rooms?limit=1");
    expect(oldAdminResponse.status()).toBe(401);
    const oldGuestWrite = await page.request.post("/api/bookings", { data: {} });
    expect(oldGuestWrite.status()).toBe(401);
    const oldSession = await page.request.get("/api/auth/session");
    const oldSessionJson = await oldSession.json();
    expect(oldSessionJson?.user?.id).toBe("");
    expect(oldSessionJson?.user?.role).toBe("guest");

    // A fresh credentials login with the new password receives the new version.
    await page.context().clearCookies();
    await page.goto("/admin/login");
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[type="password"]').fill(newPassword);
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/admin(?:\?.*)?$/);
    const afterReset = await page.request.get("/api/admin/rooms?limit=1");
    expect(afterReset.ok()).toBeTruthy();
    const cookies = await page.context().cookies();
    const sessionCookie = cookies.find((cookie) => cookie.name.includes("next-auth.session-token"));
    expect(sessionCookie).toBeTruthy();
    const decoded = await decode({ token: sessionCookie.value, secret: process.env.NEXTAUTH_SECRET });
    expect(decoded?.sessionVersion).toBe(1);
  } finally {
    if (userId) {
      try {
        await mongoose.connection.db.collection("users").deleteOne({ _id: userId });
      } catch {
        // Best-effort cleanup.
      }
    }
    await mongoose.disconnect();
  }
});

test("offline payment requests are idempotent and keep concurrent balance updates protected", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_5, process.env.E2E_ADMIN_PASSWORD_5);
  const mongooseModule = await import("mongoose");
  const mongoose = mongooseModule.default;
  const { randomUUID } = await import("node:crypto");
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required for payment idempotency tests.");
  const bookingObjectId = new mongoose.Types.ObjectId();
  const bookingId = bookingObjectId.toString();
  const now = new Date();
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  if (!db) throw new Error("MongoDB connection did not expose a database.");

  const payload = { bookingId, amount: 20, method: "cash", type: "payment" };
  const key = randomUUID();
  const raceKeys = [randomUUID(), randomUUID()];
  const post = (requestPayload, idempotencyKey) => page.request.post("/api/admin/payments", {
    headers: { "Idempotency-Key": idempotencyKey },
    data: requestPayload,
  });

  try {
    await db.collection("bookings").insertOne({
      _id: bookingObjectId,
      userId: "650000000000000000000001",
      roomId: "650000000000000000000002",
      checkIn: new Date(now.getTime() + 30 * 86_400_000),
      checkOut: new Date(now.getTime() + 31 * 86_400_000),
      guests: 1,
      children: 0,
      totalPrice: 100,
      currency: "USD",
      status: "confirmed",
      createdAt: now,
      updatedAt: now,
    });

    let original;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = await post(payload, key);
      expect(response.ok()).toBeTruthy();
      const ledger = await response.json();
      original = ledger;
      expect(ledger.transactions.filter((item) => item.idempotencyKey === key)).toHaveLength(1);
    }
    expect(original.amountPaid).toBe(20);

    const conflictingReplay = await post({ ...payload, amount: 21 }, key);
    expect(conflictingReplay.status()).toBe(409);

    const raceResponses = await Promise.all([
      post({ ...payload, amount: 60 }, raceKeys[0]),
      post({ ...payload, amount: 60 }, raceKeys[1]),
    ]);
    expect(raceResponses.map((response) => response.status()).sort()).toEqual([200, 409]);

    const finalLedger = await db.collection("paymentledgers").findOne({ bookingId });
    expect(finalLedger.amountPaid).toBe(80);
    expect(finalLedger.transactions).toHaveLength(2);
    expect(finalLedger.transactions.filter((item) => item.idempotencyKey === key)).toHaveLength(1);
    const audit = await db.collection("adminauditlogs").find({ dedupeKey: `payment:${key}` }).toArray();
    expect(audit).toHaveLength(1);
  } finally {
    await Promise.all([
      db.collection("adminauditlogs").deleteMany({ dedupeKey: { $in: [key, ...raceKeys].map((idempotencyKey) => `payment:${idempotencyKey}`) } }),
      db.collection("paymentledgers").deleteMany({ bookingId }),
      db.collection("bookings").deleteOne({ _id: bookingObjectId }),
    ]);
    await mongoose.disconnect();
  }
});

test("gallery delete keeps the item and confirmation open when Cloudinary deletion fails", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_2, process.env.E2E_ADMIN_PASSWORD_2);
  let deleteAttempts = 0;
  await page.route("**/api/admin/gallery/650000000000000000000020", async (route) => {
    if (route.request().method() === "DELETE") {
      deleteAttempts += 1;
      await route.fulfill({
        status: 502,
        contentType: "application/json",
        body: JSON.stringify({ error: "Image storage could not delete this asset. The gallery record was kept." }),
      });
      return;
    }
    await route.continue();
  });
  await page.goto("/admin/gallery");
  const image = page.locator("li").filter({ hasText: "Ocean-facing suite / E2E visual fixture" });
  await expect(image).toBeVisible();
  await image.getByRole("button", { name: /Delete Ocean-facing suite/ }).click();
  const dialog = page.getByRole("dialog", { name: "Delete image?" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Delete" }).click();
  await expect(dialog.getByRole("alert")).toContainText("Image storage could not delete");
  await expect(dialog.getByRole("button", { name: "Delete" })).toBeEnabled();
  await expect(image).toBeVisible();
  expect(deleteAttempts).toBe(1);
});

test("verify-user rejects malformed input and keeps the admin authorization boundary", async ({ page }) => {
  const unauthorized = await page.request.post("/api/admin/verify-user", {
    data: "{",
    headers: { "Content-Type": "application/json" },
  });
  expect(unauthorized.status()).toBe(401);

  await signInAsAdmin(page);
  const malformed = await page.request.post("/api/admin/verify-user", {
    data: "{",
    headers: { "Content-Type": "application/json" },
  });
  expect(malformed.status()).toBe(400);

  const nonString = await page.request.post("/api/admin/verify-user", { data: { email: 42 } });
  expect(nonString.status()).toBe(400);
  const invalidEmail = await page.request.post("/api/admin/verify-user", { data: { email: "not-an-email" } });
  expect(invalidEmail.status()).toBe(400);

  const normalized = await page.request.post("/api/admin/verify-user", {
    data: { email: `  ${process.env.E2E_GUEST_EMAIL.toUpperCase()}  ` },
  });
  expect(normalized.ok()).toBeTruthy();
});


test("checkout retries recover interrupted turnover work and do not re-block an inspected room", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_4, process.env.E2E_ADMIN_PASSWORD_4);
  const mongooseModule = await import("mongoose");
  const mongoose = mongooseModule.default;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required for checkout recovery tests.");

  const bookingObjectId = new mongoose.Types.ObjectId();
  const roomObjectId = new mongoose.Types.ObjectId();
  const bookingId = bookingObjectId.toString();
  const roomId = roomObjectId.toString();
  const now = new Date();
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  if (!db) throw new Error("MongoDB connection did not expose a database.");
  let taskId = "";

  try {
    // This fixture models a process crash immediately after the booking state
    // transition: the room was active, the recovery marker is durable, and no
    // turnover task or checkout audit record has yet been written.
    await db.collection("rooms").insertOne({
      _id: roomObjectId,
      name: "E2E Checkout Recovery Room",
      description: "Isolated partial-checkout recovery fixture.",
      price: 100,
      image: "/images/gallery/gallery-1.jpg",
      images: [],
      capacity: 2,
      amenities: ["WiFi"],
      status: "active",
      isFeatured: false,
      isNewRoom: false,
      view: "",
      rating: 0,
      roomType: "standard",
      bedType: "queen",
      size: "250 sq ft",
      discount: 0,
      createdAt: now,
      updatedAt: now,
    });
    await db.collection("bookings").insertOne({
      _id: bookingObjectId,
      userId: "650000000000000000000001",
      roomId,
      checkIn: new Date(now.getTime() - 2 * 86_400_000),
      checkOut: new Date(now.getTime() - 86_400_000),
      guests: 1,
      children: 0,
      totalPrice: 100,
      currency: "USD",
      status: "checked_out",
      checkedOutAt: now,
      checkoutRoomWasActive: true,
      checkoutRecoveryPending: true,
      createdAt: now,
      updatedAt: now,
    });

    const recovery = await page.request.patch(`/api/admin/bookings/${bookingId}`, {
      data: { status: "checked_out" },
    });
    expect(recovery.ok()).toBeTruthy();

    let booking = await db.collection("bookings").findOne({ _id: bookingObjectId });
    let room = await db.collection("rooms").findOne({ _id: roomObjectId });
    let tasks = await db.collection("housekeepingtasks").find({ bookingCheckoutId: bookingId }).toArray();
    expect(booking.checkoutRecoveryPending).toBe(false);
    expect(room.status).toBe("maintenance");
    expect(tasks).toHaveLength(1);
    taskId = tasks[0]._id.toString();
    expect(tasks[0].roomWasActive).toBe(true);

    const concurrentRetries = await Promise.all([
      page.request.patch(`/api/admin/bookings/${bookingId}`, { data: { status: "checked_out" } }),
      page.request.patch(`/api/admin/bookings/${bookingId}`, { data: { status: "checked_out" } }),
    ]);
    expect(concurrentRetries.every((response) => response.ok())).toBeTruthy();
    tasks = await db.collection("housekeepingtasks").find({ bookingCheckoutId: bookingId }).toArray();
    expect(tasks).toHaveLength(1);

    const inspection = await page.request.patch("/api/admin/housekeeping", {
      data: { id: taskId, status: "inspected" },
    });
    expect(inspection.ok()).toBeTruthy();
    room = await db.collection("rooms").findOne({ _id: roomObjectId });
    expect(room.status).toBe("active");

    // A delayed network retry after inspection must not undo readiness.
    const lateRetry = await page.request.patch(`/api/admin/bookings/${bookingId}`, {
      data: { status: "checked_out" },
    });
    expect(lateRetry.ok()).toBeTruthy();
    room = await db.collection("rooms").findOne({ _id: roomObjectId });
    tasks = await db.collection("housekeepingtasks").find({ bookingCheckoutId: bookingId }).toArray();
    booking = await db.collection("bookings").findOne({ _id: bookingObjectId });
    expect(room.status).toBe("active");
    expect(tasks).toHaveLength(1);
    expect(tasks[0].status).toBe("inspected");
    expect(booking.checkoutRecoveryPending).toBe(false);
  } finally {
    await Promise.all([
      db.collection("adminauditlogs").deleteMany({
        $or: [
          { dedupeKey: { $in: [`checkout-task:${bookingId}`, `booking-status:${bookingId}:checked_out`] } },
          ...(taskId ? [{ entityId: taskId }] : []),
        ],
      }),
      db.collection("housekeepingtasks").deleteMany({ bookingCheckoutId: bookingId }),
      db.collection("bookings").deleteOne({ _id: bookingObjectId }),
      db.collection("rooms").deleteOne({ _id: roomObjectId }),
    ]);
    await mongoose.disconnect();
  }
});

test("admin Overview API returns protected live operational aggregates and ledger labels", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_2, process.env.E2E_ADMIN_PASSWORD_2);
  const response = await page.request.get("/api/admin/overview?range=30d");
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toContain("no-store");
  const data = await response.json();
  expect(data.reservations).toHaveProperty("total");
  expect(data.rooms).toHaveProperty("occupancyRate");
  expect(data.payments.label).toBe("Recorded ledger activity");
  expect(data.payments).toHaveProperty("outstandingBalance");
  expect(Array.isArray(data.dailyReservations)).toBeTruthy();
  expect(Array.isArray(data.operationalAttention)).toBeTruthy();
});

test("invoice download is an A4 reservation statement with ledger disclaimers", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_2, process.env.E2E_ADMIN_PASSWORD_2);
  const response = await page.request.get("/api/bookings/650000000000000000000006/invoice");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/pdf");
  const bytes = await response.body();
  const text = bytes.toString("latin1");
  expect(text.startsWith("%PDF-1.4")).toBeTruthy();
  expect(text).toContain("STILL / SOLA");
  expect(text).toContain("ITEMIZED CHARGES");
  expect(text).toContain("RECORDED PAYMENT ACTIVITY");
  expect(text).toContain("processor settlement");
});

test("admin Overview preserves readable content width on 2K, 4K and 8K displays", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_2, process.env.E2E_ADMIN_PASSWORD_2);
  for (const width of [1920, 2560, 3840, 7680]) {
    await page.setViewportSize({ width, height: 1200 });
    const response = await page.goto("/admin/overview");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { name: /the property,/i })).toBeVisible();
    const overview = page.locator(".admin-overview");
    const bounds = await overview.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds?.width || 0).toBeLessThanOrEqual(1680);
    expect(bounds?.x || 0).toBeGreaterThanOrEqual(0);
    expect((bounds?.x || 0) + (bounds?.width || 0)).toBeLessThanOrEqual(width);
    await expect.poll(() => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth))).toBeLessThanOrEqual(width);
  }
});


test("reports and admin insight pages expose the added operational breakdowns with theme-safe actions", async ({ page }) => {
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_2, process.env.E2E_ADMIN_PASSWORD_2);

  const actionColor = async (locator) => locator.evaluate((node) => ({
    background: getComputedStyle(node).backgroundColor,
    foreground: getComputedStyle(node).color,
  }));

  for (const [theme, expected] of [
    ["light", { background: "rgb(23, 33, 27)", foreground: "rgb(217, 251, 98)" }],
    ["dark", { background: "rgb(217, 251, 98)", foreground: "rgb(14, 21, 16)" }],
  ]) {
    const current = await page.locator("html").getAttribute("data-theme");
    if (current !== theme) await page.locator("[data-theme-toggle]").first().click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

    await page.goto("/admin/reports");
    await expect(page.getByRole("heading", { name: /reports & performance/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Daily bookings" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Daily traffic" })).toBeVisible();
    const reportHeading = page.locator(".sola-page-reports h1");
    await expect(reportHeading).toHaveCSS("color", theme === "dark" ? "rgb(241, 239, 230)" : "rgb(23, 33, 27)");
    const exportAction = page.getByRole("link", { name: /export csv/i });
    await expect(exportAction).toBeVisible();
    expect(await actionColor(exportAction)).toEqual(expected);

    await page.goto("/admin/demo");
    const overviewActions = page.locator('.sola-page-demo a[href="/admin/overview"]');
    await expect(overviewActions).toHaveCount(2);
    for (const overviewAction of await overviewActions.all()) {
      await expect(overviewAction).toBeVisible();
      expect(await actionColor(overviewAction)).toEqual(expected);
    }

    await page.goto("/admin/visitors");
    await expect(page.getByRole("heading", { name: "Where visitors come from" })).toBeVisible();
    await page.goto("/admin/emails");
    await expect(page.getByRole("region", { name: "Delivery health" })).toBeVisible();
    await page.goto("/admin/audit-logs");
    await expect(page.getByRole("heading", { name: "Action mix" })).toBeVisible();
    await page.goto("/admin/analytics");
    await expect(page.getByText("Booking conversion", { exact: true })).toBeVisible();
    await expect(page.getByText("Avg. engagement / view", { exact: true })).toBeVisible();
  }
});


test("all core admin workspaces remain compact and viewport-safe on mobile and tablet", async ({ page }) => {
  test.setTimeout(180_000);
  await signInAsAdmin(page, process.env.E2E_ADMIN_EMAIL_2, process.env.E2E_ADMIN_PASSWORD_2);

  const routes = [
    "/admin/overview",
    "/admin",
    "/admin/bookings",
    "/admin/messages",
    "/admin/cancellations",
    "/admin/payments",
    "/admin/rooms",
    "/admin/housekeeping",
    "/admin/gallery",
    "/admin/settings",
    "/admin/reviews",
    "/admin/enquiries",
    "/admin/users",
    "/admin/analytics",
    "/admin/reports",
    "/admin/visitors",
    "/admin/emails",
    "/admin/audit-logs",
    "/admin/demo",
  ];

  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), route + " should render at " + width + "px").toBe(200);
      await expect(page.locator(".admin-theme")).toBeVisible();
      await expect.poll(
        () => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth))
      ).toBeLessThanOrEqual(width);
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/admin/overview");
  const menuTrigger = page.getByRole("button", { name: "Open navigation menu" });
  await expect(menuTrigger).toBeVisible();
  await menuTrigger.click();
  await expect(menuTrigger).toHaveAttribute("aria-expanded", "true");
  const mobileNavigation = page.locator("#admin-mobile-navigation");
  await expect(mobileNavigation).toBeVisible();
  await expect(mobileNavigation.getByRole("link", { name: "Reservations" })).toBeVisible();
});

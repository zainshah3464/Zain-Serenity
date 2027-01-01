import { test, expect } from "@playwright/test";

const adminAccounts = [
  { email: process.env.E2E_ADMIN_EMAIL, password: process.env.E2E_ADMIN_PASSWORD },
  { email: process.env.E2E_ADMIN_EMAIL_2, password: process.env.E2E_ADMIN_PASSWORD_2 },
  { email: process.env.E2E_ADMIN_EMAIL_3, password: process.env.E2E_ADMIN_PASSWORD_3 },
  { email: process.env.E2E_ADMIN_EMAIL_4, password: process.env.E2E_ADMIN_PASSWORD_4 },
  { email: process.env.E2E_ADMIN_EMAIL_5, password: process.env.E2E_ADMIN_PASSWORD_5 },
];

function adminAccount(index) {
  const account = adminAccounts[index % adminAccounts.length];
  if (!account.email || !account.password) {
    throw new Error("Missing E2E admin credentials for theme contract tests.");
  }
  return account;
}

async function completeAdminSignIn(page, account) {
  await page.locator('input[type="email"]').fill(account.email);
  await page.locator('input[type="password"]').fill(account.password);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin(?:\?.*)?$/);
}

async function signInAsAdmin(page, account = adminAccount(0)) {
  await page.goto("/admin/login");
  await completeAdminSignIn(page, account);
}

function expectedThemeColor(theme) {
  return theme === "dark" ? "#0E1510" : "#F1EFE6";
}

async function expectAdminLogo(page, theme) {
  const lightLogo = page.locator('header[role="banner"] img[src*="still-horizontal-light.svg"]').first();
  const reverseLogo = page.locator('header[role="banner"] img[src*="still-horizontal-reverse.svg"]').first();
  if (theme === "dark") {
    await expect(lightLogo).toBeHidden();
    await expect(reverseLogo).toBeVisible();
  } else {
    await expect(lightLogo).toBeVisible();
    await expect(reverseLogo).toBeHidden();
  }
}

async function expectSemanticThemeTokens(page, theme) {
  const tokens = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    return {
      actionBackground: root.getPropertyValue("--st-action-primary-bg").trim().toLowerCase(),
      actionForeground: root.getPropertyValue("--st-action-primary-fg").trim().toLowerCase(),
      inputBackground: root.getPropertyValue("--st-input-bg").trim().toLowerCase(),
      inputForeground: root.getPropertyValue("--st-input-fg").trim().toLowerCase(),
      inputBorder: root.getPropertyValue("--st-input-border").trim().toLowerCase(),
    };
  });

  expect(tokens).toEqual(
    theme === "dark"
      ? {
          actionBackground: "#d9fb62",
          actionForeground: "#0e1510",
          inputBackground: "#17221b",
          inputForeground: "#f1efe6",
          inputBorder: "#344338",
        }
      : {
          actionBackground: "#17211b",
          actionForeground: "#d9fb62",
          inputBackground: "#fbfaf5",
          inputForeground: "#17211b",
          inputBorder: "#d9ded3",
        }
  );
}

async function expectAdminSidebarPalette(page) {
  const sidebar = page.locator('aside[aria-label="Desktop property navigation"] > div');
  await expect(sidebar).toBeVisible();
  const activeTheme = await page.locator("html").getAttribute("data-theme");
  const expectedBackground = activeTheme === "dark" ? "rgb(23, 23, 23)" : "rgb(23, 33, 27)";
  await expect(sidebar).toHaveCSS("background-color", expectedBackground);
  await expect(sidebar).toHaveCSS("color", "rgb(241, 239, 230)");
  await expect(sidebar.locator('a[aria-current="page"]')).toHaveCSS("color", "rgb(23, 33, 27)");
  const adminCanvas = page.locator(".admin-theme");
  await expect(adminCanvas).toHaveCSS("background-color", activeTheme === "dark" ? "rgb(18, 18, 18)" : "rgb(241, 239, 230)");
}

async function expectToggleState(page, theme) {
  const toggle = page.locator("[data-theme-toggle]").first();
  await expect(toggle).toBeEnabled();
  const dark = theme === "dark";
  await expect(toggle).toHaveAttribute("aria-pressed", dark ? "true" : "false");
  await expect(toggle).toHaveAttribute(
    "aria-label",
    dark ? "Switch to light theme" : "Switch to dark theme"
  );
  await expect(toggle).toContainText(dark ? "Light" : "Dark");
  if (dark) {
    await expect(toggle.locator("svg")).toHaveClass(/lucide-sun/);
  } else {
    await expect(toggle.locator("svg")).toHaveClass(/lucide-moon/);
  }
}

function watchHydration(page) {
  const warnings = [];
  page.on("console", (message) => {
    if (/hydrat/i.test(message.text())) warnings.push(message.text());
  });
  page.on("pageerror", (error) => {
    if (/hydrat/i.test(error.message)) warnings.push(error.message);
  });
  return warnings;
}

const scenarios = [
  {
    name: "OS light + saved app light",
    os: "light",
    saved: "light",
    expected: "light",
    admin: 0,
  },
  {
    name: "OS light + saved app dark",
    os: "light",
    saved: "dark",
    expected: "dark",
    admin: 1,
  },
  {
    name: "OS dark + saved app light",
    os: "dark",
    saved: "light",
    expected: "light",
    admin: 2,
  },
  {
    name: "OS dark + saved app dark",
    os: "dark",
    saved: "dark",
    expected: "dark",
    admin: 3,
  },
  {
    name: "No saved value + OS light",
    os: "light",
    saved: null,
    expected: "light",
    admin: 4,
  },
  {
    name: "No saved value + OS dark",
    os: "dark",
    saved: null,
    expected: "dark",
    admin: 0,
  },
];


  test("admin preloader logo variants and animated SVG respect theme and reduced motion", async ({ page }, testInfo) => {
    let releaseSession;
    let signalSessionRequest;
    const sessionHeld = new Promise((resolve) => { releaseSession = resolve; });
    const sessionRequested = new Promise((resolve) => { signalSessionRequest = resolve; });
    let intercepted = false;
    await page.route("**/api/auth/session", async (route) => {
      if (intercepted) return route.continue();
      intercepted = true;
      signalSessionRequest();
      await sessionHeld;
      await route.fulfill({ status: 200, contentType: "application/json", body: "null" });
    });

    await page.goto("/admin/overview", { waitUntil: "domcontentloaded" });
    await sessionRequested;
    const preloader = page.locator(".still-admin-preloader");
    await expect(preloader).toBeVisible();
    const lightLogo = preloader.locator("img.still-admin-loader-light");
    const darkLogo = preloader.locator("img.still-admin-loader-dark");
    await expect(lightLogo).toBeVisible();
    await expect(darkLogo).toBeHidden();
    await expect.poll(() => lightLogo.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
    await expect(preloader).toHaveCSS("background-color", "rgb(241, 239, 230)");
    await page.screenshot({ path: testInfo.outputPath("admin-preloader-light.png"), animations: "disabled" });

    await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await expect(lightLogo).toBeHidden();
    await expect(darkLogo).toBeVisible();
    await expect(preloader).toHaveCSS("background-color", "rgb(18, 18, 18)");
    await expect.poll(() => darkLogo.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
    await page.screenshot({ path: testInfo.outputPath("admin-preloader-dark.png"), animations: "disabled" });

    const animation = await page.evaluate(async () => {
      const response = await fetch("/brand/still-animated-loader-horizontal.svg");
      if (!response.ok) throw new Error("Preloader SVG request failed: " + response.status);
      const source = await response.text();
      const parsed = new DOMParser().parseFromString(source, "image/svg+xml");
      const host = document.createElement("div");
      host.setAttribute("aria-hidden", "true");
      host.style.cssText = "position:fixed;top:0;left:0;width:14px;height:4px;opacity:.01;pointer-events:none;overflow:hidden";
      host.append(document.importNode(parsed.documentElement, true));
      document.body.append(host);
      const arc = host.querySelector(".loader-arc");
      if (!arc) throw new Error("The preloader SVG arc was not found.");
      const orbit = arc.querySelector("animateTransform");
      if (!orbit) throw new Error("The preloader SVG native orbit animation was not found.");
      const result = {
        type: orbit.getAttribute("type"),
        from: orbit.getAttribute("from"),
        to: orbit.getAttribute("to"),
        duration: orbit.getAttribute("dur"),
        repeat: orbit.getAttribute("repeatCount"),
      };
      host.dataset.preloaderTestHost = "true";
      return result;
    });
    expect(animation.type).toBe("rotate");
    expect(animation.from).toBe("0 213 150");
    expect(animation.to).toBe("360 213 150");
    expect(animation.duration).toBe("2.4s");
    expect(animation.repeat).toBe("indefinite");

    await page.emulateMedia({ reducedMotion: "reduce" });
    const reduced = await page.evaluate(() => {
      const orbit = document.querySelector("[data-preloader-test-host] .loader-arc animateTransform");
      return orbit ? getComputedStyle(orbit).display : "";
    });
    expect(reduced).toBe("none");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.locator("[data-preloader-test-host]").evaluate((node) => node.remove());

    releaseSession();
    await expect(page.locator(".still-admin-preloader")).toHaveCount(0, { timeout: 15000 });
    await expect(page.locator('[data-sola-route="admin-login"]')).toBeVisible();
    await page.unroute("**/api/auth/session");
  });

test.describe("theme contract", () => {
  for (const scenario of scenarios) {
    test(`${scenario.name} keeps the persisted contract, toggle state, admin logo and theme-color`, async ({ browser }) => {
      const context = await browser.newContext({ colorScheme: scenario.os });
      const page = await context.newPage();
      const hydrationWarnings = watchHydration(page);

      if (scenario.saved === null) {
        await page.addInitScript(() => window.localStorage.removeItem("still-theme"));
      } else {
        await page.addInitScript(
          (theme) => window.localStorage.setItem("still-theme", theme),
          scenario.saved
        );
      }

      await page.goto("/admin/login");
      await expect(page.locator("html")).toHaveAttribute("data-theme", scenario.expected);
      await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute(
        "content",
        expectedThemeColor(scenario.expected)
      );

      await completeAdminSignIn(page, adminAccount(scenario.admin));

      await expect(page.locator("html")).toHaveAttribute("data-theme", scenario.expected);
      await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute(
        "content",
        expectedThemeColor(scenario.expected)
      );
      await expectToggleState(page, scenario.expected);
      await expectAdminLogo(page, scenario.expected);
      await expectAdminSidebarPalette(page);
      await expectSemanticThemeTokens(page, scenario.expected);
      expect(hydrationWarnings).toEqual([]);

      await context.close();
    });
  }

  test("theme changes stay synchronized across repeated toggles, route navigation and a second tab", async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: "light" });
    const first = await context.newPage();

    await signInAsAdmin(first, adminAccount(1));
    await expect(first.locator("html")).toHaveAttribute("data-theme", "light");
    await expectToggleState(first, "light");

    const second = await context.newPage();
    await second.goto("/admin");
    await expect(second.locator("html")).toHaveAttribute("data-theme", "light");
    await expectToggleState(second, "light");

    const toggle = first.locator("[data-theme-toggle]").first();

    await toggle.click();
    await expect(first.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(second.locator("html")).toHaveAttribute("data-theme", "dark");
    await expectToggleState(second, "dark");
    await expectAdminLogo(second, "dark");

    await toggle.click();
    await expect(first.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(second.locator("html")).toHaveAttribute("data-theme", "light");
    await expectToggleState(second, "light");
    await expectAdminLogo(second, "light");
    await expectSemanticThemeTokens(second, "light");

    await toggle.click();
    await expect(first.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(second.locator("html")).toHaveAttribute("data-theme", "dark");
    await expectToggleState(second, "dark");

    await first.goto("/admin/settings");
    await expect(first.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(first.locator('meta[name="theme-color"]').first()).toHaveAttribute(
      "content",
      "#0E1510"
    );
    await expectToggleState(first, "dark");
    await expectAdminLogo(first, "dark");
    await expectAdminSidebarPalette(first);

    for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
      await first.setViewportSize({ width, height: 900 });
      const hasDocumentOverflow = await first.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(hasDocumentOverflow, `Unexpected document overflow at ${width}px`).toBe(false);
    }

    await context.close();
  });
});
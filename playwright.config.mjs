import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: { baseURL: "http://localhost:3000", browserName: "chromium", headless: true },
  webServer: { command: "npm start", url: "http://localhost:3000", reuseExistingServer: !process.env.CI, timeout: 120_000 },
});

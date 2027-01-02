import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const source = async (path) =>
  readFile(new URL("../" + path, import.meta.url), "utf8");

test("admin session loader rotates an overlay orbit around the stationary brand mark", async () => {
  const [component, shell] = await Promise.all([
    source("src/components/admin/DashboardLoader.tsx"),
    source("src/app/admin/admin-shell.css"),
  ]);

  assert.match(component, /src="\/brand\/still-horizontal-light\.svg"/);
  assert.match(component, /src="\/brand\/still-horizontal-reverse\.svg"/);
  assert.match(component, /className="still-admin-preloader-orbit"/);
  assert.doesNotMatch(component, /still-animated-loader-(?:horizontal|reverse)\.svg/);

  const orbit = shell.slice(
    shell.indexOf(".still-admin-preloader-orbit {"),
    shell.indexOf("/* Keep the theme-specific lockups")
  );
  assert.match(orbit, /top:\s*50%/);
  assert.match(orbit, /left:\s*17\.75%/);
  assert.match(orbit, /width:\s*18\.333333%/);
  assert.match(orbit, /transform:\s*translate\(-50%,\s*-50%\)/);
  assert.match(orbit, /animation:\s*still-admin-orbit-spin 1\.7s linear infinite/);
  assert.match(shell, /\.still-admin-preloader-orbit::after\s*\{\s*animation:\s*none/);
  assert.match(shell, /@keyframes still-admin-orbit-spin\s*\{\s*to\s*\{\s*transform:\s*rotate\(360deg\)/);
});

test("admin operational summary component supports compact KPI and live distribution modes", async () => {
  const component = await source("src/components/admin/AdminAtAGlance.tsx");
  assert.match(component, /metrics\s*\?\s*:\s*Metric\[\]/);
  assert.match(component, /grid-cols-2/);
  assert.match(component, /transition-\[width\]/);
  assert.match(component, /aria-label=\{item\.label/);
  assert.match(component, /var\(--st-forest-ink\)/);
  assert.match(component, /var\(--st-muted-ink\)/);
});

test("admin overview demo actions use theme-aware action tokens for both links", async () => {
  const demo = await source("src/app/admin/(private)/demo/page.tsx");
  assert.equal((demo.match(/href="\/admin\/overview"/g) || []).length, 2);
  assert.equal((demo.match(/bg-\[var\(--st-action-primary-bg\)\]/g) || []).length, 2);
  assert.equal((demo.match(/text-\[var\(--st-action-primary-fg\)\]/g) || []).length, 2);
  assert.equal((demo.match(/hover:bg-\[var\(--st-action-primary-hover-bg\)\]/g) || []).length, 2);
  assert.doesNotMatch(demo, /<style jsx/);
});

test("operational routes expose page-specific live summaries without changing route ownership", async () => {
  const expectations = [
    ["src/app/admin/(private)/bookings/page.tsx", "Reservation pulse"],
    ["src/app/admin/(private)/cancellations/page.tsx", "Cancellation queue"],
    ["src/app/admin/(private)/payments/page.tsx", "Ledger activity"],
    ["src/app/admin/(private)/rooms/page.tsx", "Inventory health"],
    ["src/app/admin/(private)/housekeeping/page.tsx", "Turnover board"],
    ["src/app/admin/(private)/gallery/page.tsx", "Media library"],
    ["src/app/admin/(private)/reviews/page.tsx", "Moderation snapshot"],
    ["src/app/admin/(private)/enquiries/page.tsx", "Enquiry pipeline"],
    ["src/app/admin/(private)/users/page.tsx", "Account health"],
    ["src/app/admin/(private)/messages/page.tsx", "Conversation workload"],
    ["src/app/admin/(private)/settings/page.tsx", "Property readiness"],
  ];

  for (const [path, label] of expectations) {
    const page = await source(path);
    assert.match(page, /import AdminAtAGlance from "@\/components\/admin\/AdminAtAGlance"/, path);
    assert.ok(page.includes('title="' + label + '"'), path + " should expose " + label);
    assert.match(page, /data-sola-screen="admin-/);
  }
});

test("admin workspace and route-owned pages use compact mobile gutters", async () => {
  const [shell, topbar, sidebar, ...pages] = await Promise.all([
    source("src/app/admin/admin-shell.css"),
    source("src/components/admin/AdminTopbar.tsx"),
    source("src/components/admin/AdminSidebar.tsx"),
    source("src/app/admin/(private)/bookings/page.tsx"),
    source("src/app/admin/(private)/cancellations/page.tsx"),
    source("src/app/admin/(private)/payments/page.tsx"),
    source("src/app/admin/(private)/rooms/page.tsx"),
    source("src/app/admin/(private)/housekeeping/page.tsx"),
    source("src/app/admin/(private)/gallery/page.tsx"),
    source("src/app/admin/(private)/reviews/page.tsx"),
    source("src/app/admin/(private)/enquiries/page.tsx"),
    source("src/app/admin/(private)/users/page.tsx"),
    source("src/app/admin/(private)/emails/page.tsx"),
    source("src/app/admin/(private)/messages/page.tsx"),
    source("src/app/admin/(private)/settings/page.tsx"),
    source("src/app/admin/(private)/analytics/page.tsx"),
    source("src/app/admin/(private)/audit-logs/page.tsx"),
    source("src/app/admin/(private)/visitors/page.tsx"),
    source("src/app/admin/(private)/reports/page.tsx"),
    source("src/app/admin/(private)/demo/page.tsx"),
  ]);

  assert.match(shell, /\.admin-theme \.still-admin-main\s*\{[\s\S]*?padding:\s*8px/);
  assert.match(topbar, /min-h-14[\s\S]*?px-2 py-2/);
  assert.match(sidebar, /isMobile \? "px-2\.5 py-2\.5"/);
  assert.match(sidebar, /min-h-9 items-center gap-2\.5/);
  for (const page of pages) {
    assert.match(page, /space-y-4 px-2 py-3|space-y-5 px-2 py-3/, "page should reduce mobile whitespace");
  }
});

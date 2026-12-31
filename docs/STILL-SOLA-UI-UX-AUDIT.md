# STILL / SOLA UI/UX Engineering Audit

**Baseline:** `main` after PR #26 merge  
**Implementation branch:** `codex/still-sola-complete-ui-redesign`  
**Scope:** Source-level route, shell, theme, CSS ownership, loading and responsive audit.  
**Visual verification:** Not yet performed; the working environment could not clone GitHub or launch a browser. See final section.

## Architecture

- The repository uses Next.js 16.5.1 App Router, React 19.2.8 and Tailwind CSS 4. Installed-version conventions were checked against the official Next.js 16.5.1 documentation for layouts, loading boundaries, client directives and error boundaries.
- `src/app/layout.tsx` owns root composition and imports `globals.css`, the existing `Providers`, `PublicLayoutWrapper`, analytics, hero loading context and the Styled JSX registry.
- `PublicLayoutWrapper` omits public navigation/footer on `/admin`; it should own only the public frame and shared primitives, not impose identical card, heading or radius styling across all guest routes.
- Protected admin routes use `src/app/admin/(private)/layout.tsx`, which owns the admin session/authorization gate, sidebar, topbar and workspace scroll area. Admin sign-in uses the separate `(public)` layout.
- The existing theme contract remains `html[data-theme="light|dark"]`, `localStorage["still-theme"]`, the early root bootstrap and the existing ThemeToggle synchronization. No second provider or persistence system was added.
- The Styled JSX registry is retained. A `<style jsx global>` block is still global CSS; registry support does not scope generic selectors automatically.

## Route-by-route inventory

Public routes use the root layout and public frame unless otherwise stated. The page or primary component listed owns its composition.

| URL | Route entry / primary component | Visual owner and source-level review |
|---|---|---|
| `/` | `HomePage` — `src/app/page.tsx` | Home route owns the editorial hero and sections. Check hero/video, CTA, section rhythm and mobile composition in both themes. |
| `/about` | `AboutPage` → `AboutContent` | `AboutContent` owns story chapters, timeline, highlights and CTA. Keep those compositions out of shared shell CSS. |
| `/rooms` | `RoomsPage` | Route owns filters, room grid and pagination. Its leftover generic `.page` selector was scoped to `.still-rooms-page`; verify filter scroller and cards at phone widths. |
| `/rooms/[id]` | `RoomDetailPage` → `RoomDetailContent` | Detail component owns media, amenities, 3D model, reviews and not-found/error UI. Check modal/portal layering, image ratios and long descriptions. |
| `/booking` | `BookingPage` → `BookingContent` | Booking component owns reservation form/flow; route uses a form Suspense fallback. Check validation, availability and datepicker portal theming without changing behavior. |
| `/gallery` | `GalleryPage` | Gallery route owns filters, image grid and preview. Verify image ratios, preview/dialog stacking and dark theme. |
| `/contact` | `ContactPage` | Contact route owns editorial enquiry layout and form. Check validation, submit/error/confirmation states and narrow form sizing. |
| `/login` | `LoginPage` → `LoginContent` | Login content plus shared authentication primitives own UI. Preserve session redirects, validation and password reveal. |
| `/register` | `RegisterPage` | Registration route owns form and password strength states. Verify focus, errors and mobile input widths. |
| `/forgot-password` | `ForgotPasswordPage` | Page-owned recovery form. Check confirmation/error states and preserve email recovery behavior. |
| `/reset-password` | `ResetPasswordPage` → `ResetPasswordContent` | Page-owned reset form with Suspense/form fallback. Check invalid/expired token and success states. |
| `/my-bookings` | `MyBookingsPage` | Route owns guest reservation list, filters and empty/error states. Keep booking actions and responsive list treatment route-specific. |
| `/my-bookings/[id]` | `GuestBookingDetailPage` | Route owns stay detail, price snapshot and conversation. Its generic `.page` selector was scoped to `.still-guest-booking-detail`. |
| `/my-bookings/[id]/voucher` | `BookingVoucherPage` | Voucher route owns its document and print styles. Verify print output separately from screen dark-mode presentation. |
| `/privacy` | `PrivacyPage` | Shared legal primitive with route-owned legal content. Check long section headings, lists and content measure. |
| `/terms` | `TermsPage` | Shared legal primitive with route-owned legal content. Check readable measure and mobile section wrapping. |
| `/cookie-preferences` | `CookiePreferencesPage` | Cookie route owns preference controls and persistence state. Verify checked/disabled/save states in both themes. |

Protected admin routes use the root layout plus `src/app/admin/(private)/layout.tsx`. Admin sign-in uses the root layout plus `src/app/admin/(public)/layout.tsx`.

| URL | Route entry component | Visual owner and source-level review |
|---|---|---|
| `/admin` | `AdminPage` → `AdminDashboard` | Dashboard owns KPIs, charts and activity. Page styles are anchored to `data-sola-screen="admin-dashboard"`; API loading is a data boundary. |
| `/admin/analytics` | `AnalyticsPage` | Analytics page owns charts/filters; it uses scoped Styled JSX. Verify legends, chart sizes and date range at narrow widths. |
| `/admin/audit-logs` | `AuditPage` | Owns filters and activity table. Generic `.page` selectors are scoped to `admin-audit-logs`; wide records need local table scrolling. |
| `/admin/bookings` | `AdminBookings` | Owns reservation filters/table. Selectors scoped to `admin-bookings`; verify paired date filters and action placement. |
| `/admin/bookings/[id]` | `AdminBookingDetailPage` | Owns guest/reservation/payment/message workspace. Selectors scoped to `admin-booking-detail`; detail skeleton follows a two-column record + conversation layout. |
| `/admin/cancellations` | `CancellationRequestsPage` | Owns cancellation triage/actions. Selectors scoped to `admin-cancellations`; check status and destructive confirmation states. |
| `/admin/demo` | `DemoGuidePage` | Owns the instructional composition; do not force it into a table or generic dashboard template. |
| `/admin/emails` | `EmailsPage` | Owns email activity filters/records. Selectors scoped to `admin-emails`; verify loading, provider and error states. |
| `/admin/enquiries` | `EnquiriesPage` | Owns enquiry triage/detail. Selectors scoped to `admin-enquiries`; preserve unread, empty and error states. |
| `/admin/gallery` | `AdminGallery` | Owns media grid and management actions. Selectors scoped to `admin-gallery`; verify preview/dialog and phone image ratios. |
| `/admin/housekeeping` | `HousekeepingPage` | Owns task/assignment workflow. Selectors scoped to `admin-housekeeping`; retain priority, due-date and status hierarchy. |
| `/admin/messages` | `MessagesPage` | Owns inbox/thread. Selectors scoped to `admin-messages`; verify split-pane collapse and mobile navigation back to thread. |
| `/admin/payments` | `PaymentsPage` | Owns financial filters and ledger. Selectors scoped to `admin-payments`; preserve amounts, currencies, transaction status and local horizontal scroll. |
| `/admin/reports` | `ReportsPage` | Owns report date controls, charts and exports. Selectors scoped to `admin-reports`; verify labels/export controls without changing report logic. |
| `/admin/reviews` | `ReviewModerationPage` | Owns moderation actions. Selectors scoped to `admin-reviews`; keep moderation and destructive states clear in both themes. |
| `/admin/rooms` | `AdminRooms` | Owns inventory cards and actions. Selectors scoped to `admin-rooms`; verify room status/card action density on mobile. |
| `/admin/rooms/new` | `NewRoom` | Owns create form. Selectors scoped to `admin-room-new`; preserve validation, image and save operations. |
| `/admin/rooms/[id]/edit` | `EditRoom` | Owns edit form. Selectors scoped to `admin-room-edit`; preserve upload and edit behavior. |
| `/admin/settings` | `PropertySettingsPage` | Owns settings sections and forms. Selectors scoped to `admin-settings`; preserve tabs, persistence and save/error handling. |
| `/admin/users` | `AdminUsers` | Owns guest table/actions. Selectors scoped to `admin-users`; keep wide account data inside the table scroll owner. |
| `/admin/visitors` | `VisitorsPage` | Owns session summary and session register. Selectors scoped to `admin-visitors`; skeleton now models metrics and records. |
| `/admin/login` | `AdminLoginPage` | Admin public layout; login route uses `.still-admin-auth` local styles instead of global `.page` styling. Preserve authentication and redirects. |

## Shared root causes and implemented changes

### Theme role confusion

`--st-forest-ink` intentionally aliases the active theme's primary text color. It becomes a light foreground in dark mode, so it cannot also be used as a stable dark surface behind citron text. The admin sidebar and several action components reused foreground tokens as backgrounds, flipping their contrast.

**Implemented:** stable inverse sidebar tokens; semantic primary/secondary action, input, overlay and status tokens for light/dark; sidebar, dashboard metric icons, admin modal header, topbar avatar, dashboard refresh action and legacy admin CTA mapping now use role-correct tokens. The theme bootstrap, provider and `still-theme` persistence remain unchanged.

### Global CSS ownership collisions

The old admin shell stylesheet had accumulated broad component styling and 99 `!important` declarations within 195 lines. Multiple route-level `<style jsx global>` blocks used generic `.page` selectors. The public wrapper also held a large repeated cascade for generic headings, cards, radii and buttons.

**Implemented:** admin shell is reduced to shell layout, semantic admin foundations, local scroll/sizing/accessibility and legacy utility palette translation. The public frame was reduced to shared frame/control primitives and local scrolling. Generic admin `.page` selectors now require each screen's `data-sola-screen` root. The room catalogue and guest booking detail generic leftovers were also scoped. ThemeToggle and BookingMessages now use component-scoped Styled JSX.

### Overflow and shell sizing

Fixed shell minimum heights could exceed short viewports even though the admin workspace already owns an internal scroll area. Wide tables/grids need local scrolling and child `min-width:0` rather than page-level clipping. The prior global `overflow-wrap:anywhere` could break labels unnaturally.

**Implemented:** removed conflicting admin shell minimum heights, retained the internal workspace scroll owner, kept shell-local `min-width:0`/table/dialog sizing and changed global wrapping default to `break-word`. Page-owned grids and responsive behaviors stay with the route. Responsive behavior was subsequently exercised by the CI browser suite; coverage limits are recorded below.

### Loading duplication

The original structure included a root route fallback, a private-admin `loading.tsx`, the admin session gate, page-level API skeletons and a shell-wide entrance animation even though most pages already animate their own content.

**Implemented:** deleted the redundant private-admin route skeleton boundary; the root route fallback now defers all admin routes so the protected layout keeps its shell stable and owns its single route-aware session skeleton (admin login retains its own loading screen); removed the shell-level duplicate entrance animation; added reservation-detail and visitor-specific skeleton compositions; changed AdminPageSkeleton CSS to local Styled JSX. Session authorization still gates protected content; page data skeletons remain at actual data boundaries.

## Changed shared foundations and page-owned files

- `src/app/globals.css`: stable sidebar/action/input/overlay/status roles and safer text wrapping.
- `src/app/admin/admin-shell.css`: shell-only layout, semantic mapping, local scroll and accessibility foundations.
- `src/components/PublicLayoutWrapper.tsx`: public frame/control foundations only; page compositions remain owned by routes.
- `src/components/ThemeToggle.tsx`: local component styles and removed duplicate hardcoded dark override.
- `src/components/RouteLoadingSkeleton.tsx`, `src/components/admin/AdminPageSkeleton.tsx`, `src/app/admin/(private)/layout.tsx`: public route fallback plus admin deferral to the stable private layout, tailored auth/data skeletons and no duplicate shell entrance animation. Deleted `src/app/admin/(private)/loading.tsx`.
- `src/components/admin/AdminSidebar.tsx`, `AdminTopbar.tsx`, `DashboardComponents.tsx`, `DetailModal.tsx`, `AdminDashboard.tsx`: semantic action/sidebar usage.
- `src/components/BookingMessages.tsx`: component-scoped theme-aware chat styles.
- Route-owned CSS isolation: admin audit logs, bookings/list/detail, cancellations, emails, enquiries, gallery, housekeeping, messages, payments, reports, reviews, rooms/list/new/edit, settings, users, visitors; plus public rooms and guest reservation detail.

## Browser findings from the first full CI run

The first full browser run completed with 62 passing tests and 3 failures. The failures exposed three concrete issues, all corrected on this branch:
- The admin all-routes test still targeted the removed animation wrapper (`.still-admin-main > .min-w-0`). It now checks the actual stable `.admin-reference-page` content wrapper.
- The users summary labels inherited generic paragraph wrapping from the shared global reset. The Users page now explicitly keeps short KPI labels as normal, unbroken text, matching its compact metric design.
- The public legacy cyan-700 utility was not included in the public wrapper's semantic color bridge. Teal/cyan 600 and 700 buttons now map to the Volt citron surface with Forest Ink text in both themes.

These corrections were made from the uploaded Playwright error contexts and job logs, not by suppressing the failed assertions. A second complete CI run is required to validate the fixes.

## Browser findings from the second full CI run

The next Playwright run fixed all three issues from the first run, but two public assertions then surfaced:
- The legacy cyan button bridge initially used Deep Forest (`#0E1510`) for foreground text; the approved STILL / SOLA contrast contract calls for Forest Ink (`#17211B`). The legacy Volt mapping now uses the exact Forest Ink token, and hover selectors also cover both 600 and 700 utility variants.
- The Contact page exposes an active form panel plus a hidden transition snapshot in the DOM. The smoke test now targets the visible panel rather than triggering Playwright strict-mode on both nodes. No contact form or routing behavior was changed.

The second CI run completed its screenshots and provided error-context snapshots. The final run below validated the corrections.

## Validation status and remaining work

**CI verification passed on the merged PR head.** The final successful run was [GitHub Actions run 52619661558](https://github.com/ceylivo/Zain-Serenity-single-vendor/actions/runs/52619661558), on commit `5dc03686ef51db8f866b82160f94a71ae7b8a1df`. Every workflow step completed successfully:

- Dependency installation and unit tests.
- TypeScript typecheck.
- ESLint with `--max-warnings=0`.
- Production dependency audit.
- Production build.
- Playwright runner and Chromium installation.
- Operational test index setup and isolated browser fixture seeding.
- Browser smoke, admin workflow and theme-contract tests.
- Rendered STILL / SOLA screenshot artifact upload.

**Playwright result: 65 passed (5.5 minutes), 0 failed.** The suite exercised theme preference combinations, repeated theme changes, navigation and cross-tab synchronization; public booking, room, contact, gallery, 3D viewer, 404 and consent flows; guest booking history/detail/voucher; admin workflows and route containment; and retry/error states.

### Rendered screenshot evidence

The successful workflow uploaded 312 PNG screenshots across its public, guest-booking and admin route-review suites. A representative sample was inspected manually: public home (dark/desktop), contact (light/desktop), admin dashboard (light and dark/desktop), reservations (light/320px), Users (dark/320px), rooms (light/desktop), property settings (dark/desktop), and gallery (dark/320px).

The full screenshot set is available as the `still-sola-route-review` workflow artifact. Automated screenshot capture is broad, but this should not be interpreted as a manual pixel-by-pixel visual sign-off of every route at every possible viewport.

### Verification boundaries and remaining work

The local environment could not clone GitHub because the runtime could not resolve GitHub, so local `npm ci`, `npm test`, typecheck, lint, build and browser commands were not run. Their corresponding checks were executed successfully in GitHub Actions. The screenshot suite verifies representative responsive matrices and key route groups; the exact nine-width matrix is not run against every route.

The remaining quality work is a further manual page-by-page review of all route screenshots and states, including portal-rendered datepickers/dialogs/toasts, empty/error/loading states, keyboard focus and reduced motion. No claim is made that every page has received a bespoke visual redesign in this pass: this merged work primarily repairs shared theme/style/loading architecture and isolates page-owned styling while preserving existing route compositions.

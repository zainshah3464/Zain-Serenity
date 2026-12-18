# Admin 22-Screen Redesign — Audit & Implementation Plan

**Repository:** ceylivo/Zain-Serenity-single-vendor  
**Base:** main at a639abcca906c7799b12a72a29f880e8efb9e45e  
**Working branch:** feat/admin-22-distinct-experience-redesign  
**Scope:** 22 existing admin frontend routes, including the sign-in screen.

## 1. Non-negotiable implementation guardrails

- Preserve all existing route handlers, API URLs, HTTP methods, request/response contracts, MongoDB models, authentication/authorization boundaries, booking transitions, payment-ledger semantics, email delivery records, moderation actions, and upload behavior.
- Do not invent payment-gateway processing or automatic refunds. A cancellation approval is not a refund.
- Do not convert this single-property application into a SaaS/multi-tenant product.
- Keep the existing Next.js/Node/Vercel deployment model and MIT license.
- Redesign actual React pages and their local components. Do not replace functional pages with static mockups.
- Shared foundations are limited to brand palette, typography, spacing primitives, accessibility/focus behavior, and genuinely reusable low-level controls. Page-specific composition must remain page-specific.
- Verify light and dark themes, keyboard navigation, reduced motion, empty/loading/error/success states, and mobile/tablet/desktop layouts.

## 2. Current implementation audit

The current main branch already includes PR #20 (shared admin shell) and PR #21 (page-level JSX work). PR #21 merged as a separate page-level pass and the main-branch quality workflow completed successfully. That is not sufficient proof of visual quality or of 22 genuinely differentiated experiences.

The existing `src/styles/still-sola-admin-final.css` remains a broad global layer. It styles generic `h1/h2/h3`, paragraphs, cards/panels, toolbars, buttons, links, inputs, selects, textareas, labels, tables, badges, shadows, and legacy utility color classes under the entire admin workspace. It also applies common radius, border, surface, padding and hover treatments. This broad selector strategy can flatten the visual intent of individual screens and is the first CSS conflict area to audit.

The current JSX already exposes route-specific root hooks such as `sola-page-analytics`, `sola-page-audit`, `sola-page-booking-detail`, `sola-page-cancellations`, `sola-page-emails`, `sola-page-enquiries`, `sola-page-gallery`, `sola-page-visitors` and route-level `data-sola-screen` attributes. Preserve and use these hooks for locally scoped styling.

## 3. Competitor and product research

- **Mews:** operational dashboard organized around departmental tasks, reservations, spaces, occupancy, finance and reports; reservation details separate operational status from financial/administrative information. Useful patterns: live operational context, timeline-first reservations, focused detail panels and connected workflows.
- **Cloudbeds:** dashboard emphasizes arrivals, departures, in-house activity, occupancy, availability and short-term forecasting. Useful pattern: make the daily front-desk decision set visible before deep reporting.
- **Little Hotelier:** positions calendar visibility, room/rate management, guest communication, housekeeping reports and quick payment recording as core small-property workflows. Useful pattern: keep high-frequency property tasks simple and mobile usable.
- **2026 dashboard UX research:** action/exception-led hierarchy, clear primary metrics with supporting context, progressive disclosure, purposeful data density, typography-led scanning, saved/visible filters, useful freshness states, and restrained motion. Responsive interfaces should reorganize for device context rather than merely shrink desktop layouts.

## 4. Page-by-page visual direction

| # | Route / screen | Distinct composition |
|---|---|---|
| 01 | `/admin` Dashboard | Operational command center: arrivals/departures, occupancy and revenue priorities, room-state overview, recent reservations and next actions. |
| 02 | `/admin/analytics` | Analysis workspace: large trend visualization, conversion context, acquisition/referrer and device comparisons, top-page ranking. |
| 03 | `/admin/audit-logs` | Security ledger: chronological event stream, actor/action/entity hierarchy, compact filters and pagination. |
| 04 | `/admin/bookings` | Reservation operations: search/filter command bar, status distribution, dense but readable booking register and expandable row details. |
| 05 | `/admin/bookings/[id]` | Reservation dossier: split operational summary and guest/room context, stay timeline, payment/transaction ledger and invoice action. |
| 06 | `/admin/cancellations` | Decision queue: request priority, guest/stay context, reason, explicit approve/reject controls and refund disclaimer. |
| 07 | `/admin/demo` | Guided walkthrough: editorial introduction, sequenced operational chapters, clear demo-data warning. |
| 08 | `/admin/emails` | Delivery observability: delivery-state summary, searchable message log, recipient/template diagnostics and failure detail. |
| 09 | `/admin/enquiries` | Lightweight CRM: lead queue, lifecycle filters, message context, internal notes and follow-up state. |
| 10 | `/admin/gallery` | Visual media library: prominent upload studio, category rail, masonry/media grid, caption editing and safe deletion. |
| 11 | `/admin/housekeeping` | Department board: four status lanes, room/task cards, due/assignee context and quick status changes. |
| 12 | `/admin/messages` | Messaging inbox: responsive conversation list + selected thread, identity/search context and mobile back navigation. |
| 13 | `/admin/payments` | Financial ledger: currency-separated totals, balance/refund context, transaction rows and explicit record-payment form. |
| 14 | `/admin/reports` | Reporting studio: period summary, comparative chart/table narrative, export controls and report definitions. |
| 15 | `/admin/reviews` | Moderation desk: pending queue, rating/guest context, review preview and deliberate approve/reject actions. |
| 16 | `/admin/rooms` | Inventory catalog: room imagery, availability/status, price and capacity, inventory filters and clear create/edit actions. |
| 17 | `/admin/rooms/new` | Room creation wizard: staged identity, pricing, capacity, amenities and media workflow with progress and validation. |
| 18 | `/admin/rooms/[id]/edit` | Room editor: existing room preview, editable details, amenity controls and image management. |
| 19 | `/admin/settings` | Property control center: grouped property, brand, contact, policy, schedule, tax/currency and add-on settings. |
| 20 | `/admin/users` | Guest account administration: user/role/verification summary, searchable account table and guarded destructive action. |
| 21 | `/admin/visitors` | Session explorer: visitor/session metrics, device mix, entry paths and detailed session table. |
| 22 | `/admin/login` | Secure editorial sign-in: branded split composition, focused form, clear validation and theme-aware surface. |

## 5. Responsive behavior

- **Large desktop:** use screen-specific multi-column compositions and comfortable information density; keep the content aligned to the actual task, not a universal fixed width.
- **Laptop/tablet:** collapse secondary panels, allow toolbars to wrap, preserve readable tables with intentional horizontal scroll or row cards, and avoid clipped dialogs.
- **Mobile:** use task-native layouts (cards for room inventory, stacked decision cards, bottom/slide-over forms, conversation list/thread navigation, horizontally scrollable status lanes where appropriate). Never squeeze a desktop table or multi-column form into the viewport.
- All controls need touch-friendly targets, visible focus, labels, and safe destructive confirmations.

## 6. Validation gates

1. Route inventory confirms all 22 screens are covered.
2. Static review confirms no API, mutation, authorization, or business-rule changes.
3. TypeScript, ESLint, unit tests and production build pass.
4. Playwright admin workflows cover existing read/write actions and failure handling.
5. Visual review covers all 22 screens in light and dark themes at mobile, tablet and desktop widths.
6. Check layout overflow, sticky/fixed overlap, dialog clipping, long content, empty/loading/error states and keyboard access.
7. Merge only after the implementation and evidence are reviewed; do not claim visual verification from a green build alone.

## 7. Reference research

- Mews dashboard and reservation management: https://help.mews.com/s/article/your-dashboard and https://help.mews.com/s/article/what-is-the-reservation-module-and-what-are-its-features
- Cloudbeds dashboard overview: https://myfrontdesk.cloudbeds.com/hc/en-us/articles/115000400634-Dashboard-overview
- Little Hotelier property management system: https://www.littlehotelier.com/property-management-system/
- 2026 dashboard UX patterns: https://www.thisisuntapped.com/insights/dashboard-and-digital-product-trends-for-2026 and https://uxmagic.ai/blog/dashboard-ui-trends-2026

---
This document is the implementation plan and audit baseline. It is not a claim that the redesign is complete.


## 8. Implementation progress (2026-12-18)

- Created a dedicated branch: `feat/admin-22-distinct-experience-redesign`.
- Opened draft PR #22 targeting `main`.
- Added 22 colocated CSS Modules: one for each of the 20 authenticated routes, one for the public admin login, and one for the dashboard component.
- Wired each page/component root to its own `styles.page` module class. The page components' business logic, state, API calls and handlers were not intentionally changed.
- Replaced the old `still-sola-admin-final.css` import with `admin-22-experiences.css`, which now contains shared shell tokens and responsive/accessibility foundations only. Screen-specific compositions are in the local modules.
- Checked all 22 module files for balanced CSS braces and checked all 20 private-route module imports/root bindings; login and dashboard bindings were also checked.
- The existing loading skeleton is present on data-driven private routes and the dashboard; the static demo walkthrough and new-room form do not have a data-loading state to skeletonize. Login retains its authentication-loading skeleton.
- These checks are source-level checks only. A production build, functional browser run-through, and visual QA at real viewport sizes remain outstanding. CI is not a work gate and must not interrupt the implementation/repair loop.

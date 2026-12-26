# Style ownership and page composition

The application uses page-owned styling. Avoid adding route-specific rules to the global stylesheet.

## Global foundation

`src/app/globals.css` is intentionally limited to:
- Tailwind import and shared design tokens for light and dark themes.
- Reset, typography defaults, focus visibility, reduced-motion and overflow-safe base behaviour.
- Small shared primitives that are intentionally reused across routes (`.wrap`, `.btn`, `.eyebrow`, `.pill`, etc.).

Do not add page layout, route selectors, admin styling, or page-specific responsive rules here.

## Public routes

Each public route owns its layout and visual rules through a CSS module beside the route or its primary component. Examples:
- `src/app/home.module.css` and `home-reference.css` — homepage composition.
- `src/app/rooms/rooms.module.css` — room catalogue.
- `src/components/RoomDetailContent.module.css` — room detail.
- Booking, gallery, contact, auth, guest booking, voucher, legal and cookie routes each have their own module.

Reusable UI components own their styles beside their TSX: navigation, footer, public wrapper, theme toggle, hero loader, skeletons, search bar, booking messages, review form and 3D viewer.

## Admin routes

`src/app/admin/admin-shell.css` is loaded only by the private admin layout. It owns admin theme tokens, workspace boundaries and genuinely shared admin controls.

Each admin screen keeps its own `page.module.css`. Any migrated route-specific parity rules live in that screen's `route-migration.css`, imported by that screen's page component. Do not import route migration styles from the shared admin layout.

The admin login and dashboard retain their own page/component styles.

## Theme and accessibility

Use the semantic tokens in `globals.css` and admin tokens in `admin-shell.css`; do not introduce a second palette for an individual page unless the visual design explicitly requires it. Preserve the existing `html[data-theme="dark"]` contract.

Every new interaction must retain keyboard focus visibility and respect `prefers-reduced-motion`. Avoid global `overflow-x: hidden/clip` on page roots: fix the actual overflowing child or use a local scroll container for wide data tables.

## Before adding a style

1. Identify the exact page or component that renders the element.
2. Add the rule to that page/component's own module.
3. Scope selectors to that page/component root; do not target generic tags globally.
4. Check both themes, mobile/tablet/desktop widths, focus states and reduced motion.
5. Keep API, booking, authentication and admin business logic unchanged during visual-only work.

# Style ownership and page composition

The application keeps page-owned presentation beside the page or component that renders it. Visual page styles are colocated in TSX using the app-wide Styled JSX registry; only shared foundations remain in external CSS files.

## Shared stylesheets

- `src/app/globals.css` — Tailwind import, semantic STILL / SOLA tokens, light/dark theme variables, reset, accessibility defaults, shared public primitives, plus the shared authentication and legal-page visual rules.
- `src/app/admin/admin-shell.css` — admin-only theme tokens, workspace boundaries and controls shared by the protected admin layout.

These two files are intentionally global. Do not add page-specific layout rules here.

## Page and component styles

- Each route owns its page-specific visual rules inside its `page.tsx` or the primary TSX component rendered by that page.
- Reusable UI components own their component-specific styles inside their TSX file (for example navigation, footer, skeletons, booking messages, reviews, search, room details and the 3D viewer).
- Keep route CSS beside its owning TSX. Do not add new `*.global.css`, `route-migration.css`, or one-off `*.module.css` files for page styling.
- If a style is shared by several routes, put it in the shared foundation or in the TSX component that those routes share; do not copy it into multiple pages.

The app wraps its route tree in `StyledJsxRegistry` so colocated styles render during App Router server rendering and client navigation.

## Theme and accessibility

Use the semantic tokens in `globals.css` and admin tokens in `admin-shell.css`. Preserve the existing `html[data-theme="dark"]` contract and the `still-theme` local-storage setting.

Every interaction must retain keyboard focus visibility and respect `prefers-reduced-motion`. Fix overflow at the actual component or use a local scroll container for wide data tables; avoid global `overflow-x: hidden/clip` on page roots.

## Before changing a page

1. Identify the route and the exact TSX component that renders it.
2. Keep its page structure, interactions and server/client boundary intact.
3. Add page-owned visual rules to that TSX file; add genuinely shared rules to the correct shared TSX component or shared foundation.
4. Check light and dark themes, mobile/tablet/desktop widths, focus states and reduced motion.
5. Keep API, booking, authentication and admin business logic unchanged during visual-only work.

## External component styles

Third-party stylesheets such as `react-datepicker/dist/react-datepicker.css` remain imported from the component that uses that library. They are vendor styles, not duplicated application styles.


## Cascade and migration review notes

- The Styled JSX registry ensures styles emitted by route/components are collected during App Router rendering. It does **not** scope a `<style jsx global>` selector; treat these declarations as global for ownership and collision analysis.
- `globals.css` remains the public/shared foundation and token contract. `admin-shell.css` remains the protected admin theme/shell foundation. Route geometry and component details remain with their TSX owner.
- Selector repetition alone is not proof of a duplicate. Compare declarations with the enclosing media query, theme selector, specificity and source order before merging.
- Do not remove legacy selectors or `!important` rules until all actual TSX consumers and route screenshots have been checked at mobile, tablet and desktop breakpoints in both themes.
- This engineering change does not delete CSS. The high-risk route-specific cascade remains intact pending a full selector-to-consumer inventory and visual parity run.

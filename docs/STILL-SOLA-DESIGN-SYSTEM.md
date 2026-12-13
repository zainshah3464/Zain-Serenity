# STILL / SOLA — Application design system

**Property showcase:** Zain's Serenity  
**Brand identity:** STILL  
**Visual direction:** SOLA — Editorial luxury. Digital precision.

The app design uses the approved STILL symbol and wordmark from the companion theme repository. The original logo geometry remains intact: coastal headland, detached sun and two waterlines. The app uses supplied lockups rather than recreating the mark.

## Approved palette

| Token | Hex | Application use |
|---|---:|---|
| Forest Ink | `#17211B` | Main text, buttons, wordmark |
| Warm Paper | `#F1EFE6` | Primary canvas |
| Soft Surface | `#FBFAF5` | Elevated panels |
| Paper Muted | `#E8E7DC` | Secondary surfaces |
| Volt Citron | `#D9FB62` | Primary action, sun, selected states |
| Clay Coral | `#E47A5F` | Restrained secondary accent |
| Moss Mineral | `#A8B2A4` | Supporting details |
| Muted Ink | `#58635A` | Secondary text |
| Deep Forest | `#0E1510` | Dark surfaces |
| Deep Forest 2 | `#223129` | Dark elevated surfaces |
| Line | `#D9DED3` | Borders and dividers |

The prior teal / cyan / ocean palette is not the brand system. Legacy Tailwind teal, emerald and cyan utilities are mapped onto the approved SOLA palette in `src/styles/still-sola.css`.

## Typography

- **Display:** `ui-serif, Georgia, "Iowan Old Style", "Palatino Linotype", serif`
- **Interface:** `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
- **Metadata:** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`

No external Google Fonts are needed for the main editorial display/UI system. System fonts are intentional, resilient and fast.

## Motion

- **Line reveal:** supplied animated SVG; sun, land and waterline sequence.
- **Loader:** supplied STILL loading SVG on the dark forest background.
- **Sunrise:** supplied restrained glow animation is available as an optional brand asset.
- **Interface motion:** restrained Framer Motion reveals, hover lift and state transitions.
- **Accessibility:** CSS and logo SVGs support `prefers-reduced-motion`.

The existing hero background video, timed scene copy, lazy-loading, offscreen pause, reduced-motion handling and video analytics are preserved.

## Theme behavior

A theme toggle is available in the public navbar and admin topbar. The selection is persisted in local storage and applied on the document root using `data-theme="light"` or `data-theme="dark"`. The PWA manifest uses the approved STILL icon exports and SOLA background/accent.

## Asset map

- `public/brand/still-horizontal-light.svg` — light-surface wordmark
- `public/brand/still-horizontal-reverse.svg` — dark-surface wordmark
- `public/brand/still-animated-line-horizontal.svg` — official line-reveal SVG
- `public/brand/still-animated-line-reverse.svg` — reverse line-reveal SVG
- `public/brand/still-animated-loader-horizontal.svg` and `still-animated-loader-reverse.svg` — loader variants
- `public/brand/still-animated-sunrise-horizontal.svg` — sunrise glow
- `public/brand/favicon-light.svg`, `favicon-dark.svg`, `apple-touch-icon.png`
- `public/brand/still-pwa-icon.svg`, `still-pwa-maskable.svg`, PNG PWA exports
- `src/styles/still-sola.css` — app tokens, surfaces, responsive and dark-theme rules
- `src/components/ThemeToggle.tsx` — persistent theme preference

## Page and feature boundaries

This is a single-property Node.js / Next.js application, not a multi-tenant product. The visual redesign leaves route handlers, MongoDB models, authentication, booking state transitions, availability calculations, email, offline payment ledger, messaging, moderation and admin access boundaries intact.

Admin metrics, room details, guest stories, property history, address, reviews, rates and amenities can contain fictional demo data. Replace illustrative content with verified client content before a live property launch.

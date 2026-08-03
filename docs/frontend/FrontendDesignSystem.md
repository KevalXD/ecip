# ECIP — Frontend Design System (As Implemented)

> Version: 1.0
> Status: Reflects actual code in `frontend/src`
> Last updated: alongside the landing page implementation

This document describes what is actually implemented in the codebase today. It intentionally does not describe aspirational systems — see `docs/frontend/FrontendArchitecture.md` for the roadmap items that are not yet built.

---

## 1. Design Direction

The implementation follows `01_Product_Vision.md` and `04_Design_System.md`: a calm, editorial, evidence-first interface, not a flashy AI product. Concretely, this means:

- A single dark neutral surface system dominates the UI (see §2). No light theme exists yet (see Roadmap).
- One accent color, used sparingly — for the active nav item, primary buttons, badges, and citations/highlights. It never becomes a background or a large surface.
- No glassmorphism beyond a single restrained, low-opacity translucent header (`MarketingHeader`, `Topbar`) — not used for cards or general content.
- No decorative motion. Every animation implemented has a specific purpose: entrance (reduce perceived load time / sequence information), state change (tab switch, active nav), or scroll-based reveal (progressive disclosure, per `07_User_Flows.md`).
- Confidence is represented as a horizontal bar (`ConfidenceBar`), never a gauge or speedometer, per the explicit design-system rule.

---

## 2. Color System

Defined as CSS custom properties in `src/app/globals.css`, exposed as Tailwind utilities via `@theme inline` (Tailwind v4 CSS-first config — there is no `tailwind.config.js`).

### Surfaces (neutral, dominant)
| Token | Value | Usage |
|---|---|---|
| `--color-ink` | `#0a0c10` | App/page background |
| `--color-ink-raised` | `#0e1116` | Sidebar, topbar, recessed panels (graph/transformation backgrounds) |
| `--color-surface` | `#12151b` | Card surface |
| `--color-surface-hover` | `#171b22` | Hover/interactive surface, icon chips |
| `--color-surface-active` | `#1b2029` | Pressed/selected surface |

### Borders
| Token | Value |
|---|---|
| `--color-border` | `#1d212a` |
| `--color-border-strong` | `#2a2f3a` |
| `--color-border-hairline` | `rgba(255,255,255,0.06)` |

### Foreground
| Token | Value | Usage |
|---|---|---|
| `--color-fg` | `#edeef2` | Primary text |
| `--color-fg-secondary` | `#9297a3` | Secondary text, descriptions |
| `--color-fg-tertiary` | `#5c616d` | Captions, labels, metadata, timestamps |
| `--color-fg-on-accent` | `#0a0c10` | Text on amber-filled surfaces |

### Accent (used sparingly — discovery/selection only, per design-system rule)
`--color-accent` (`#e8a33d`) plus `-hover`, `-active`, `-soft`, `-border` variants. Applied to: primary button fill, active sidebar item, accent badges, citation/confidence highlight, the single low-opacity radial glow in the hero, and the traced path in the Intelligence Graph.

### Semantic
`--color-info` (links/secondary data), `--color-success`, `--color-warning`, `--color-danger` — each with a `-soft` background variant for badges. Warning is a muted gold, not a bright/alarming yellow, per the design-system rule against bright warnings.

### Theme Strategy
Only **dark mode** is implemented. `04_Design_System.md` specifies both light and dark themes as a requirement; light mode has not been built. See Roadmap.

---

## 3. Typography

**Font families** (self-hosted via the `geist` npm package — not `next/font/google` — so builds don't depend on network access to Google Fonts):
- `--font-geist-sans` — UI and body text, all headings
- `--font-geist-mono` — timestamps, identifiers, confidence percentages, source metadata (per the design-system's monospace usage rule)
- Editorial/serif accent: a **system serif stack** (`ui-serif, Georgia, "Times New Roman", serif`) via the `.text-editorial` utility class — used sparingly for a single italic emphasis word in the previous hero draft. No licensed serif webfont is installed; if a specific brand serif is chosen later, it should replace this stack via `next/font/local`.

**Utility classes** (defined in `globals.css`, not Tailwind's default type scale):
`text-display-1`, `text-display-2`, `text-heading-1/2/3`, `text-body-lg`, `text-body`, `text-body-sm`, `text-caption`, `text-label` (uppercase, tracked, tertiary color — used for eyebrows/section labels), `text-mono`, `text-editorial`.

Headings use tightened letter-spacing (`-0.015em` to `-0.03em`) as font size increases, consistent with an editorial/compact heading style rather than a decorative one.

---

## 4. Spacing & Layout

- Spacing uses Tailwind's default 4px-based scale directly (`gap-2`, `px-4`, `py-14`, etc.) — no custom spacing scale was introduced, per the engineering principle against arbitrary/custom spacing values.
- `Container` (`src/components/ui/container.tsx`): centers content, `max-w-[1200px]`, responsive horizontal padding (`px-6` / `lg:px-10`).
- `Section` (`src/components/ui/section.tsx`): enforces vertical rhythm (`py-10 lg:py-14`) between stacked page sections; `SectionHeader` standardizes the eyebrow/title/description/action pattern used at the top of every section.
- Landing page sections are separated by a single `border-b border-border` hairline rather than heavy visual dividers — consistent with "whitespace separates concepts rather than decorates pages."

---

## 5. Elevation & Radius

| Token | Usage |
|---|---|
| `--shadow-xs` / `-sm` | Default card elevation |
| `--shadow-md` | Hero card, elevated panels |
| `--shadow-lg` | Reserved for modals/popovers (not yet built) |
| `--shadow-glow-accent` | Reserved accent focus/emphasis treatment (not yet applied anywhere — candidate for removal or first real use) |
| `--shadow-focus` | Applied globally via `:focus-visible` — the only mandatory shadow, for accessibility |

Radius: `--radius-sm` (6px) through `--radius-xl` (20px), plus `-full`. Cards and buttons use `sm`/`md`; nothing in the current implementation uses `xl`.

---

## 6. Motion Principles (as implemented)

All motion is Framer Motion, centralized in `src/components/motion/variants.ts`:

- **Easing**: a single custom cubic-bezier (`[0.16, 1, 0.3, 1]`, "ease-out-expo") is used everywhere — no bounce, no spring, per the explicit rule against bounce/rotation/exaggerated effects.
- **`fadeIn` / `fadeInUp`**: entrance for individual elements.
- **`staggerContainer` / `staggerItem`**: staggered entrance for grouped children (nav items, hero summary card rows).
- **`pageTransition`**: route-level fade + 8px rise/fall, wired through `PageTransition` (used only inside the `(product)` AppShell — the marketing route does not re-trigger a page transition on internal anchor navigation).
- **`hoverLift`**: minimal hover treatment (2px lift, 1.005 scale) — deliberately subtle, not a dramatic hover effect.
- **`scaleIn`**: reserved for future modals/popovers/dropdowns (not yet used).
- **`Reveal`**: scroll-into-view fade+rise, used throughout the landing page for progressive disclosure — this is the primary mechanism satisfying "progressive reveal" from the design system.
- **Intelligence Graph**: edges animate in with `pathLength` on scroll-into-view, nodes fade+rise with a small stagger — motion here communicates structure being assembled, not decoration.

Reduced-motion is respected globally via a `prefers-reduced-motion` media query in `globals.css` that collapses all animation/transition durations to near-zero.

---

## 7. Component Philosophy (as implemented)

Foundation (`components/ui`): `Button`, `Card` (+ Header/Title/Description/Content/Footer), `Badge`, `GlassPanel`, `Container`, `Section`/`SectionHeader`, `LoadingState` (+ `Skeleton`), `EmptyState`, `ConfidenceBar`.

- `Button` uses `class-variance-authority` for variants (`primary`, `secondary`, `ghost`, `outline`, `danger`, `link`) and sizes — flat, restrained, no gradients on secondary/ghost/outline per the "restrained, flat, subtle" button guidance. Primary uses the accent fill.
- `Card` is intentionally plain (border + flat surface color), not a floating shadow-heavy card — cards should "feel integrated into the workspace."
- `GlassPanel` exists but is used only for the sticky topbar/header background, exactly matching the design system's caution against overusing glassmorphism.
- `EmptyState` requires a title and supports an optional description and action, matching the rule that empty states must explain condition + next action.
- `ConfidenceBar` is a horizontal percentage bar — the only confidence representation in the codebase; gauges/speedometers were deliberately not built.

---

## 8. Iconography

`lucide-react` exclusively. Icons are always paired with a text label (nav items, capability rows, buttons) — never used as the sole communicator of meaning, per the accessibility/iconography rule. Default stroke width is `1.75` for a lighter, less "bold icon font" feel appropriate to a calm interface.

---

## 9. Explicit Boundaries Respected

The following were deliberately avoided, matching `04_Design_System.md`'s rejected-patterns list: neon accents, excessive/decorative gradients (only one low-opacity radial glow exists, in the hero), particle effects, floating oversized hero illustrations, infinite background animation, chat-first UI, and generic stat-heavy analytics dashboards.

---

## 10. Known Gaps / Not Yet Implemented

- **Light theme** is specified in the design system but not built; only dark mode exists.
- **Forms** (Input component, validation states) are not yet built — no form exists in the app yet.
- **Modals / drawers / tooltips** are not yet built (`GlassPanel` and `scaleIn` are the only pieces in place that anticipate them).
- A licensed/brand serif for `.text-editorial` has not been selected — currently a system serif fallback.

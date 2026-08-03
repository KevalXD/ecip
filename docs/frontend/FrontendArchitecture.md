# ECIP — Frontend Architecture (As Implemented)

> Version: 1.0
> Status: Reflects actual code in `frontend/src`

This document describes the architecture that actually exists today, and notes where it deliberately diverges from `05_Frontend_Engineering.md`'s prescribed structure, with reasoning. It is not a description of the full target architecture — see §7 for what's intentionally deferred.

---

## 1. Stack

- Next.js 16 (App Router, Turbopack)
- React 19
- TypeScript (strict mode, no `tailwind.config.js` — Tailwind v4 CSS-first theme in `globals.css`)
- Framer Motion (animation)
- `class-variance-authority` + `clsx` + `tailwind-merge` (variant styling, the `cn()` helper)
- `lucide-react` (icons)
- `geist` (self-hosted fonts — see Design System doc §3)

No backend/data-fetching library (React Query, SWR, etc.) is installed yet — there is no live data fetching in the app at all yet (see §6).

---

## 2. Folder Structure (actual)

```
src/
├── app/
│   ├── layout.tsx                 # Root layout: html/body, fonts, metadata only
│   ├── globals.css                # Design tokens + typography utilities
│   ├── (marketing)/
│   │   ├── layout.tsx             # Marketing header + footer, no sidebar
│   │   └── page.tsx               # "/" — landing/storytelling page
│   └── (product)/
│       ├── layout.tsx             # Wraps AppShell (sidebar + topbar)
│       ├── dashboard/page.tsx
│       ├── business-objects/page.tsx
│       ├── artifacts/page.tsx
│       ├── knowledge-graph/page.tsx
│       └── insights/page.tsx
├── components/
│   ├── ui/            # Foundation primitives (Level 1/2 in Component Catalog terms)
│   ├── layout/         # Sidebar, Topbar, MobileNav, AppShell, MarketingHeader/Footer
│   ├── motion/         # Framer Motion variants + reusable motion wrappers
│   ├── graph/          # IntelligenceGraph visualization (mock data today)
│   └── sections/       # Landing-page-specific composite sections
├── hooks/              # useMediaQuery, useMobile
├── lib/                # cn(), nav constants, graph mock data
```

### Deviation from `05_Frontend_Engineering.md`'s prescribed structure

The engineering doc specifies `features/`, `layouts/`, `pages/`, `routes/`, `services/`, `store/`, `types/`, `utils/` as top-level directories. The current codebase does not have these yet, for a concrete reason: **there is no feature with real business logic, server state, or a service layer implemented yet** — every route is either a marketing page or a UI placeholder (`EmptyState`) with a comment pointing at the backend endpoint it will eventually call. Introducing `features/`, `services/`, and `store/` before there is a feature to put in them would be speculative scaffolding.

The recommended path (see §7) is to introduce these directories at the point the first real feature (e.g. Business Objects listing wired to the API) is built, and to move `sections/` and `graph/` under `components/` as-is since they are presentational, not feature/business-logic modules.

`components/motion/` serves the role the engineering doc calls "animations" — kept as `motion` for internal consistency since it was the name established in the foundation session; renaming has no functional benefit and the engineering doc itself prioritizes consistency over novelty.

---

## 3. Routing

App Router route groups are used to give two very different chrome treatments without duplicating layout code or leaking one into the other:

- **`(marketing)`** — public storytelling surface. Currently just `/`. Uses `MarketingHeader` (logo + anchor nav + "Open Workspace" CTA) and `MarketingFooter`. No sidebar.
- **`(product)`** — the internal workspace. `/dashboard`, `/business-objects`, `/artifacts`, `/knowledge-graph`, `/insights`. Wrapped in `AppShell` (persistent `Sidebar` + `Topbar`, mobile drawer nav, and `PageTransition`).

This matches `05_Frontend_Engineering.md`'s instruction to avoid deeply nested routing, and mirrors the "routes represent user goals" principle: a visitor's goal at `/` is to understand the product; a user's goal inside `/dashboard` etc. is to investigate.

Route-level page transitions (`PageTransition`) only wrap the `(product)` group — the marketing page uses in-page scroll and anchor links (`#transformation`, `#capabilities`), not route navigation, so a page-level transition there would be meaningless.

---

## 4. Component Architecture

Matches the Component Catalog's Level 1–4 classification conceptually, mapped onto folders:

- **Level 1 (Foundation)** → `components/ui`
- **Level 2 (Layout)** → `components/layout`
- **Level 3 (Information)** → not yet implemented as a dedicated tier (Timeline, Evidence Card, Decision Card, Recommendation Card, Contradiction Card, Confidence Indicator, Citation from the Component Catalog do not exist as reusable components yet). Today, the small illustrative visuals inside `components/sections/capability-visuals.tsx` are one-off, landing-page-only stand-ins for what will become real Level 3 components once wired to data.
- **Level 4 (Feature)** → not yet implemented (Context Workspace, Investigation Flow, Search Experience, Evidence Viewer are all future work).

**Important consequence for the next session:** several Level 3 components should be promoted out of `capability-visuals.tsx` into real, reusable `components/ui` (or a new `components/information`) modules — e.g. a generalized `ConfidenceBar`-based `EvidenceCard`, `ContradictionCard`, and `RecommendationCard` — before they're used anywhere with real data, so the landing page's illustrative visuals and the real product UI share one implementation.

---

## 5. State Management

No global state library is installed. Every piece of state in the app today is local component state (`useState` for the transformation section's Before/After toggle, mobile nav open/close). This matches the engineering doc's stated priority order (local → feature → URL → global) — nothing yet warrants anything beyond local state.

---

## 6. Data Fetching

**None implemented yet.** Every product route (`dashboard`, `business-objects`, `artifacts`, `knowledge-graph`, `insights`) renders a static `EmptyState` with a code comment noting which backend endpoint it will eventually call. The Intelligence Graph on the landing page uses typed mock data (`src/lib/graph-data.ts`) whose shape mirrors the eventual `BusinessObject → Relationship → Artifact → Insight` API contract specifically so the visualization component doesn't need to change when real data is introduced — only the data source does.

This is a deliberate, explicit gap, not an oversight: building a `services/` layer, loading/error/partial states, and caching before there's a real endpoint to call would be speculative.

---

## 7. Roadmap / Next Session

In priority order:

1. **API client layer** (`lib/api/` or `services/`): fetch wrapper, typed request/response models, error normalization (network/auth/validation/server/unknown per the engineering doc).
2. **Wire Business Objects + Artifacts pages** to the real endpoints (list, create, detail) — the only two entities the backend currently exposes.
3. **Promote Level 3 information components** (Evidence Card, Confidence Indicator usage, Recommendation Card, Contradiction Card) out of the landing-page-only mockups into shared, reusable components.
4. **Command palette** — the ⌘K trigger exists in `Topbar` but is not wired to any functionality.
5. **Light theme** — specified in the design system, not yet built.
6. **Forms** — `Input` primitive and validation patterns don't exist yet; needed once Business Object / Artifact creation is built.
7. Introduce `features/`, `services/`, `store/` top-level directories at the point the first real feature needs them, per §2.

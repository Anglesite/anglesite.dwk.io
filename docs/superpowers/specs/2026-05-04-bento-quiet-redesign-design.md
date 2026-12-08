# Site redesign — Bento Quiet from freedesignmd.com

**Date:** 2026-05-04
**Branch:** `homepage-revamp`
**Source design system:** [Bento Quiet](https://freedesignmd.com/pattern/bento-quiet)

## Goal

Redesign anglesite.dwk.io to use the Bento Quiet design system from freedesignmd.com. The site already promises visitors that Anglesite will "pull a starting point from freedesignmd.com's curated design library and tailor it to fit" — running the site itself on a freedesignmd.com system makes the homepage a live demonstration of that promise.

Site-wide token swap with a homepage layout rebuild around the bento grid. Other pages inherit the new tokens (typography, colors, spacing) without layout changes.

## Non-goals

- Rewriting page copy (beyond the homepage's feature-card grouping into Build / Grow / Trust)
- Changing existing components (`BookingWidget`, `BuyButton`, payment widgets)
- Modifying `KioskLayout` or `ImmersiveLayout` — those are separate visual systems for `/menu` and `/lab` pages
- Changing IndieWeb microformats, Astro build, Cloudflare deploy, or security scans
- Replacing the existing Lucide icon set
- Editing blog post content or the releases timeline

## Design system

### Color tokens (pure swap — no warm/amber accent survives)

| Token | Old value | New value | Role |
|---|---|---|---|
| `--color-text` | `#1c1917` | `#1a1d24` | Ink (headings, body) |
| `--color-bg` | `#faf8f5` | `#f4f3ef` | Page surface |
| `--color-primary` | `#0d9488` | `#3552d4` | Single accent (CTAs, links, logo middle stroke) |
| `--color-accent` | `#d97706` | *removed entirely* | — |
| `--color-muted` | `#78716c` | `#6b6f78` | Metadata, secondary text |
| `--color-surface` | `#f5f0eb` | `#ffffff` | Card / module fill |
| `--color-border` | `#e7e5e4` | `#dcdad4` | Hairline borders |

The accent color is reserved for CTAs, links, and one note in the logo. It does NOT appear on icons, headings, navigation active state, or card chrome. Active nav state uses ink color, not accent.

### Typography

Self-hosted via npm packages — no third-party CDN, in line with the site's "no external runtime dependencies" rule.

- `@fontsource-variable/plus-jakarta-sans` — display + body
- `@fontsource-variable/jetbrains-mono` — metadata, eyebrows, monospace inline

CSS variable updates:

```css
--font-heading: "Plus Jakarta Sans Variable", system-ui, -apple-system, sans-serif;
--font-body: "Plus Jakarta Sans Variable", system-ui, -apple-system, sans-serif;
--font-mono: "JetBrains Mono Variable", ui-monospace, "SF Mono", Menlo, monospace;
```

Type scale (replaces current 1.25 ratio):

| Role | Size | Weight | Leading | Tracking | Notes |
|---|---|---|---|---|---|
| Hero (H1) | `clamp(2rem, 3.5vw, 2.875rem)` | 600 | 1.08 | -0.025em | Hero only |
| H2 | `1.75rem` | 600 | 1.15 | -0.02em | Section headings |
| H3 | `1.25rem` | 600 | 1.25 | -0.015em | Card / module headings |
| Body | `0.9375rem` | 400 | 1.6 | — | Was `1rem` |
| Eyebrow | `0.6875rem` | 600 | — | 0.14em | Uppercase, in mono, in `--color-muted` |
| Mono inline | `0.875rem` | 500 | — | — | For numbered steps, code, metadata |

All headings drop to weight **600** (current default 700). This is a key visual signature of Bento Quiet — confident but not heavy.

Font loading strategy:

- `font-display: swap` on `@font-face` declarations
- Preload the most critical weight (400 + 600 variable axes) via `<link rel="preload">` in `BaseLayout.astro`
- Subset to Latin (default for `@fontsource`)

### Spacing & layout

```css
--max-width: 1280px;        /* was 56rem (~896px) */
--page-padding: 80px;       /* desktop */
--page-padding-mobile: 24px;
--section-padding: 80px;    /* top/bottom, was 64px */
--module-gutter: 16px;      /* base, can grow to 24px */
```

### Radius scale

```css
--radius-sm: 8px;
--radius-md: 16px;          /* default for modules */
--radius-lg: 24px;
--radius-pill: 999px;       /* CTAs */
```

### Shadow tokens

Bento Quiet does not use elevation. All depth comes from hairlines and surface contrast.

```css
--shadow-sm: none;
--shadow-md: none;
```

Shadow tokens are kept in the file (other layouts may reference them) but set to `none`.

### Buttons

| Variant | Background | Text | Border | Padding | Radius | Weight |
|---|---|---|---|---|---|---|
| Primary | `--color-primary` | white | none | `11px 22px` | `--radius-pill` | 600 |
| Secondary | `--color-surface` | `--color-text` | `1px solid --color-border` | `11px 22px` | `--radius-pill` | 600 |

Hover: `opacity: 0.9`. Focus-visible: `2px outline` in accent color, `2px` offset.

## Logo update (`BaseLayout.astro`)

Current:

- Outer angle strokes: `--color-primary` (was teal)
- Middle vertical stroke: `--color-accent` (amber)

New:

- Outer angle strokes: `--color-text` (ink)
- Middle vertical stroke: `--color-primary` (indigo)

Net effect: monochrome ink mark with one indigo note. Same SVG geometry, only stroke colors change.

## Header / nav

- Hairline bottom border in `--color-border`
- Site name: Plus Jakarta Sans, weight 700, `1.5rem`, ink color
- Nav links: `--color-muted`, weight 500
- Active page (`aria-current="page"`): ink color (NOT accent — accent is reserved for CTAs and links)
- GitHub link: small mono eyebrow treatment so it visually flags as off-site without using color

## Homepage layout (`src/pages/index.astro`)

Bento grid: 12 columns, gutters `16–24px`, modules span only **4, 6, 8, or 12 columns**. Every module shares: white surface, `1px solid --color-border` hairline, `--radius-md` (16px) corners, `28px` internal padding. Variation comes only from module size and content — never from styling.

### Section structure

| Section | Layout |
|---|---|
| **Hero** | One 12-col bare section (no card chrome — sits directly on page surface), **left-aligned** (Bento Quiet's hero is asymmetric, not centered). Eyebrow `AI WEBMASTER` / H1 / lede / primary CTA. Lede max-width `36rem`. |
| **How I work** | Eyebrow `PROCESS`. Three 4-col modules numbered 01 / 02 / 03 in JetBrains Mono. |
| **What I can do** | Three sub-bentos with eyebrow labels. See breakdown below. |
| **Who I'm for** | Eyebrow `AUDIENCE`. Three 4-col modules — owners / indie-web / developers. |
| **CTA** | One 12-col module with `--color-text` ink background and white text (single inverted moment per page — establishes a visual close). Center-aligned content. "Ready to build?" + primary CTA (white pill on ink) + creator credit in mono eyebrow style. |

### "What I can do" sub-bentos

The current 18 feature cards regroup into three labeled bentos. Eyebrow labels use the eyebrow type style above.

**Build** (7 cards)

- Row 1: 8-col Real website (Astro) / 4-col Free to run (Cloudflare Pages)
- Row 2: 4-col Blog publishing / 4-col Indie web / 4-col 56 site types
- Row 3: 6-col Import old site / 6-col Handle your domain

**Grow** (5 cards)

- Row 1: 8-col Help people find you (SEO / structured data) / 4-col Never miss a lead (contact form)
- Row 2: 4-col Analytics / 4-col Newsletters / 4-col Integrations

**Trust** (6 cards + sustainability stats absorbed)

- Row 1: 12-col stat band — sustainability numbers (85% / 86% / 90%) inline as mono numerals with labels, plus a `→ READ THE METHODOLOGY` mono eyebrow link
- Row 2: 4-col Secure / 4-col Maintenance-free / 4-col Ownership
- Row 3: 6-col Open source / 6-col Ask me anything
- Row 4: 12-col Privacy — wide closing module that uses the extra width to spell out the cookieless / no-tracking / no-third-party-JS pitch

**Card-count check:** Build (7) + Grow (5) + Trust (6) = 18 cards, matching the current homepage. Every existing card is preserved and assigned to exactly one group.

**Why this grouping:** the eyebrow labels double as soft information architecture. Visitors can scan "Build / Grow / Trust" without reading all 18 cards. The sustainability section folding into Trust removes a redundant centered-stats moment and lets the carbon numbers do work *as part of* the trust story.

### Responsive behavior

The 12-column bento grid uses CSS Grid with `grid-template-columns: repeat(12, 1fr)` and column-span utility classes (`.col-4`, `.col-6`, `.col-8`, `.col-12`).

Breakpoints:

- **`>= 1024px`** — full 12-col grid, modules span their assigned widths
- **`768–1023px`** — 8-col grid; `.col-4` stays 4, `.col-6` becomes 8, `.col-8` becomes 8, `.col-12` stays 12. Two-column rhythm preserved.
- **`< 768px`** — single-column stack; every module spans full width. Page padding drops to `24px`.

Section padding scales: `80px` desktop → `56px` tablet → `40px` mobile.

### Card icons

- Lucide SVG set unchanged (same icons, same paths)
- Stroke color: `--color-text` (was `--color-primary`) — accent is reserved
- Position: own line above the card heading (was inline with `vertical-align: -0.125em`)
- Size: `1.5rem × 1.5rem` on its own line (was `1em` inline)

This gives cards a clearer Icon → Heading → Body rhythm and matches Bento Quiet's "calm" feel.

## Other pages

`about`, `documentation`, `getting-started`, `releases`, `blog`, `accessibility`, `sustainability`, `astro`, `cloudflare`, `structured-data`, `contact-forms`, `indie-web`, `blog-publishing`, `export`, `website-types`, `404` — all inherit new global tokens automatically. New fonts, colors, spacing apply. No layout changes. Existing prose structure (timelines, sections, lists) stays as-is.

The `.card` class gets the new white-on-page-surface treatment everywhere it appears.

## Out-of-scope layouts

`KioskLayout` (`/menu` pages) and `ImmersiveLayout` (used by `/lab/*`) have their own CSS files (`kiosk.css`, `immersive.css`, `menu.css`) and intentionally diverge from the main site visual system. They are not modified by this redesign.

## Verification gates

Before claiming complete:

1. `npm run build` exits 0
2. `npx astro check` exits 0
3. Visual smoke test on `index.astro` at viewport widths 320, 768, 1024, 1440
4. `prefers-reduced-motion` and print styles render correctly (existing rules preserved)
5. Font preload + `font-display: swap` confirmed via DevTools Network panel — fonts must not block first paint
6. Lighthouse run on the built homepage — LCP under 2.5s, CLS under 0.1
7. Existing `npm run predeploy` security scans pass

## File-level changes (high-level inventory, not an implementation plan)

- `src/styles/global.css` — token swap, type scale, button restyling, card icon repositioning, hero/section/feature-grid rules updated
- `src/layouts/BaseLayout.astro` — font preloads, logo SVG stroke colors, eyebrow class for GitHub nav link
- `src/pages/index.astro` — full bento layout rewrite with three sub-bentos, sustainability stats absorbed into Trust
- `package.json` — add `@fontsource-variable/plus-jakarta-sans` and `@fontsource-variable/jetbrains-mono`
- `docs/brand.md` — update colors, fonts, accent rules
- `docs/architecture.md` — update homepage section list (sustainability stats no longer standalone)
- `docs/design-system.md` — update type scale, spacing scale, color tokens

## Risks and mitigations

- **Risk:** Font loading regresses LCP. **Mitigation:** preload variable fonts (only the axes used), `font-display: swap`, fall back to `system-ui`.
- **Risk:** 18 feature cards regrouped into Build/Grow/Trust loses some content. **Mitigation:** every existing card is preserved; only the section header changes. The "ask me anytime" + "open source" cards live in Trust and get 6-col spans (more visual weight, not less).
- **Risk:** The accent-only-for-CTAs rule means the active nav link stops being teal — could feel less "active." **Mitigation:** active nav uses ink (full contrast) while non-active is muted; the contrast carries the active state without color.
- **Risk:** Removing the standalone sustainability section reduces the moment of "wow, real carbon savings." **Mitigation:** stats become a 12-col band in Trust — same numbers, same methodology link, but tied to the trust narrative.

## Success criteria

- Site visually reads as a Bento Quiet system (white modules on warm-off-white page, hairline borders, single indigo accent, Plus Jakarta Sans throughout)
- Homepage demonstrates a real bento layout (varied module spans, not a uniform tile grid)
- All current homepage content survives the redesign (no copy lost, no links removed)
- Build, type-check, and security scans pass
- Site-wide consistency — navigating from homepage to any other page does not produce a visual regression

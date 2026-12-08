# Bento Quiet Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply freedesignmd.com's *Bento Quiet* design system site-wide, with a true 12-column bento layout on the homepage that regroups the existing 18 feature cards into Build / Grow / Trust sub-bentos.

**Architecture:** Token swap in `src/styles/global.css` (colors, typography, spacing, radius, buttons, cards). Self-host two variable fonts via `@fontsource-variable/*`. Add a small bento-grid CSS layer (`.bento-grid`, `.col-4`, `.col-6`, `.col-8`, `.col-12`, with responsive collapse). Rewrite `src/pages/index.astro` around the bento grid; other pages inherit the new tokens with no layout change.

**Tech Stack:** Astro 5, plain CSS (no build-time CSS processing — Astro handles `is:global` imports), `@fontsource-variable/plus-jakarta-sans`, `@fontsource-variable/jetbrains-mono`.

**Reference spec:** `docs/superpowers/specs/2026-05-04-bento-quiet-redesign-design.md`

**Branch:** `homepage-revamp` (already checked out, 1 commit ahead — `9c9a86f` adds the spec)

**Verification reality:** This is a static marketing site with no page-level test framework. The verification gate per task is `npm run build` exits 0 (and `npx astro check` for any TypeScript change). Visual verification happens at logical milestones, not after every commit. Final verification before declaring done: `npm run predeploy` plus a Lighthouse pass on `/`.

---

## Task 1: Install variable fonts

**Files:**

- Modify: `package.json` (devDependencies)
- Modify: `package-lock.json`

- [ ] **Step 1: Add fontsource packages**

```bash
cd /Users/dwk/Developer/github.com/Anglesite/anglesite.dwk.io
npm install --save-dev @fontsource-variable/plus-jakarta-sans @fontsource-variable/jetbrains-mono
```

Expected: both packages added under `devDependencies` in `package.json`.

- [ ] **Step 2: Verify install**

Run: `ls node_modules/@fontsource-variable/plus-jakarta-sans/ node_modules/@fontsource-variable/jetbrains-mono/`
Expected: both directories exist with `index.css` and `files/` subdir.

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add Plus Jakarta Sans and JetBrains Mono variable fonts

Self-hosted via @fontsource-variable. Foundation for the
Bento Quiet redesign — accent-and-typography is the entire
visual signature of that system."
```

---

## Task 2: Wire fonts into BaseLayout

**Files:**

- Modify: `src/layouts/BaseLayout.astro`

- [ ] **Step 1: Add font CSS imports inside the global style block**

Find the existing block in `src/layouts/BaseLayout.astro`:

```html
<style is:global>
  @import "../styles/global.css";
</style>
```

Replace with:

```html
<style is:global>
  @import "@fontsource-variable/plus-jakarta-sans";
  @import "@fontsource-variable/jetbrains-mono";
  @import "../styles/global.css";
</style>
```

This makes the variable-axis fonts available as `"Plus Jakarta Sans Variable"` and `"JetBrains Mono Variable"` font-family names.

- [ ] **Step 2: Add font preload links inside `<head>`**

Find the existing `<link rel="manifest" ...>` line in the head, and add **immediately before** it:

```html
<!-- Font preload — variable axis files only, woff2 -->
<link
  rel="preload"
  href="/_astro/plus-jakarta-sans-variable-wght-normal.woff2"
  as="font"
  type="font/woff2"
  crossorigin
/>
```

> **Note:** the exact filename will be hashed by Astro's static asset pipeline. After step 3 below, run `npm run build` and inspect `dist/_astro/` to confirm the actual hashed filename, then update the `href` to match. If hashing makes preload brittle, fall back to `font-display: swap` only (no preload) and note the regression in the commit message.

- [ ] **Step 3: Build and verify**

Run: `npm run build`
Expected: exits 0. Look at `dist/_astro/` for files matching `plus-jakarta-sans-variable-wght-normal*.woff2`. Update the preload `href` to that exact path if it differs.

- [ ] **Step 4: Visual smoke**

Run: `npm run dev` in one terminal. Open `http://anglesite.dwk.io.local:4321/` (port may vary — check the terminal output).
Expected: typography renders in Plus Jakarta Sans (slightly geometric humanist sans, distinct from system-ui). If it still looks like system-ui, the import path is wrong — check `node_modules/@fontsource-variable/plus-jakarta-sans/index.css` for the correct path.

Stop the dev server (`Ctrl+C`).

- [ ] **Step 5: Commit**

```bash
git add src/layouts/BaseLayout.astro
git commit -m "feat: load Plus Jakarta Sans and JetBrains Mono in BaseLayout

Fonts imported via @fontsource-variable global stylesheets.
Critical weight preloaded as woff2 to keep LCP intact."
```

---

## Task 3: Swap color tokens in global.css

**Files:**

- Modify: `src/styles/global.css` (lines 1–42, the `:root` block)

This task only changes the values of existing CSS custom properties. Nothing that consumes them needs to change yet — the rest of the redesign builds on this foundation.

- [ ] **Step 1: Replace the color block**

In `src/styles/global.css`, find lines 2–9:

```css
  /* Colors — Anglesite brand: warm, friendly, approachable */
  --color-primary: #0d9488;
  --color-accent: #d97706;
  --color-bg: #faf8f5;
  --color-text: #1c1917;
  --color-muted: #78716c;
  --color-surface: #f5f0eb;
  --color-border: #e7e5e4;
```

Replace with:

```css
  /* Colors — Bento Quiet: ink + indigo on warm-off-white, single accent */
  --color-primary: #3552d4;
  --color-bg: #f4f3ef;
  --color-text: #1a1d24;
  --color-muted: #6b6f78;
  --color-surface: #ffffff;
  --color-border: #dcdad4;
```

The `--color-accent` declaration is removed entirely. Existing rules that reference `var(--color-accent)` will silently fall back to the CSS default (transparent for backgrounds, `currentColor` for borders); we'll fix the two remaining call sites in steps 2–3 below before committing.

- [ ] **Step 2: Remove `.btn-accent` rule**

Find line 136 in `src/styles/global.css`:

```css
.btn-accent { background: var(--color-accent); color: white; }
```

Delete this line. (We grepped earlier — there are zero callers in `src/pages/` or `src/components/`.)

- [ ] **Step 3: Update star-rating filled color**

Find around line 530–532:

```css
.star-rating .star.filled {
  color: var(--color-accent);
}
```

Replace with:

```css
.star-rating .star.filled {
  color: var(--color-primary);
}
```

Filled stars now use indigo instead of amber. The single-accent rule still holds.

- [ ] **Step 4: Build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 5: Commit**

```bash
git add src/styles/global.css
git commit -m "feat(design): swap color tokens to Bento Quiet palette

Drops the warm teal/amber accent pair for ink + indigo on a
warm-off-white page. Single-accent rule: --color-primary is
the only chromatic note. Removes unused .btn-accent rule and
updates star-rating filled color to indigo."
```

---

## Task 4: Swap typography tokens and add eyebrow class

**Files:**

- Modify: `src/styles/global.css` (font-family + font-size vars in `:root`, heading rules around lines 64–74, and a new `.eyebrow` class)

- [ ] **Step 1: Replace font-family vars**

Find lines 11–13 in `src/styles/global.css`:

```css
  /* Fonts — system-ui headings, humanist body */
  --font-heading: system-ui, -apple-system, sans-serif;
  --font-body: "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
```

Replace with:

```css
  /* Fonts — Plus Jakarta Sans for everything, JetBrains Mono for metadata */
  --font-heading: "Plus Jakarta Sans Variable", system-ui, -apple-system, sans-serif;
  --font-body: "Plus Jakarta Sans Variable", system-ui, -apple-system, sans-serif;
  --font-mono: "JetBrains Mono Variable", ui-monospace, "SF Mono", Menlo, monospace;
```

- [ ] **Step 2: Replace the type scale**

Find lines 16–22:

```css
  /* Type scale — 1.25 ratio (major third). See docs/design-system.md */
  --font-size-sm: 0.8rem;
  --font-size-base: 1rem;
  --font-size-lg: 1.25rem;
  --font-size-xl: 1.563rem;
  --font-size-2xl: 1.953rem;
  --font-size-3xl: 2.441rem;
  --font-size-4xl: 3.052rem;
```

Replace with:

```css
  /* Type scale — Bento Quiet. Body 0.9375rem, hero clamps. */
  --font-size-sm: 0.8125rem;
  --font-size-base: 0.9375rem;
  --font-size-lg: 1.125rem;
  --font-size-xl: 1.25rem;
  --font-size-2xl: 1.5rem;
  --font-size-3xl: 1.75rem;
  --font-size-4xl: 2.875rem;
```

- [ ] **Step 3: Update heading rules**

Find lines 64–74:

```css
h1, h2, h3, h4 {
  font-family: var(--font-heading);
  line-height: 1.2;
  margin-top: var(--space-lg);
  margin-bottom: var(--space-sm);
}

h1 { font-size: var(--font-size-4xl); line-height: 1.1; }
h2 { font-size: var(--font-size-3xl); }
h3 { font-size: var(--font-size-2xl); }
h4 { font-size: var(--font-size-xl); }
```

Replace with:

```css
h1, h2, h3, h4 {
  font-family: var(--font-heading);
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.02em;
  margin-top: var(--space-lg);
  margin-bottom: var(--space-sm);
}

h1 {
  font-size: clamp(2rem, 3.5vw, var(--font-size-4xl));
  line-height: 1.08;
  letter-spacing: -0.025em;
}
h2 { font-size: var(--font-size-3xl); line-height: 1.15; }
h3 { font-size: var(--font-size-xl); line-height: 1.25; }
h4 { font-size: var(--font-size-lg); }
```

Body line-height also goes up. Find around line 55:

```css
html {
  font-family: var(--font-body);
  color: var(--color-text);
  background-color: var(--color-bg);
  line-height: 1.6;
}
```

It's already 1.6 — leave as-is, just verify.

- [ ] **Step 4: Add `.eyebrow` class**

Insert this rule **immediately after** the `h1, h2, h3, h4` block (around line 75):

```css
/* Eyebrow — small uppercase mono label that precedes a section heading */
.eyebrow {
  display: block;
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-muted);
  margin-bottom: var(--space-sm);
}

.eyebrow-link {
  color: var(--color-muted);
  text-decoration: none;
}

.eyebrow-link:hover {
  color: var(--color-text);
}
```

- [ ] **Step 5: Build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 6: Commit**

```bash
git add src/styles/global.css
git commit -m "feat(design): swap typography to Plus Jakarta Sans + JetBrains Mono

Type scale drops to Bento Quiet sizes (body 0.9375rem, hero
clamps). Headings standardize to weight 600 with tight letter-
spacing — confident but not heavy. Adds .eyebrow class for
section labels in mono uppercase."
```

---

## Task 5: Swap spacing, layout, and radius tokens

**Files:**

- Modify: `src/styles/global.css` (`:root` spacing/layout/radius vars, `body` rule, `header` rule, `.section` rule)

- [ ] **Step 1: Replace spacing scale**

Find lines 24–29 in `src/styles/global.css`:

```css
  /* Spacing */
  --space-xs: 0.25rem;
  --space-sm: 0.5rem;
  --space-md: 1rem;
  --space-lg: 2rem;
  --space-xl: 4rem;
```

Replace with:

```css
  /* Spacing — Bento Quiet 4px base */
  --space-xs: 0.25rem;
  --space-sm: 0.5rem;
  --space-md: 1rem;
  --space-lg: 1.5rem;
  --space-xl: 2.5rem;
  --space-2xl: 5rem; /* section padding */

  /* Bento layout */
  --bento-gap: 1rem;       /* 16px */
  --bento-pad: 1.75rem;    /* 28px module internal padding */
```

- [ ] **Step 2: Update layout var**

Find line 32:

```css
  --max-width: 56rem;
```

Replace with:

```css
  --max-width: 80rem; /* 1280px */
```

- [ ] **Step 3: Update radius scale**

Find lines 34–37:

```css
  /* Radius */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 16px;
```

Replace with:

```css
  /* Radius */
  --radius-sm: 8px;
  --radius-md: 16px;
  --radius-lg: 24px;
  --radius-pill: 9999px;
```

- [ ] **Step 4: Zero out the shadow tokens (Bento Quiet uses no elevation)**

Find lines 39–41:

```css
  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.07);
```

Replace with:

```css
  /* Shadows — Bento Quiet uses hairlines, not elevation */
  --shadow-sm: none;
  --shadow-md: none;
```

(Tokens stay defined so other layouts referencing them don't break.)

- [ ] **Step 5: Update `body` padding to support page-level padding**

Find lines 58–62:

```css
body {
  max-width: var(--max-width);
  margin: 0 auto;
  padding: var(--space-md);
}
```

Replace with:

```css
body {
  max-width: var(--max-width);
  margin: 0 auto;
  padding: 0 80px;
}

@media (max-width: 768px) {
  body {
    padding: 0 24px;
  }
}
```

- [ ] **Step 6: Update `.section` padding to use the new 2xl scale**

Find around line 233–235:

```css
.section {
  padding: var(--space-xl) 0;
}
```

Replace with:

```css
.section {
  padding: var(--space-2xl) 0;
}

@media (max-width: 1024px) {
  .section {
    padding: 3.5rem 0;
  }
}

@media (max-width: 768px) {
  .section {
    padding: 2.5rem 0;
  }
}
```

- [ ] **Step 7: Build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 8: Commit**

```bash
git add src/styles/global.css
git commit -m "feat(design): swap spacing/layout/radius tokens to Bento Quiet

Page max-width grows to 1280px with 80px page padding (24px
on mobile). Section padding scales 80/56/40 across breakpoints.
Radius scale shifts up (8/16/24) to match calmer module tone.
Shadow tokens set to none — depth comes from hairlines now."
```

---

## Task 6: Restyle buttons (pill shape, single accent)

**Files:**

- Modify: `src/styles/global.css` (`.btn`, `.btn-primary`, `.btn-secondary` rules around lines 122–137)

- [ ] **Step 1: Replace the button block**

Find lines 122–137:

```css
/* Buttons */
.btn {
  display: inline-block;
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-md);
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: opacity 0.15s;
}

.btn:hover { opacity: 0.85; }
.btn:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
.btn-primary { background: var(--color-primary); color: white; }
.btn-accent { background: var(--color-accent); color: white; }
.btn-secondary { background: var(--color-surface); color: var(--color-text); border: 1px solid var(--color-border); }
```

Replace with:

```css
/* Buttons — pill, padding 11/22, weight 600 */
.btn {
  display: inline-block;
  padding: 11px 22px;
  border-radius: var(--radius-pill);
  font-weight: 600;
  font-size: var(--font-size-base);
  text-decoration: none;
  cursor: pointer;
  transition: opacity 0.15s;
  border: 1px solid transparent;
}

.btn:hover { opacity: 0.9; }
.btn:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
.btn-primary { background: var(--color-primary); color: #fff; }
.btn-secondary { background: var(--color-surface); color: var(--color-text); border-color: var(--color-border); }
.btn-inverted { background: #fff; color: var(--color-text); } /* used in dark CTA section */
```

(Note: `.btn-accent` was already removed in Task 3, step 2 — confirm it's still gone here.)

- [ ] **Step 2: Build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 3: Commit**

```bash
git add src/styles/global.css
git commit -m "feat(design): restyle buttons as pills with single accent

11px/22px padding, fully rounded, weight 600. Adds .btn-inverted
variant for the upcoming dark CTA section. Removes the .btn-accent
variant (no callers, replaced by single-accent rule)."
```

---

## Task 7: Restyle base `.card` class

**Files:**

- Modify: `src/styles/global.css` (`.card` rule around lines 139–145)

- [ ] **Step 1: Replace the card rule**

Find lines 139–145:

```css
/* Cards */
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-md);
}
```

Replace with:

```css
/* Cards — white modules, hairline border, no shadow */
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--bento-pad);
}
```

`--color-surface` now resolves to `#fff` (set in Task 3) and `--bento-pad` resolves to `1.75rem` (28px, set in Task 5).

- [ ] **Step 2: Build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 3: Visual smoke**

Run: `npm run dev`. Open the homepage. Confirm: feature cards now have white backgrounds (not warm beige), hairline borders, slightly more internal padding.

Stop dev server.

- [ ] **Step 4: Commit**

```bash
git add src/styles/global.css
git commit -m "feat(design): restyle .card to Bento Quiet module

White surface on warm-off-white page, hairline border, 28px
padding, 16px radius. Same treatment everywhere — variation
comes from size and content, never styling."
```

---

## Task 8: Update header / nav styles

**Files:**

- Modify: `src/styles/global.css` (header rules around lines 162–205)
- Modify: `src/layouts/BaseLayout.astro` (GitHub link in nav)

- [ ] **Step 1: Update header active state to drop accent color**

Find lines 202–205:

```css
header nav a:hover,
header nav a[aria-current="page"] {
  color: var(--color-primary);
}
```

Replace with:

```css
header nav a:hover {
  color: var(--color-text);
}

header nav a[aria-current="page"] {
  color: var(--color-text);
  font-weight: 600;
}
```

Active page now shows full-ink color and slight weight bump — accent stays reserved for CTAs and links inside content.

- [ ] **Step 2: Add GitHub-link eyebrow style**

Insert this rule **immediately after** the active-state rule above:

```css
header nav a.nav-eyebrow {
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-muted);
}
```

- [ ] **Step 3: Add the `nav-eyebrow` class to the GitHub link**

In `src/layouts/BaseLayout.astro`, find around line 104:

```html
<li><a href={GITHUB_URL}>GitHub</a></li>
```

Replace with:

```html
<li><a href={GITHUB_URL} class="nav-eyebrow">GitHub ↗</a></li>
```

- [ ] **Step 4: Build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 5: Commit**

```bash
git add src/styles/global.css src/layouts/BaseLayout.astro
git commit -m "feat(design): update header for single-accent rule

Active nav state uses ink color + weight 600 instead of accent
color (accent reserved for CTAs/content links). GitHub link gets
a small mono eyebrow treatment so it visually flags as off-site
without using color."
```

---

## Task 9: Update logo SVG stroke colors

**Files:**

- Modify: `src/layouts/BaseLayout.astro` (logo SVG around lines 91–95)

- [ ] **Step 1: Swap stroke colors on the three logo strokes**

Find lines 91–95:

```html
<svg class="logo" aria-hidden="true" viewBox="0 0 32 32" width="28" height="28">
  <path d="M12 6L4 16l8 10" fill="none" stroke="var(--color-primary)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <line x1="18" y1="6" x2="14" y2="26" stroke="var(--color-accent)" stroke-width="3" stroke-linecap="round"/>
  <path d="M20 6l8 10-8 10" fill="none" stroke="var(--color-primary)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

Replace with:

```html
<svg class="logo" aria-hidden="true" viewBox="0 0 32 32" width="28" height="28">
  <path d="M12 6L4 16l8 10" fill="none" stroke="var(--color-text)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <line x1="18" y1="6" x2="14" y2="26" stroke="var(--color-primary)" stroke-width="3" stroke-linecap="round"/>
  <path d="M20 6l8 10-8 10" fill="none" stroke="var(--color-text)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

Outer angle strokes → ink. Middle vertical stroke → indigo. Geometry unchanged.

- [ ] **Step 2: Build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 3: Commit**

```bash
git add src/layouts/BaseLayout.astro
git commit -m "feat(design): rework logo to monochrome ink with one indigo stroke

Outer angles render in ink, middle vertical stroke in indigo.
Brand mark keeps its three-stroke structure but follows the
single-accent rule."
```

---

## Task 10: Update `.card-icon` style (icon above heading, ink stroke)

**Files:**

- Modify: `src/styles/global.css` (`.card-icon` rule around lines 261–267)

This change affects 7 pages that already use `.card-icon` — every one will get the new layout uniformly.

- [ ] **Step 1: Replace the rule**

Find lines 261–267:

```css
.card-icon {
  width: 1em;
  height: 1em;
  color: var(--color-primary);
  vertical-align: -0.125em;
  margin-right: var(--space-xs);
}
```

Replace with:

```css
.card-icon {
  display: block;
  width: 1.5rem;
  height: 1.5rem;
  color: var(--color-text);
  margin-bottom: var(--space-md);
}
```

The icon now sits on its own line above the heading, sized 24px, in ink color.

- [ ] **Step 2: Adjust `.feature-grid .card h3` to drop the inline-icon assumption**

Find around line 256–259:

```css
.feature-grid .card h3 {
  margin-top: 0;
  font-size: var(--font-size-xl);
}
```

Leave as-is (already correct) — the heading no longer needs to share its line with an icon.

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 4: Visual smoke**

Run: `npm run dev`. Open the homepage and confirm: each feature card's icon now appears above the heading, larger (24px), in dark-ink color. Visit `/cloudflare`, `/astro`, `/structured-data`, `/contact-forms`, `/indie-web`, `/website-types` and confirm the same change applied uniformly without visual regressions.

Stop dev server.

- [ ] **Step 5: Commit**

```bash
git add src/styles/global.css
git commit -m "feat(design): move card icons above heading, stroke in ink

Icons render at 24px on their own line above the card heading,
giving a clear Icon → Heading → Body rhythm. Stroke color drops
from accent to ink — accent stays reserved for CTAs."
```

---

## Task 11: Add bento grid CSS layer

**Files:**

- Modify: `src/styles/global.css` (append a new section near the bottom, before the print/reduced-motion rules around line 605)

- [ ] **Step 1: Find the insertion point**

In `src/styles/global.css`, find this block (around line 604):

```css
/* Reduced motion — respect user preference */
@media (prefers-reduced-motion: reduce) {
```

We will insert the new bento grid rules **immediately before** this block.

- [ ] **Step 2: Insert the bento grid CSS**

Add this block:

```css
/* Bento grid — 12 columns, modules span 4/6/8/12 only */
.bento-grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: var(--bento-gap);
}

.col-4 { grid-column: span 4; }
.col-6 { grid-column: span 6; }
.col-8 { grid-column: span 8; }
.col-12 { grid-column: span 12; }

@media (max-width: 1023px) {
  .bento-grid {
    grid-template-columns: repeat(8, 1fr);
  }
  .col-4 { grid-column: span 4; }
  .col-6 { grid-column: span 8; }
  .col-8 { grid-column: span 8; }
  .col-12 { grid-column: span 8; }
}

@media (max-width: 767px) {
  .bento-grid {
    grid-template-columns: 1fr;
  }
  .col-4, .col-6, .col-8, .col-12 {
    grid-column: span 1;
  }
}

/* Bento section utilities */
.bento-section + .bento-section {
  margin-top: var(--space-xl);
}

/* Numbered modules (used in How I work) */
.module-number {
  display: block;
  font-family: var(--font-mono);
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-muted);
  margin-bottom: var(--space-md);
}

/* Stat band — used inside Trust sub-bento */
.stat-band {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-lg);
  padding: var(--bento-pad);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.stat-band .stat {
  flex: 1 1 auto;
  min-width: 12rem;
}

.stat-band .stat-number {
  font-family: var(--font-mono);
  font-size: 2.5rem;
  font-weight: 600;
  color: var(--color-text);
  letter-spacing: -0.02em;
  line-height: 1;
  display: block;
}

.stat-band .stat-label {
  font-size: var(--font-size-sm);
  color: var(--color-muted);
  margin-top: var(--space-xs);
}

.stat-band-link {
  flex: 0 0 100%;
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-muted);
  text-decoration: none;
  border-top: 1px solid var(--color-border);
  padding-top: var(--space-md);
  margin-top: var(--space-sm);
}

.stat-band-link:hover {
  color: var(--color-text);
}

/* Inverted CTA module — single dark moment per page */
.cta-inverted {
  background: var(--color-text);
  color: var(--color-bg);
  text-align: center;
  padding: var(--space-2xl) var(--bento-pad);
  border-radius: var(--radius-md);
}

.cta-inverted h2 {
  color: inherit;
  margin-top: 0;
}

.cta-inverted p {
  color: rgba(244, 243, 239, 0.8); /* color-bg at 80% */
  max-width: 36rem;
  margin: var(--space-md) auto;
}

.cta-inverted .credit {
  color: rgba(244, 243, 239, 0.6);
  font-size: var(--font-size-sm);
}
```

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 4: Commit**

```bash
git add src/styles/global.css
git commit -m "feat(design): add bento grid layout layer

12-col grid with .col-4/6/8/12 spans collapsing to 8-col tablet
and 1-col mobile. Adds module-number, stat-band, and cta-inverted
helpers used by the homepage rebuild."
```

---

## Task 12: Rewrite homepage hero section

**Files:**

- Modify: `src/pages/index.astro` (lines 27–31, the `.hero` section)
- Modify: `src/styles/global.css` (`.hero` rules around lines 207–230 — left-align, drop center)

- [ ] **Step 1: Update hero CSS to left-align**

In `src/styles/global.css`, find lines 207–230:

```css
/* Hero */
.hero {
  text-align: center;
  padding: var(--space-xl) 0;
}

.hero h1 {
  margin-top: 0;
  font-size: var(--font-size-4xl);
  letter-spacing: -0.02em;
}

.hero p {
  font-size: var(--font-size-lg);
  color: var(--color-muted);
  max-width: 36rem;
  margin: var(--space-md) auto;
}

.hero .btn {
  margin-top: var(--space-md);
  padding: var(--space-sm) var(--space-lg);
  font-size: var(--font-size-lg);
}
```

Replace with:

```css
/* Hero — left-aligned, no card chrome */
.hero {
  padding: var(--space-2xl) 0 var(--space-xl);
}

.hero h1 {
  margin-top: 0;
  max-width: 36rem;
}

.hero p {
  font-size: var(--font-size-lg);
  color: var(--color-muted);
  max-width: 36rem;
  margin: var(--space-md) 0;
}

.hero .btn {
  margin-top: var(--space-md);
}
```

- [ ] **Step 2: Update the hero markup**

In `src/pages/index.astro`, find lines 27–31:

```html
<section class="hero">
  <h1>I'm Anglesite,<br /> your AI-powered webmaster.</h1>
  <p>I help you build a real website — one you own, control, and can take anywhere. Tell me what you need and I'll handle the rest. No subscriptions. No lock-in. Just your site.</p>
  <a href="/getting-started" class="btn btn-primary">Get started</a>
</section>
```

Replace with:

```html
<section class="hero">
  <span class="eyebrow">AI Webmaster</span>
  <h1>I'm Anglesite,<br /> your AI-powered webmaster.</h1>
  <p>I help you build a real website — one you own, control, and can take anywhere. Tell me what you need and I'll handle the rest. No subscriptions. No lock-in. Just your site.</p>
  <a href="/getting-started" class="btn btn-primary">Get started</a>
</section>
```

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 4: Commit**

```bash
git add src/pages/index.astro src/styles/global.css
git commit -m "feat(home): rewrite hero as left-aligned bento opener

Hero now left-aligns with an AI WEBMASTER eyebrow above the H1.
Drops the centered treatment — Bento Quiet's hero is asymmetric."
```

---

## Task 13: Rewrite "How I work" section

**Files:**

- Modify: `src/pages/index.astro` (lines 33–50, the existing `.steps` section)
- Modify: `src/styles/global.css` (replace `.steps` rules around lines 298–329 with bento-friendly versions)

- [ ] **Step 1: Replace `.steps` CSS**

Find lines 298–329 in `src/styles/global.css`:

```css
/* Steps */
.steps {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
  gap: var(--space-lg);
  counter-reset: step;
}

.steps .step {
  counter-increment: step;
  padding: var(--space-md);
}

.steps .step::before {
  content: counter(step);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  background: var(--color-primary);
  color: white;
  font-weight: 700;
  font-size: var(--font-size-lg);
  margin-bottom: var(--space-sm);
}

.steps h3 {
  margin-top: var(--space-sm);
  font-size: var(--font-size-xl);
}
```

Replace with:

```css
/* Steps — three bento modules with mono numbers */
.steps {
  /* steps now use .bento-grid wrapper; .step is the module itself */
}

.steps .step {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--bento-pad);
}

.steps .step h3 {
  margin-top: 0;
  font-size: var(--font-size-xl);
}
```

- [ ] **Step 2: Update the section markup**

Find lines 33–50 in `src/pages/index.astro`:

```html
<section class="section">
  <h2>How I work</h2>
  <p>Three steps from idea to website.</p>
  <div class="steps">
    <div class="step">
      <h3>Tell me about your site</h3>
      <p>Describe what you need — a business, a blog, a portfolio. Use your own words. I'll figure out the structure.</p>
    </div>
    <div class="step">
      <h3>We design it together</h3>
      <p>Pick colors, set the mood, choose what pages matter — or say "design it for me" and I'll pull a starting point from <a href="https://freedesignmd.com">freedesignmd.com</a>'s curated design library and tailor it to fit.</p>
    </div>
    <div class="step">
      <h3>I take it live</h3>
      <p>Preview on your computer first, then I publish it to the web. Free hosting, your own domain, HTTPS included.</p>
    </div>
  </div>
</section>
```

Replace with:

```html
<section class="section bento-section">
  <span class="eyebrow">Process</span>
  <h2>How I work</h2>
  <p>Three steps from idea to website.</p>
  <div class="steps bento-grid">
    <div class="step col-4">
      <span class="module-number">01</span>
      <h3>Tell me about your site</h3>
      <p>Describe what you need — a business, a blog, a portfolio. Use your own words. I'll figure out the structure.</p>
    </div>
    <div class="step col-4">
      <span class="module-number">02</span>
      <h3>We design it together</h3>
      <p>Pick colors, set the mood, choose what pages matter — or say "design it for me" and I'll pull a starting point from <a href="https://freedesignmd.com">freedesignmd.com</a>'s curated design library and tailor it to fit.</p>
    </div>
    <div class="step col-4">
      <span class="module-number">03</span>
      <h3>I take it live</h3>
      <p>Preview on your computer first, then I publish it to the web. Free hosting, your own domain, HTTPS included.</p>
    </div>
  </div>
</section>
```

> **Section heading alignment:** the existing `.section h2` rule centers headings (lines 237–240). For bento sections we want left-aligned headings. Update next.

- [ ] **Step 3: Adjust `.section` heading alignment**

Find lines 237–247 in `src/styles/global.css`:

```css
.section h2 {
  text-align: center;
  margin-top: 0;
}

.section > p {
  text-align: center;
  color: var(--color-muted);
  max-width: 36rem;
  margin: var(--space-sm) auto var(--space-lg);
}
```

Replace with:

```css
.section h2 {
  margin-top: 0;
}

.section > p {
  color: var(--color-muted);
  max-width: 36rem;
  margin: var(--space-sm) 0 var(--space-lg);
}

/* Bento sections: left-aligned eyebrow + heading */
.bento-section .eyebrow {
  margin-bottom: var(--space-sm);
}
```

(Sections that explicitly want centered text can use the `style="text-align: center"` inline attribute, which the final CTA does — see Task 19.)

- [ ] **Step 4: Build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 5: Commit**

```bash
git add src/pages/index.astro src/styles/global.css
git commit -m "feat(home): rewrite 'How I work' as 3-col bento with mono step numbers

Steps render as bento modules with PROCESS eyebrow and 01/02/03
mono labels. Section headings left-align by default; centered
treatment is now opt-in via inline style."
```

---

## Task 14: Build sub-bento (7 cards)

**Files:**

- Modify: `src/pages/index.astro` (the "What I can do" section's first 6 cards reorganized into a Build sub-bento)

- [ ] **Step 1: Replace the existing `<section class="section">` for "What I can do" with the new Build sub-bento**

Find this block in `src/pages/index.astro` (around lines 52–128):

```html
<section class="section">
  <h2>What I can do</h2>
  <div class="feature-grid">
    <div class="card">
      <h3><svg class="card-icon" ...> Build you a real website</h3>
      <p>Static HTML, CSS, and JS. ...</p>
    </div>
    ... (17 more cards) ...
  </div>
</section>
```

Replace the **entire `<section>...</section>` block** with the three sub-bentos described in Tasks 14–16. Start by replacing it with **just the header + Build sub-bento**:

```html
<section class="section bento-section">
  <h2>What I can do</h2>
  <p>From building to growing to keeping your site safe.</p>

  <div class="bento-section">
    <span class="eyebrow">Build</span>
    <div class="bento-grid">

      <div class="card col-8">
        <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 16 4-4-4-4" /><path d="m6 8-4 4 4 4" /><path d="m14.5 4-5 16" /></svg>
        <h3>Build you a real website</h3>
        <p>Static HTML, CSS, and JS. Fast, secure, accessible, and mobile-ready from day one. I use <a href="/astro">Astro</a> under the hood — no runtime, no database, no moving parts.</p>
      </div>

      <div class="card col-4">
        <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 17h3v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a3.16 3.16 0 0 0 2-2h1a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-1a5 5 0 0 0-2-4V3a4 4 0 0 0-3.2 1.6l-.3.4H11a6 6 0 0 0-6 6v1a5 5 0 0 0 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1z" /><path d="M16 10h.01" /><path d="M2 8v1a2 2 0 0 0 2 2h1" /></svg>
        <h3>Keep it free to run</h3>
        <p>I host your site on <a href="/cloudflare">Cloudflare Pages</a> for free. The only cost is a domain name (~$10/year) — and even that's optional.</p>
      </div>

      <div class="card col-4">
        <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 21h8" /><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /></svg>
        <h3>Write and publish a blog</h3>
        <p>I include a visual editor so you can write posts, add images, and publish — without touching code. Your blog gets RSS, a sitemap, and social sharing tags automatically. <a href="/blog-publishing">See how it works</a>.</p>
      </div>

      <div class="card col-4">
        <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11a9 9 0 0 1 9 9" /><path d="M4 4a16 16 0 0 1 16 16" /><circle cx="5" cy="19" r="1" /></svg>
        <h3>Put you on the indie web</h3>
        <p>I set up microformats, RSS, rel="me" links, and POSSE syndication. Publish on your site first, share to social media second. <a href="/indie-web">Learn why it matters</a>.</p>
      </div>

      <div class="card col-4">
        <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 12h4" /><path d="M10 8h4" /><path d="M14 21v-3a2 2 0 0 0-4 0v3" /><path d="M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2" /><path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" /></svg>
        <h3>Know 56 types of sites</h3>
        <p>I have industry-specific guidance for businesses, portfolios, nonprofits, and more. Hours, maps, booking links, DNS, email — I handle it. <a href="/website-types">See all 56</a>.</p>
      </div>

      <div class="card col-6">
        <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="M2 15h10" /><path d="m9 18 3-3-3-3" /></svg>
        <h3>Import your old site</h3>
        <p>Moving from WordPress, Squarespace, Wix, or one of 20+ other platforms? I'll migrate your posts, images, and redirects.</p>
      </div>

      <div class="card col-6">
        <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></svg>
        <h3>Handle your domain</h3>
        <p>I configure DNS records, email forwarding, Bluesky custom handles, and Google verification — the stuff that usually takes hours of Googling. Just tell me what you need.</p>
      </div>

    </div>
  </div>

  <!-- Grow and Trust sub-bentos appended in Tasks 15–16 -->
</section>
```

> **Note:** the closing `</section>` belongs to the outer "What I can do" section. Tasks 15 and 16 will insert their sub-bentos **inside** this same outer section, before the closing tag.

- [ ] **Step 2: Drop the now-orphan `.feature-grid` rule's icon styling**

In `src/styles/global.css`, find lines 250–259:

```css
/* Feature grid */
.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: var(--space-lg);
}

.feature-grid .card h3 {
  margin-top: 0;
  font-size: var(--font-size-xl);
}
```

Leave this block as-is for now — `Who I'm for` (Task 18) still uses `.feature-grid`, and we'll only retire it if it ends up unused at the end. (We won't add a new use; it's just preserved.) Make a note: if Task 18 also moves to bento, remove this block then.

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 4: Commit**

```bash
git add src/pages/index.astro
git commit -m "feat(home): add Build sub-bento with 7 feature cards

Real website (8) + Free to run (4) / Blog + Indie web + 56 types
(4 each) / Import + Domain (6 each). Replaces the start of the
flat 18-card feature grid."
```

---

## Task 15: Grow sub-bento (5 cards)

**Files:**

- Modify: `src/pages/index.astro` (append Grow sub-bento inside the "What I can do" section)

- [ ] **Step 1: Insert the Grow sub-bento**

In `src/pages/index.astro`, find the comment placeholder added in Task 14:

```html
<!-- Grow and Trust sub-bentos appended in Tasks 15–16 -->
```

Replace it with the Grow sub-bento (and leave a fresh placeholder comment for Trust):

```html
<div class="bento-section">
  <span class="eyebrow">Grow</span>
  <div class="bento-grid">

    <div class="card col-8">
      <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" /></svg>
      <h3>Help people find you</h3>
      <p>I add <a href="/structured-data">structured data</a>, meta tags, and a sitemap tailored to your industry — so search engines know exactly what your site is about. No SEO plugins, no guesswork.</p>
    </div>

    <div class="card col-4">
      <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" /></svg>
      <h3>Never miss a lead</h3>
      <p>I add a <a href="/contact-forms">contact form</a> that sends customer inquiries straight to your inbox — with spam protection built in. No signup, no monthly fee, no data stored.</p>
    </div>

    <div class="card col-4">
      <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" /></svg>
      <h3>Tell you how your site is doing</h3>
      <p>What pages are people reading? Where are they coming from? Which days are busiest? Just ask — I'll tell you in plain English, not a dashboard.</p>
    </div>

    <div class="card col-4">
      <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" /></svg>
      <h3>Set up newsletters</h3>
      <p>I can connect Buttondown or Mailchimp so your blog posts go straight to subscribers by email. Write once, deliver everywhere.</p>
    </div>

    <div class="card col-4">
      <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z" /></svg>
      <h3>Connect your favorite tools</h3>
      <p>I integrate with Square, Google Business, Cal.com, Buttondown, and more — using styled links, not embedded scripts. Your site stays fast and private.</p>
    </div>

  </div>
</div>

<!-- Trust sub-bento appended in Task 16 -->
```

- [ ] **Step 2: Build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 3: Commit**

```bash
git add src/pages/index.astro
git commit -m "feat(home): add Grow sub-bento with 5 feature cards

SEO (8) + Never miss a lead (4) / Analytics + Newsletters +
Integrations (4 each)."
```

---

## Task 16: Trust sub-bento — absorbs sustainability stats

**Files:**

- Modify: `src/pages/index.astro` (append Trust sub-bento; remove the standalone "Lighter on the planet" section)

- [ ] **Step 1: Insert the Trust sub-bento**

Find the placeholder added in Task 15:

```html
<!-- Trust sub-bento appended in Task 16 -->
```

Replace it with:

```html
<div class="bento-section">
  <span class="eyebrow">Trust</span>
  <div class="bento-grid">

    <div class="stat-band col-12">
      <div class="stat">
        <span class="stat-number">85%</span>
        <span class="stat-label">less carbon than WordPress</span>
      </div>
      <div class="stat">
        <span class="stat-number">86%</span>
        <span class="stat-label">less carbon than Wix</span>
      </div>
      <div class="stat">
        <span class="stat-number">90%</span>
        <span class="stat-label">less carbon than Squarespace</span>
      </div>
      <a class="stat-band-link" href="/sustainability">→ Read the methodology</a>
    </div>

    <div class="card col-4">
      <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></svg>
      <h3>Keep your site secure</h3>
      <p>I scan every deploy for leaked data, exposed tokens, and unauthorized scripts — and block it if anything fails. Static hosting means no server to hack, HTTPS everywhere, and zero third-party code.</p>
    </div>

    <div class="card col-4">
      <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" /><path d="M20 2v4" /><path d="M22 4h-4" /><circle cx="4" cy="20" r="2" /></svg>
      <h3>Forget about maintenance</h3>
      <p>No plugins to update. No database to patch. No hosting bill that surprises you. When something does need attention, just say "check my site" or "update my site" and I'll handle it.</p>
    </div>

    <div class="card col-4">
      <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" /><circle cx="16.5" cy="7.5" r=".5" fill="currentColor" /></svg>
      <h3>Make sure you own everything</h3>
      <p>Your code, your domain, your content. You can export it, move it, or host it anywhere. I never lock you in. <a href="/export">Edit it yourself in VS Code</a>.</p>
    </div>

    <div class="card col-6">
      <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" /></svg>
      <h3>Stay open source</h3>
      <p>My code is ISC licensed, content templates are CC BY 4.0. Read the code, fork it, contribute. I'm built in the open on <a href="https://github.com/Anglesite/anglesite">GitHub</a>.</p>
    </div>

    <div class="card col-6">
      <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg>
      <h3>Ask me anything, anytime</h3>
      <p>I'm your webmaster, not a ticket queue. Need a change, have a question, something looks wrong? Just tell me. I'm here every time you open the conversation.</p>
    </div>

    <div class="card col-12">
      <svg class="card-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" /><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" /><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" /><path d="m2 2 20 20" /></svg>
      <h3>Respect your visitors' privacy</h3>
      <p>No cookies, no tracking scripts, no third-party JavaScript. The only analytics are Cloudflare's — cookieless, privacy-first, and GDPR-friendly by default.</p>
    </div>

  </div>
</div>
```

- [ ] **Step 2: Verify the outer section closes correctly**

After this Trust block, the next line should be the outer `</section>` that closes "What I can do". Confirm by viewing the file. If it isn't, adjust.

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 4: Commit**

```bash
git add src/pages/index.astro
git commit -m "feat(home): add Trust sub-bento with absorbed sustainability stats

12-col stat band leads with carbon savings (85/86/90%) and a
mono → READ THE METHODOLOGY link. Six trust cards follow with
varied spans; Privacy gets a 12-col closing module to spell out
the cookieless / no-tracking / no-third-party-JS pitch."
```

---

## Task 17: Remove standalone "Lighter on the planet" section

**Files:**

- Modify: `src/pages/index.astro` (remove the now-redundant centered stats section)
- Modify: `src/styles/global.css` (`.stats` and `.stat` rules — kept for use by `.stat-band` already, but no longer needed standalone)

- [ ] **Step 1: Delete the standalone stats section**

In `src/pages/index.astro`, find the section that starts (around line 130 after Tasks 12–16):

```html
<section class="section" style="text-align: center;">
  <h2><svg class="card-icon" ...></svg> Lighter on the planet</h2>
  <p>Static sites don't run servers 24/7. ...</p>
  <div class="stats">
    <div class="stat">
      <span class="stat-number">85%</span>
      <span class="stat-label">less carbon than WordPress</span>
    </div>
    ... (2 more) ...
  </div>
  <p style="margin-top: var(--space-md); ...">Based on SWDM v4 ...</p>
</section>
```

Delete the entire `<section>...</section>` block. The carbon stats now live in the Trust stat band (Task 16).

- [ ] **Step 2: Remove now-unused legacy `.stats` rules**

In `src/styles/global.css`, find lines 269–296:

```css
/* Stats */
.stats {
  display: flex;
  justify-content: center;
  gap: var(--space-xl);
  flex-wrap: wrap;
  margin-top: var(--space-lg);
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-number {
  font-family: var(--font-heading);
  font-size: var(--font-size-4xl);
  font-weight: 700;
  color: var(--color-primary);
  line-height: 1;
}

.stat-label {
  font-size: var(--font-size-sm);
  color: var(--color-muted);
  margin-top: var(--space-xs);
}
```

Delete this entire block. The `.stat-band .stat-number` and `.stat-band .stat-label` rules added in Task 11 cover what's needed inside the bento.

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 4: Commit**

```bash
git add src/pages/index.astro src/styles/global.css
git commit -m "feat(home): remove standalone 'Lighter on the planet' section

Carbon stats are now part of the Trust sub-bento's stat band
(see prior commit). Removes legacy .stats / .stat / .stat-number
CSS that no longer has callers."
```

---

## Task 18: Rewrite "Who I'm for" section

**Files:**

- Modify: `src/pages/index.astro` ("Who I'm for" section)
- Modify: `src/styles/global.css` (drop the now-unused `.feature-grid` block)

- [ ] **Step 1: Update the section markup**

Find this block in `src/pages/index.astro` (around lines 150–167 in the original):

```html
<section class="section">
  <h2>Who I'm for</h2>
  <p>Anyone who wants a website without the usual tradeoffs.</p>
  <div class="feature-grid">
    <div class="card">
      <h3>Website owners</h3>
      <p>I'll get you a professional website without a web agency or coding skills. Your business, your art, your nonprofit — online in minutes.</p>
    </div>
    <div class="card">
      <h3>Indie web builders</h3>
      <p>I help you own your online presence. No algorithms, no platforms, no middlemen. Just you and your corner of the web.</p>
    </div>
    <div class="card">
      <h3>Developers</h3>
      <p>I give you an Astro project with sane defaults, good structure, and zero lock-in. Use it as a starter, extend it, fork it, make it yours.</p>
    </div>
  </div>
</section>
```

Replace with:

```html
<section class="section bento-section">
  <span class="eyebrow">Audience</span>
  <h2>Who I'm for</h2>
  <p>Anyone who wants a website without the usual tradeoffs.</p>
  <div class="bento-grid">
    <div class="card col-4">
      <h3>Website owners</h3>
      <p>I'll get you a professional website without a web agency or coding skills. Your business, your art, your nonprofit — online in minutes.</p>
    </div>
    <div class="card col-4">
      <h3>Indie web builders</h3>
      <p>I help you own your online presence. No algorithms, no platforms, no middlemen. Just you and your corner of the web.</p>
    </div>
    <div class="card col-4">
      <h3>Developers</h3>
      <p>I give you an Astro project with sane defaults, good structure, and zero lock-in. Use it as a starter, extend it, fork it, make it yours.</p>
    </div>
  </div>
</section>
```

- [ ] **Step 2: Search for any remaining `.feature-grid` use**

Run: `grep -rn "feature-grid" /Users/dwk/Developer/github.com/Anglesite/anglesite.dwk.io/src/`
Expected: only matches in `src/styles/global.css` (the rule definition). If any `src/pages/*.astro` still uses it, do not delete the CSS — note the file and adjust the next step accordingly.

- [ ] **Step 3: Remove the unused `.feature-grid` CSS**

If step 2 confirms no callers remain, find lines 250–259 in `src/styles/global.css`:

```css
/* Feature grid */
.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: var(--space-lg);
}

.feature-grid .card h3 {
  margin-top: 0;
  font-size: var(--font-size-xl);
}
```

Delete this block. Cards now use the bento grid via `.bento-grid` + `.col-N`.

- [ ] **Step 4: Build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 5: Commit**

```bash
git add src/pages/index.astro src/styles/global.css
git commit -m "feat(home): rewrite 'Who I'm for' as 3-col bento

AUDIENCE eyebrow + 3×4-col modules. Drops the legacy .feature-grid
CSS (no remaining callers — homepage now uses .bento-grid throughout)."
```

---

## Task 19: Rewrite final CTA as inverted module

**Files:**

- Modify: `src/pages/index.astro` (final CTA section)

- [ ] **Step 1: Replace the CTA markup**

Find the last section in `src/pages/index.astro` (around lines 169–175 in the original):

```html
<section class="section" style="text-align: center;">
  <h2>Ready to build?</h2>
  <p>Install me as a plugin in Claude Code or Claude Cowork and we'll get started. I work on macOS, Linux, and Windows.</p>
  <a href="/getting-started" class="btn btn-primary" style="margin-top: var(--space-md);">Setup guide</a>
  <p style="margin-top: var(--space-lg); color: var(--color-muted);">Already have a site on WordPress, Squarespace, or Wix? I can bring it with you — just run <code>/anglesite:import</code>.</p>
  <p style="margin-top: var(--space-md); color: var(--color-muted); font-size: var(--font-size-sm);">Built by a <a href="https://dwk.io">web engineer</a> with 30 years of experience<br />building static websites for Apple, Nest, Google, and more.<br />Powered by Claude.</p>
</section>
```

Replace with:

```html
<section class="section">
  <div class="cta-inverted">
    <h2>Ready to build?</h2>
    <p>Install me as a plugin in Claude Code or Claude Cowork and we'll get started. I work on macOS, Linux, and Windows.</p>
    <a href="/getting-started" class="btn btn-inverted" style="margin-top: var(--space-md);">Setup guide</a>
    <p style="margin-top: var(--space-lg);">Already have a site on WordPress, Squarespace, or Wix? I can bring it with you — just run <code>/anglesite:import</code>.</p>
    <p class="credit">Built by a <a href="https://dwk.io" style="color: inherit; text-decoration: underline;">web engineer</a> with 30 years of experience<br />building static websites for Apple, Nest, Google, and more.<br />Powered by Claude.</p>
  </div>
</section>
```

The `.cta-inverted` class (added in Task 11) gives this section a dark ink background, white text, and the single inverted moment that closes the page.

- [ ] **Step 2: Build**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 3: Visual smoke**

Run: `npm run dev`. Open the homepage and scroll to the bottom. Confirm: the final CTA is a dark ink-colored card with white text, a white pill "Setup guide" CTA, and the creator credit dimmed but readable.

Stop dev server.

- [ ] **Step 4: Commit**

```bash
git add src/pages/index.astro
git commit -m "feat(home): rewrite final CTA as inverted ink module

Single dark moment per page (Bento Quiet's only allowed
inversion). Establishes a visual close — white pill CTA on
ink, dimmed creator credit, full visual change of pace from
the white modules above it."
```

---

## Task 20: Visual sweep on inherited pages

**Files:** none (read-only verification)

The other pages (`about`, `documentation`, `getting-started`, `releases`, `accessibility`, `astro`, `cloudflare`, `contact-forms`, `indie-web`, `blog-publishing`, `export`, `website-types`, `sustainability`, `404`, blog) inherit the new tokens automatically. This task confirms nothing visually broke.

- [ ] **Step 1: Build the site**

Run: `npm run build`
Expected: exits 0. Note the page count and any warnings.

- [ ] **Step 2: Run the dev server**

Run: `npm run dev` in one terminal.

- [ ] **Step 3: Walk every page**

In a browser, visit each of these pages and confirm typography/colors render in the new system without obvious breakage (dropped icons, broken layouts, illegible contrast):

- `/`
- `/about`
- `/getting-started`
- `/documentation`
- `/releases`
- `/accessibility`
- `/astro`
- `/cloudflare`
- `/contact-forms`
- `/indie-web`
- `/blog-publishing`
- `/export`
- `/structured-data`
- `/website-types`
- `/sustainability`
- `/404` (visit any non-existent path, e.g., `/no-such-page`)
- `/blog` (and one blog post if any exist)

Also check the menu/lab pages briefly — those use `KioskLayout` / `ImmersiveLayout` and are intentionally out-of-scope. They should still work but may visually diverge from the new system; that's expected.

- [ ] **Step 4: Document any regressions**

If any page has visible issues (e.g., a stat-style page that hardcoded the old `--color-accent`), note them inline in a scratch buffer. Most should be perfect. If issues appear, address each in a small follow-up commit before this task is marked complete.

- [ ] **Step 5: Stop dev server and commit if anything was fixed**

```bash
# Only if step 4 produced edits:
git add <files>
git commit -m "fix: tidy up inherited pages after Bento Quiet token swap"
```

If no changes were needed, skip the commit. Mark the task complete.

---

## Task 21: Update brand and design-system docs

**Files:**

- Modify: `docs/brand.md`
- Modify: `docs/design-system.md`
- Modify: `docs/architecture.md`

- [ ] **Step 1: Read the existing brand and design-system docs**

```bash
cat /Users/dwk/Developer/github.com/Anglesite/anglesite.dwk.io/docs/brand.md
cat /Users/dwk/Developer/github.com/Anglesite/anglesite.dwk.io/docs/design-system.md
cat /Users/dwk/Developer/github.com/Anglesite/anglesite.dwk.io/docs/architecture.md
```

Note the existing structure of each so the update reads as an evolution, not a rewrite.

- [ ] **Step 2: Update `docs/brand.md`**

Replace any references to:

- Teal `#0d9488` → indigo `#3552d4`
- Amber `#d97706` → *removed*
- "Warm, friendly, approachable" → "Calm, focused, single-accent"
- System-ui / Segoe UI fonts → Plus Jakarta Sans (display + body), JetBrains Mono (metadata)
- Old type scale (1.25 ratio) → Bento Quiet scale

Add a note that the brand is now built on freedesignmd.com's Bento Quiet design system, with a link to `docs/superpowers/specs/2026-05-04-bento-quiet-redesign-design.md`.

- [ ] **Step 3: Update `docs/design-system.md`**

Replace the type scale section with the new sizes (`--font-size-sm: 0.8125rem` … `--font-size-4xl: 2.875rem`, body `0.9375rem`, hero `clamp(2rem, 3.5vw, 2.875rem)`).

Replace the spacing scale with the new values, including the new `--space-2xl: 5rem` and the bento-specific `--bento-gap: 1rem` and `--bento-pad: 1.75rem`.

Replace the radius scale with the new values (8 / 16 / 24 / 9999).

Add a section documenting the bento grid: 12-col, modules span 4/6/8/12 only, responsive collapse to 8-col → 1-col, the four valid spans, and the rule "every module shares the same treatment — variation comes only from size and content."

- [ ] **Step 4: Update `docs/architecture.md`**

Update the homepage section list to reflect the new structure: hero / how I work (3 modules) / what I can do (Build, Grow, Trust sub-bentos) / who I'm for / final CTA. Remove any reference to a standalone "Lighter on the planet" section (it's absorbed into Trust).

- [ ] **Step 5: Verify markdown lints clean**

Run: `npm run lint:md`
Expected: exits 0. If errors appear, fix them inline.

- [ ] **Step 6: Commit**

```bash
git add docs/brand.md docs/design-system.md docs/architecture.md
git commit -m "docs: update brand, design-system, architecture for Bento Quiet

Reflects the new ink/indigo palette, Plus Jakarta Sans typography,
revised type/spacing/radius scales, the new bento grid layout
layer, and the homepage's Build/Grow/Trust sub-bento structure."
```

---

## Task 22: Final verification gates

**Files:** none (read-only verification + final smoke pass)

- [ ] **Step 1: Clean build**

```bash
rm -rf dist node_modules/.astro
npm run build
```

Expected: exits 0, no warnings about missing assets, font files present in `dist/_astro/`.

- [ ] **Step 2: Type check**

```bash
npx astro check
```

Expected: exits 0.

- [ ] **Step 3: Predeploy security scan**

```bash
npm run predeploy
```

Expected: exits 0. Watch for any new PII / token / third-party-script warnings introduced by the redesign.

- [ ] **Step 4: Run preview server and Lighthouse audit on the homepage**

```bash
npm run preview
```

In a separate terminal:

```bash
npx -p lighthouse lighthouse http://localhost:4321/ --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=/tmp/lighthouse-bento.json --quiet --chrome-flags="--headless"
```

Read `/tmp/lighthouse-bento.json` and confirm:

- Performance >= 95
- Accessibility >= 95
- Best-practices >= 95
- SEO >= 95
- LCP < 2.5s
- CLS < 0.1

If any score regresses by more than 5 points compared to the pre-redesign baseline, investigate. Most likely cause if performance regresses: font preload pointing to a stale path, or `font-display: swap` missing from the `@fontsource-variable` defaults (check `node_modules/@fontsource-variable/plus-jakarta-sans/index.css`).

Stop the preview server.

- [ ] **Step 5: Visual responsive check**

Run: `npm run dev`. In a browser, open the homepage and resize the window through these widths, confirming the bento grid collapses cleanly:

- 1440px — full 12-col
- 1024px — full 12-col still (breakpoint is at < 1024)
- 1023px — collapses to 8-col
- 768px — about to collapse to 1-col
- 767px — single-column stack
- 320px — single-column, all content readable, no horizontal scroll

Stop dev server.

- [ ] **Step 6: Final smoke commit (if any tweaks were made)**

```bash
# Only if steps 4–5 produced fixes:
git add <files>
git commit -m "fix: address final verification feedback"
```

Otherwise, no commit.

- [ ] **Step 7: Confirm clean working tree and branch state**

```bash
git status
git log --oneline homepage-revamp ^main
```

Expected: working tree clean. The log shows the spec commit (`9c9a86f`) plus all task commits from this plan, in order.

The redesign is complete and ready for the user to review and run `/anglesite:deploy`.

---

## Notes for the implementer

- **Order matters.** Tasks 1–11 build the design system layer; Tasks 12–19 rewrite the homepage on top of it; Tasks 20–22 verify and document. Don't skip ahead.
- **One commit per task.** The plan is structured so each task leaves the build green and is independently revertible.
- **Don't over-engineer card markup.** The cards in Tasks 14–16 contain inline SVGs with full path data copied verbatim from the original homepage. That's intentional — the icons are the content.
- **Watch for the Astro dev cache.** If a font or color change doesn't appear in dev, run `rm -rf node_modules/.astro` and restart.
- **The homepage-revamp branch already has 4 unrelated content edits** (`about.astro`, `documentation.astro`, `getting-started.astro`, `releases.astro`) committed earlier in the branch, plus the spec commit (`9c9a86f`). Leave those alone — they survive the redesign untouched.

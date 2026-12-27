# Anglesite Brand Guide

## Identity

- **Name:** Anglesite
- **Tagline:** Your AI webmaster
- **Description:** An AI-powered webmaster that helps anyone build their indie web or small business website.
- **Site type:** Software product / open-source tool
- **Tone:** Calm, focused, and competent. Minimal decoration — the work speaks for itself. First-person, direct, no marketing fluff.

## Visual identity

Design system: **Bento Quiet** — ink on warm off-white, single indigo accent, no shadows, hairline borders.
Reference spec: `docs/superpowers/specs/2026-05-04-bento-quiet-redesign-design.md`

### Colors

| Token | Value | Use |
|---|---|---|
| `--color-primary` | `#3552d4` (indigo) | Links, buttons, interactive elements — the sole accent color |
| `--color-on-primary` | `#ffffff` (white) | Text on a `--color-primary` background (buttons, skip link) |
| `--color-bg` | `#f4f3ef` (warm off-white) | Page background |
| `--color-text` | `#1a1d24` (ink near-black) | Body text and headings |
| `--color-muted` | `#6b6f78` (cool stone) | Secondary text, metadata, eyebrow labels |
| `--color-surface` | `#ffffff` (white) | Cards, bento modules |
| `--color-border` | `#dcdad4` (warm border) | Hairline card and divider borders |

**Dark mode** (`prefers-color-scheme: dark`) lightens `--color-primary` to `#8da3f7`. White text on that color is only 2.4:1, so `--color-on-primary` changes to ink `#14161b` (7.6:1). Always use `--color-on-primary` for text on a primary background, never a hard-coded `#fff`.

**Rationale:** Single-accent. Indigo reads as both technical and calm — confident without being aggressive. Warm off-white background prevents sterility. No amber, no teal — those were the previous palette and have been removed. The system uses zero shadows; depth comes from the white card surface lifting off the `#f4f3ef` page background.

### Typography

Self-hosted via `@fontsource-variable/*` (imported in `BaseLayout.astro`):

- **Primary:** `"Plus Jakarta Sans Variable"` — used for headings and body text. Geometric humanist, variable weight axis (200–800).
- **Mono:** `"JetBrains Mono Variable"` — used for eyebrow labels, stat numbers, step numbers, and code. Variable weight axis (100–800).
- **System fallbacks:** `system-ui, -apple-system, sans-serif` for text; `ui-monospace, "SF Mono", Menlo, monospace` for mono.

The single-typeface approach (Plus Jakarta Sans for everything non-mono) enforces calm: variation comes from weight and size, not font switching.

### Layout

- **Max-width:** `80rem` (1280px) — wide enough for the 12-column bento grid
- **Page padding:** `80px` left/right on desktop; `24px` on mobile (≤768px)
- **Home page:** Hero opener / How I work (3-col bento steps) / Build sub-bento / Grow sub-bento / Trust sub-bento / Who I'm for (audience) / inverted CTA
- **Content pages:** Single column centered, inheriting the same tokens

### Photography

No stock photos. Design relies on strong typography, warm neutrals, and whitespace. Product screenshots may be added later.

### Favicon

Geometric bracket + bar mark (`</ >` ligature) in indigo `#3552d4`. References the Anglesite brand mark used across the site.

## Pages

- **Home** (`/`) — value prop, bento grid (Build / Grow / Trust), audience, CTA
- **About** (`/about`) — why it exists, what makes it different, open source, who built it
- **Mac App** (`/mac-app`) — the Mac app, in pre-release: features, app or plugin, requirements
- **Getting Started** (`/getting-started`) — installation, prerequisites
- **Documentation** (`/documentation`) — reference docs for all slash commands
- **See it live** (`/live`) — the features that run on this site, with links to try them and to their code
- **Sample restaurant** (`/examples/pizza`) — Esempio Pizza, an invented business that shows the menu, table menu, events, and visit pages; it has its own warm colors and serif headings
- **Releases** (`/releases`) — user-friendly release notes from the CHANGELOG
- **Website types** (`/website-types`) — 56 industry-specific site types
- **GitHub** (external) — source code, issues, contributions

## Links

- **GitHub:** <https://github.com/Anglesite/anglesite-skills>
- **Agent Skills (skills.sh):** <https://skills.sh/anglesite/agent-skills> — install with `npx skills add Anglesite/agent-skills`
- **Agent Skills source:** <https://github.com/Anglesite/agent-skills> (generated from the plugin repo)
- **Support:** <https://github.com/Anglesite/anglesite-skills/issues>
- **Builder:** <https://dwk.io>

## Structured data

`SoftwareApplication` schema on the home page with name, category, OS, description, URL, and free pricing.

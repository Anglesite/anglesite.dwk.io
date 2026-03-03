# Architecture

## Stack decisions

**Astro 5** — Static site generator. Fast builds, zero JS by default, great for content sites.

**TypeScript strict** — Build-time errors instead of runtime failures. Better error messages from Claude Code.

**Cloudflare Pages** — Free hosting with edge CDN. Direct deploy via Wrangler (no GitHub needed).

**Cloudflare Web Analytics** — Free, privacy-first (no cookies). Auto-injected into Pages projects.

## Styling

CSS custom properties in `src/styles/global.css`. Design foundations in `docs/design-system.md` (color, typography, spacing, layout patterns). Owner-specific choices documented in `docs/brand.md`:
- `--color-primary` (teal), `--color-accent` (amber), `--color-bg` (warm off-white), `--color-text` (warm near-black)
- `--font-heading` (system-ui), `--font-body` (humanist sans-serif)
- `--space-*` for consistent spacing
- `--max-width: 56rem`

System fonts only (no external font loading).

## Pages

- `/` — Marketing home page: hero, how-it-works steps, feature grid, audience cards, CTA
- `/about` — Product philosophy, what makes it different, open source, who built it
- `/setup` — Installation, prerequisites, usage, available commands, support link
- GitHub (external link) — Source code, issues, contributions

Blog infrastructure (content collections, Keystatic CMS, RSS feed) is scaffolded but not active. Can be enabled later.

## Output

`static` mode in Astro config. All pages pre-rendered at build time. Keystatic integration runs server-side in dev mode only.

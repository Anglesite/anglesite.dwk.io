# Architecture

## Stack decisions

**Astro 5** — Static site generator. Fast builds, zero JS by default, great for content sites.

**Keystatic CMS** — Browser-based editor at `/keystatic`. Writes `.mdoc` files directly. No database.

**TypeScript strict** — Build-time errors instead of runtime failures. Better error messages from Claude Code.

**Cloudflare Pages** — Free hosting with edge CDN. Direct deploy via Wrangler (no GitHub needed).

**Cloudflare Web Analytics** — Free, privacy-first (no cookies). Auto-injected into Pages projects.

## Content collections

Blog posts in `src/content/posts/`. Schema defined in both `src/content.config.ts` (Astro) and `keystatic.config.ts` (editor). Keep them in sync.

Menu data uses three linked collections: `menus` (e.g. Lunch, Dinner), `menuSections` (e.g. Appetizers, Entrees), and `menuItems` (individual dishes). Sections reference a menu, items reference a section. This supports multi-menu restaurants with independent item management. Content lives in `src/content/menus/`, `src/content/menuSections/`, and `src/content/menuItems/`.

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
- `/getting-started` — Installation, prerequisites
- `/documentation` — Reference docs for all 10 slash commands
- `/releases` — User-friendly release notes generated from the CHANGELOG
- `/website-types` — All 56 industry-specific site types with brief descriptions; each links to `/website-types/[slug]` subpages rendering the full SMB guide from `docs/smb/`
- GitHub (external link) — Source code, issues, contributions

Blog infrastructure (content collections, Keystatic CMS, RSS feed) is scaffolded but not active. Can be enabled later.

## Blog archive strategy

The blog listing page (`/blog/`) shows posts from the last 30 days, newest first. Older posts live at `/blog/archive/`, also newest first. This keeps the main blog page fresh without deleting anything.

Posts with `draft: true` are excluded from both pages in production builds.

## Output

`static` mode in Astro config. All pages pre-rendered at build time. Keystatic integration runs server-side in dev mode only.

## Keeping in sync with the Anglesite plugin

This marketing site tracks the Anglesite plugin at `/Users/dwk/Developer/github.com/anglesite/`. When a new plugin version is released, update this site:

### What to check

| Plugin change | Marketing site update |
|---|---|
| New or removed skill | `documentation.astro` reference, `getting-started.astro` command list, `index.astro` feature cards |
| New platform support (import, etc.) | `index.astro` cards, `about.astro` differentiators |
| Business/site type count changed | `index.astro` ("56 site types"), `about.astro` ("56 site types") |
| Version bump with CHANGELOG entry | `releases.astro` — add a new `<section class="release">` block |
| License change | `index.astro`, `about.astro`, `releases.astro` |
| Breaking change or renamed command | `setup.astro` command list, relevant feature cards |

### How to update release notes

1. Read the plugin's `CHANGELOG.md` and `git log` since the last release
2. Add a new `<section class="release">` block at the top of `releases.astro`
3. Rewrite each entry in plain English — no developer jargon
4. Group entries as **New**, **Improved**, and **Removed**
5. Update `index.astro` and `about.astro` if any headline features changed

### Sources of truth

- **Plugin version**: `package.json` in the plugin repo (`/Users/dwk/Developer/github.com/anglesite/`)
- **CHANGELOG**: `CHANGELOG.md` in the plugin repo (may lag behind git history)
- **Git history**: `git log --oneline` in the plugin repo (always up to date)
- **Marketing site version**: `package.json` in this repo (tracks the site, not the plugin)

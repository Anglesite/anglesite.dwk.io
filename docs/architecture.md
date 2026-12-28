# Architecture

## Stack decisions

**Astro 7** — Static site generator. Fast builds, zero JS by default, great for content sites. Upgraded from Astro 6 on 2026-12-07 (security fix); `compressHTML: true` in `astro.config.ts` keeps the Astro 6 whitespace behavior.

**Keystatic CMS** — Browser-based editor at `/keystatic`. Writes `.mdoc` files directly. No database.

**TypeScript strict** — Build-time errors instead of runtime failures. Better error messages from Claude Code.

**Cloudflare Workers (Static Assets)** — Free hosting with edge CDN. Deploys via Cloudflare Workers Builds (Git integration).

**Cloudflare Web Analytics** — Free, privacy-first (no cookies). Auto-injected for Cloudflare-served domains.

## Content collections

Blog posts in `src/content/posts/`. Schema defined in both `src/content.config.ts` (Astro) and `keystatic.config.ts` (editor). Keep them in sync.

Menu data uses three linked collections: `menus` (e.g. Lunch, Dinner), `menuSections` (e.g. Appetizers, Entrees), and `menuItems` (individual dishes). Sections reference a menu, items reference a section. This supports multi-menu restaurants with independent item management. Content lives in `src/content/menus/`, `src/content/menuSections/`, and `src/content/menuItems/`.

## Styling

CSS custom properties in `src/styles/global.css`. Design foundations in `docs/design-system.md` (color, typography, spacing, bento grid). Brand decisions documented in `docs/brand.md`.

Active design system: **Bento Quiet** (applied in the `homepage-revamp` branch, merged 2026-05-04).

Key tokens:

- `--color-primary` `#3552d4` (indigo) — sole accent color, no secondary accent
- `--color-bg` `#f4f3ef` (warm off-white), `--color-surface` `#ffffff` (card white)
- `--font-heading` / `--font-body`: `"Plus Jakarta Sans Variable"` (self-hosted via `@fontsource-variable`)
- `--font-mono`: `"JetBrains Mono Variable"` (self-hosted via `@fontsource-variable`)
- `--max-width: 80rem` (1280px) — wider than previous `56rem` to support 12-col bento
- Bento layout layer: `.bento-grid` (12-col) with `.col-4`, `.col-6`, `.col-8`, `.col-12` modules

See `docs/design-system.md` for the full type/spacing/radius/bento grid reference.

## Pages

- `/` — Marketing home page: hero opener / How I work (3-col bento steps) / What I can do (Build, Grow, Trust sub-bentos) / Who I'm for (audience) / inverted CTA
- `/about` — Product philosophy, what makes it different, open source, who built it
- `/mac-app` — The Anglesite Mac app, marked as a pre-release: what it does, how it differs from the plugin, and what it needs. It gives no release date, price or download link. Check it against the Help pages in [Anglesite/Anglesite](https://github.com/Anglesite/Anglesite) (`Resources/Anglesite.help`) when the app changes. The icon, `public/images/pages/mac-app-icon.webp`, comes from the app's `AppIcon.appiconset`
- `/getting-started` — Installation, prerequisites
- `/documentation` — Reference docs for all 10 slash commands
- `/releases` — User-friendly release notes, written by hand in `src/pages/releases.astro`. Each release is a `<section class="release" id="vX-Y-Z">` with an `<h2>Version X.Y.Z <span class="release-date">Month D, YYYY</span></h2>` and a summary `<p>`. `src/pages/rss.xml.ts` reads these sections into `/rss.xml` (one item per release, linked to its anchor); the build fails if a section does not match this format
- `/live` — "See it live": the features that run on this site, each with a link to try it and a link to its code. Two arrays in `src/pages/live.astro` (`tryThese`, `lookInside`) drive the cards. List only what works on this site today. Move an item out of "What you can't see here yet" when the site shows it. Linked from the home page hero and the footer
- `/examples/pizza/`, `/menu/`, `/menu/table/`, `/events/` and `/visit/` below it — Esempio Pizza, a sample restaurant. It is not a real business. `src/layouts/SampleLayout.astro` lists the rules for sample pages: a label at the top, `noindex`, business data shown as text only, and no reviews, ratings or order button. The layout's own styles are in `src/styles/sample.css`. Facts and helpers are in `src/lib/sample-shop.ts`. The `menus`, `menuSections`, `menuItems` and `events` collections hold only this sample's content. The table menu uses `KioskLayout`. Its QR code, `public/images/qr/sample-table-menu.svg`, holds the production address; make it again if that address changes. Dated events run out after October 2027: add new ones to `src/content/events/`. Linked from the home page drawing, `/live`, `/website-types/restaurant` and `/location`. `/examples/` redirects to `/live/`
- `/notes/` and `/notes/<note>/` — Notes: short posts in `src/content/notes/`, written in Keystatic. `src/pages/notes/[...slug].astro` makes the list and the note pages, so there is no `/notes/` page until the first note that is not a draft. `src/components/Note.astro` holds the `h-entry` markup. Notes are also in `/rss.xml`. No page links to `/notes/` yet: when the first note goes in, link to it from `/live` (move "notes" out of "What you can't see here yet"), `/indie-web` and `/subscribe`. Replies from other sites: see **Webmention** in `docs/cloudflare.md`
- `/glossary` — Plain-English definitions of web terms used on the site. One `terms` array in `src/pages/glossary.astro` drives the list and the `DefinedTermSet` JSON-LD. The footer links to it on every page (a14y check `html.glossary-link`). When a page adds a new technical term, add it here.
- `/contact` — Contact form. It posts to the contact Worker (`worker/contact-worker.js`), which redirects to `/contact/thanks/` on success, or to `/contact/error/<reason>/` on failure (`invalid`, `verification`, `rate-limit`, `send`). The error pages come from `src/pages/contact/error/[reason].astro` and are `noindex`. See `docs/workflows/contact.md`.
- `/review` — Review form. Posts to the review Worker (`worker/review-worker.js`); redirects to `/review/thanks/` or `/review/error/<reason>/` (noindex). Error pages share `src/components/FormErrorPage.astro` with the contact error pages. Each reason has a `description` (the meta description: 160 characters or fewer, and it names the form, so no two pages share one) and a longer `summary` that shows on the page. See `docs/workflows/testimonials.md`.
- `/subscribe` — Follow page: site RSS (release notes and posts) and the plugin's GitHub releases Atom feed. No signup form (no newsletter service). `/subscribe/thanks/` redirects here.
- `/search` — Search box from [`astro-pagefind`](https://github.com/shishkin/astro-pagefind). The integration in `astro.config.ts` writes the index to `/pagefind/` at build time, so search works in a build or a preview, not in `astro dev`. The Content Security Policy needs `'wasm-unsafe-eval'` for it (see `docs/cloudflare.md`)
- `/website-types` — All 56 industry-specific site types with brief descriptions; each links to `/website-types/[slug]` subpages rendering the full SMB guide from `docs/smb/`
- GitHub (external link) — Source code, issues, contributions

Blog infrastructure (content collections, Keystatic CMS, RSS feed) is scaffolded but not active. Can be enabled later.

Removed 2026-12-07 because they had no content: `/blog/`, `/blog/archive/`, `/blog/[slug]`, `/menu/`, `/menu/[slug]`, `/menu/kiosk/`, `/lab/`, `/testimonials/`. Their content collections stay in `src/content.config.ts` and `keystatic.config.ts`. To turn one on again, restore its page files from git history (`git log --diff-filter=D -- src/pages/`) or from the Anglesite template, then add content.

## Blog archive strategy

When the blog pages are restored: the listing page (`/blog/`) shows posts from the last 30 days, newest first. Older posts live at `/blog/archive/`, also newest first. This keeps the main blog page fresh without deleting anything.

Posts with `draft: true` are excluded from both pages in production builds.

## Structured data

`src/layouts/BaseLayout.astro` writes one JSON-LD block per page as a `@graph`: the page's own entity (its `jsonLd` prop, or a basic `WebPage`) plus a `BreadcrumbList` built from the URL path. The main entity gets `dateModified` from `src/lib/last-modified.ts` unless the page sets it.

`src/lib/last-modified.ts` gives a page's date as the newest git commit that touched its source files. The sitemap `lastmod` uses the same function. When a page renders content from another file, add that file to `EXTRA_SOURCES` in that module.

## Agent files

- `scripts/generate-markdown-mirrors.ts` runs after each build. For each indexed page it writes `<path>/index.md` beside `index.html`: YAML frontmatter (`title`, `description`, `canonical`, `doc_version` from `package.json`, `last_updated` from git), the `<main>` content as Markdown, and a short `## Sitemap` section. It also writes `/sitemap.md`, which ends with a `## Site files` list (`llms.txt`, `AGENTS.md`, `rss.xml`, `sitemap-index.xml`) so that a14y `discovery.indexed` finds those files in an index. `BaseLayout.astro` adds `<link rel="alternate" type="text/markdown">` to each indexed page. The mirrors are build output only; they are not committed. With `AGENTIC_CRAWLERS=block` in `.site-config`, the script writes no mirrors and no `sitemap.md`, and the layout leaves out the link.
- `public/llms.txt` is generated after each build by `scripts/generate-llms-txt.ts`, after the mirrors. Its page links point at the `index.md` mirrors. Do not edit it by hand. This script came from the Anglesite template; if `/anglesite:update` replaces it, add the mirror links again.
- Content negotiation (owner decision, 2026-12-08, replaces an earlier "not done" note): a request for a page with `Accept: text/markdown` gets that page's Markdown mirror at the page URL (a14y `markdown.content-negotiation`). `worker/markdown-entry.js` does this; see **Worker entry** and **Worker cost** in `docs/cloudflare.md`. Options weighed:
  - Cloudflare [Markdown for Agents](https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/): a zone setting with no code, but it needs the Pro plan or higher. The `dwk.io` zone is on Free, where `content_converter` is not editable. If the zone moves to Pro, this setting could replace the Worker.
  - A Worker with `assets.run_worker_first: ["/", "/*/"]` (chosen). Page views count as Worker requests (free plan: 100,000 a day, then 429 errors on pages). `_headers` rules still apply to responses from `env.ASSETS.fetch()`. `scripts/add-worker-entry.ts` adds `main` back to `dist/client/wrangler.json`.
- `public/AGENTS.md` is written by hand. It tells AI agents how to install, configure and use Anglesite (a14y checks `agents-md.exists` and `agents-md.has-min-sections`). Keep its `## Installation`, `## Configuration` and `## Usage` headings. When the install steps or the command list change, update it with `getting-started.astro`.

## Icons and security.txt

- `public/favicon.svg` is the main icon. `public/favicon.ico` (16, 32 and 48 px PNGs in one ICO) is for tools and old browsers that ask for `/favicon.ico`. It was rendered from the SVG; if the SVG changes, render it again. `BaseLayout` links both.
- `/.well-known/security.txt` ([RFC 9116](https://www.rfc-editor.org/rfc/rfc9116)) comes from `src/pages/.well-known/security.txt.ts`. Each build sets `Expires` to 360 days ahead, so a deploy renews it. Contacts: the first `PII_EMAIL_ALLOW` address in `.site-config` and the `/contact/` page. `public/_headers` gives it `charset=utf-8`.

## Share images (Open Graph)

- `BaseLayout` sets `og:image` in this order: the page's `image` prop, then `public/images/og/<page>.png` if that file exists, then `public/og-image.png` (the site-wide image).
- `npm run ai-og` makes the per-page images with [satori](https://github.com/vercel/satori) (`scripts/satori-og.ts`, `scripts/og-templates.ts`). It finds a page only when its title is a plain string, so pages with a computed title (website types, form error pages) use the site-wide image. Run it again when you change a page title, then commit `public/images/og/`.
- `npm run ai-images` makes `public/og-image.png` and `public/apple-touch-icon.png`.

## Output

`static` mode in Astro config. All pages pre-rendered at build time. Keystatic integration runs server-side in dev mode only.

## Keeping in sync with the Anglesite plugin

This marketing site tracks the Anglesite plugin at `/Users/dwk/Developer/github.com/anglesite/`. When a new plugin version is released, update this site:

### What to check

| Plugin change | Marketing site update |
|---|---|
| New or removed skill | `documentation.astro` reference, `getting-started.astro` command list, `index.astro` feature cards, `public/AGENTS.md` command table |
| New platform support (import, etc.) | `index.astro` cards, `about.astro` differentiators |
| Business/site type count changed | `index.astro` ("56 site types"), `about.astro` ("56 site types") |
| Version bump with CHANGELOG entry | `releases.astro` — add a new `<section class="release">` block |
| License change | `index.astro`, `about.astro`, `releases.astro` |
| Breaking change or renamed command | `setup.astro` command list, relevant feature cards, `public/AGENTS.md` |
| Install steps changed | `getting-started.astro`, `public/AGENTS.md` |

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

# Cloudflare

## Workers project

- Project name: stored in `.site-config` as `CF_PROJECT_NAME` (matches the `name` field in `wrangler.jsonc`)
- Deployed as **Cloudflare Workers Static Assets** via the `@astrojs/cloudflare` adapter
- Connected to GitHub via Cloudflare Workers Builds (dashboard setup)
- Production branch: `main` — push triggers auto-deploy
- Preview branches: any non-`main` branch creates a preview at `branch.CF_PROJECT_NAME.workers.dev`
- Build command: `npm run build && npm run predeploy`
- Workers Builds clones with depth 1. The `prebuild` script (`scripts/ensure-git-history.ts`) fetches the full git history so page dates (sitemap `lastmod`, JSON-LD `dateModified`) are correct. If the fetch fails, the build continues and the dates fall back to the newest commit.
- Build output: `dist/client/` (static files). The adapter writes the deploy config to `dist/client/wrangler.json`, and it copies `compatibility_*`, `observability` and the `assets` options from `wrangler.jsonc`. It does not copy `main` or `assets.binding`, so `scripts/add-worker-entry.ts` (in `postbuild`) adds them. See **Worker entry** below.
- **Worker entry:** `worker/markdown-entry.js`. When a page request asks for Markdown (`Accept: text/markdown`), it returns that page's Markdown mirror (`/path/index.md`) at the page URL. Other requests go to the template's `worker/site-entry.js` (membership, A/B tests, consent, IndieWeb; each does nothing until its skill sets it up). `/anglesite:update` can replace `site-entry.js` without losing the Markdown part. Negotiation follows [Cloudflare's Markdown for Agents](https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/) rules: `text/markdown` must rank at least as high as `text/html`, so browsers get HTML. Responses add `Vary: Accept`. That built-in zone setting (`content_converter`) is not available on the Free zone plan, so the Worker does this.
- **Worker cost:** `assets.run_worker_first: ["/", "/*/"]` runs the Worker only for page URLs. Files (`/_astro/*`, images, `.md`, `.xml`) skip it and are free. Each page request counts toward the Workers limit: 100,000 a day on the free plan. Above that, page requests get HTTP 429 until the next day ([Cloudflare docs](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)). In December 2026 the whole `dwk.io` zone had 3,000–28,000 requests a day.
- **Webmention (on):** the code for replies from other sites is from the plugin's template: `worker/webmention-inbox.js`, `worker/webmention-photo.js` and the `/webmention` part of `worker/site-entry.js`. Its parts:
  1. The D1 database and the queue, both named `anglesite-webmention`. The Worker makes the table on the first reply.
  2. The `d1_databases`, `queues` and `vars.SITE_URL` blocks in `wrangler.jsonc`. The adapter copies them to the deploy config. Previews use the same database and queue as the live site, and only a deploy from `main` connects the Worker to the queue as its reader.
  3. `INDIEWEB_WEBMENTION=true` in `.site-config`. The pages then tell other sites where to send a reply.
  4. The text on `/privacy/` about what the database keeps. Change it if the columns in `worker/webmention-inbox.js` change.

  To turn replies off, remove 2 and 3, the "Replies" card on `/live/` and the link on `/indie-web/`. `/webmention` is then an unknown page.

  A reply shows only after an approval: `npm run ai-webmentions -- list`, then `approve <id>` or `hide <id>`. The site shows its own copy of the photo (256 KB at most), so visitors' browsers do not contact the sender's website. `photo <id>` saves the copy, to look at before the approval. Not set up here: IndieAuth and Micropub. `site-entry.js` imports their packages, so the packages must be installed. The template's `WEBAUTHN` Durable Object and its cron are for them, so `wrangler.jsonc` leaves both out.
- `_headers` still applies: responses from `env.ASSETS.fetch()` keep the `_headers` rules (tested with `wrangler dev -c dist/client/wrangler.json`).
- Unknown URLs: `assets.not_found_handling: "404-page"` in `wrangler.jsonc` serves `404.html` with status 404. Without it, Cloudflare sends an empty 404.
- Internal links end in `/` (for example `/about/`). Cloudflare answers `/about` with a 307 redirect to `/about/`.
- No KV binding for Astro sessions: `astro.config.ts` sets `session: { driver: sessionDrivers.lruCache() }` because the site does not use sessions. Without it, `@astrojs/cloudflare` adds a `SESSION` KV binding with no ID, and Wrangler fails on upload with "a namespace with this account ID and title already exists [code: 10014]".

## Custom domain

Configured during `/anglesite:deploy` after the first publish. Stored in `.site-config` as `SITE_DOMAIN`.

### Domain options (handled during first `/anglesite:deploy`)

**Buy a new domain** — Cloudflare Registrar sells domains at cost (no markup). Search and purchase at `dash.cloudflare.com → Domains → Register`. Payment method required on Cloudflare account.

**Transfer an existing domain** — Move a domain from another registrar to Cloudflare. Requires: domain unlocked at current registrar, authorization/EPP code. Transfers extend registration by 1 year. Usually completes within hours, can take up to 5 days.

**Point an existing domain** — Keep the domain at its current registrar but use Cloudflare's nameservers for DNS. Add the domain via the Cloudflare dashboard and update nameservers at the current registrar. Propagation usually takes minutes, can take up to 48 hours.

### DNS management

DNS records are managed via the Cloudflare dashboard or `/anglesite:domain`. The owner is never asked to add, remove, or modify DNS records directly. The webmaster explains what will be done and why before each change, and confirms what was done after.

Typical configuration after domain is on Cloudflare:

- Worker custom domain attaches a CNAME (or AAAA for an apex) automatically when added under **Workers & Pages → your Worker → Domains & Routes → Add Custom Domain**
- SSL certificate: provisioned automatically (free)
- Email records (MX, SPF, DKIM, DMARC) added via `/anglesite:domain`
- Verification records (Bluesky, Google) added via `/anglesite:domain`

## Web Analytics

Cloudflare auto-injects the Web Analytics beacon for sites served by a Worker on a Cloudflare-managed domain. No additional configuration needed. Privacy-first: no cookies, no personal data collected.

Dashboard: `https://dash.cloudflare.com/?to=/:account/web-analytics`

## MCP

The Cloudflare MCP is provided by the Claude.ai built-in integration (claude.ai Cloudflare Developer Platform). No local `.mcp.json` needed — it's always available when using Claude Code with a claude.ai account.

## Staging previews

Cloudflare Workers Builds creates preview deploys for any branch that isn't `main`. A feature branch gets a preview at:

```text
branch-name.CF_PROJECT_NAME.workers.dev
```

Use previews for:

- First-time review before going live
- Testing major changes before publishing
- Showing the owner changes before they're public

## Rollback

If a deploy breaks something:

**Quick rollback via Cloudflare dashboard:**

1. Open the Cloudflare dashboard
2. Go to **Workers & Pages** → your Worker → **Deployments** (or **Versions**)
3. Find the last working deploy
4. Click **Rollback** (or **Promote** that version back to production)

This instantly reverts the live site. The broken code is still in git — you'll need to fix it and redeploy.

**Rollback via git:**
If the issue is in a recent commit, revert it on a branch and merge that branch into `main` with a pull request. The merge triggers a new deploy:

```sh
git switch -c revert/YYYY-MM-DD origin/main
```

```sh
git revert HEAD
```

```sh
git push -u origin revert/YYYY-MM-DD
```

```sh
gh pr create --fill --base main
```

**When to use which:**

- **Dashboard rollback** — Immediate fix, site is down or broken, need it fixed in seconds
- **Git revert** — The code change caused the issue, you want a clean history

## Security headers

Defined in `public/_headers`. Applied to all routes:

- `Content-Security-Policy` — only self + Cloudflare Insights
- `Strict-Transport-Security: max-age=31536000` — browsers use HTTPS only for this host for 1 year. Set here, not with the zone's HSTS setting, because the zone setting also applies to `dwk.io` and every other subdomain. No `includeSubDomains` and no `preload`: preload is hard to undo ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security)).
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` — blocks camera, microphone, geolocation, payment, interest-cohort

Caching: `/*` keeps Cloudflare's default `max-age=0, must-revalidate`. `/_astro/*` (hashed file names) detaches it with `! Cache-Control` and sets `max-age=31536000, immutable`. Without the detach, Cloudflare joins both values and browsers use the first one ([Cloudflare docs](https://developers.cloudflare.com/workers/static-assets/headers/#detach-a-header)).

Content type: Cloudflare sends `text/html` with no charset. The `/` and `/*/` rules set `Content-Type: text/html; charset=utf-8` on HTML pages (a14y check `http.content-type-html`). These patterns match only trailing-slash URLs, so CSS, JS, XML, TXT and image files keep their own type. If you add a page whose URL does not end in `/`, it does not get this header.

Markdown: `/*.md` sends `Content-Type: text/markdown; charset=utf-8`. The page mirrors (`/index.md` and `/*/index.md`) also send `Link: <page URL>; rel="canonical"`, so search engines index the HTML page, not the mirror.

CSP `script-src` has `'wasm-unsafe-eval'` because the search on `/search/` runs as WebAssembly ([Pagefind docs](https://pagefind.app/docs/hosting/)). It does not allow `eval()` in JavaScript. Inline scripts stay blocked, so a page script must be a normal Astro `<script>`, not `is:inline`.

CSP `form-action` allows `'self'` and the contact Worker origin (`CONTACT_WORKER_URL`). `script-src` and `frame-src` allow `challenges.cloudflare.com` for Turnstile.

## Contact form

The `/contact/` form posts to a separate Worker, `contact-form` (`worker/`), at `https://contact-form.8k9dgysp29.workers.dev`. See `docs/workflows/contact.md`.

- **Email Routing** is on for the `anglesite.dwk.io` subdomain only. It added MX (`route1/2/3.mx.cloudflare.net`) and SPF TXT records on `anglesite.dwk.io`, and a DKIM TXT record at `cf2024-1._domainkey.dwk.io`. The apex `dwk.io` MX and SPF records (iCloud) are unchanged.
- **Sending** uses the `send_email` binding, from `contact@anglesite.dwk.io` to a verified destination address. This is free on the Workers Free plan ([pricing](https://developers.cloudflare.com/email-service/platform/pricing/)).
- **Turnstile** widget "Anglesite contact form" (managed mode), hostname `anglesite.dwk.io`. The site key is in `.site-config`. The secret is a Worker secret only.
- **Rate limit** uses the Workers Rate Limiting binding `RATE_LIMITER`, namespace id `2001`: 3 posts a minute from one IP address, approximate and counted per location. Namespace ids are shared across the account, so do not reuse `2001` (the `dwk` Worker uses `1`, and `review-form` uses `2002`).
- **Deploy** with `npx wrangler deploy --config worker/wrangler.toml`. Without `--config`, Wrangler uses the site's redirected config and redeploys the site Worker.

## Review form

The `/review/` form posts to the `review-form` Worker (`worker/review-worker.js`, `worker/review-wrangler.toml`) at `https://review-form.8k9dgysp29.workers.dev`. It uses the same Turnstile widget and Email Routing setup as the contact form, sends from `reviews@anglesite.dwk.io`, and uses rate-limit namespace `2002`. See `docs/workflows/testimonials.md`.

## Newsletter

There is no newsletter service. `/subscribe/` is a follow page (release Atom feed and site RSS) with no form; `/subscribe/thanks/` redirects to it (`public/_redirects`). `worker/subscribe-worker.js` and `worker/subscribe-wrangler.toml` are unused template files, kept for `/anglesite:newsletter`.

## Troubleshooting

- **Deploy fails:** Check the Cloudflare Workers build log in the dashboard. Common: build command error, missing dependency.
- **Site not updating:** Cloudflare cache. Wait 1–2 minutes or purge cache in dashboard.
- **DNS not resolving:** Propagation can take up to 48 hours (usually minutes). Check nameserver configuration.
- **Domain transfer stuck:** Check email for transfer confirmation from previous registrar. Some registrars require manual approval.
- **SSL not working:** Cloudflare provisions SSL automatically. If it shows "pending", wait 15 minutes. Check that the domain's DNS is proxied (orange cloud icon in Cloudflare DNS settings).
- **CSP errors in console:** A script or style is loading from an unapproved domain. Check `_headers`.
- **Push rejected:** Run `git pull --rebase origin main` then retry push.

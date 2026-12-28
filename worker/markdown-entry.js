/**
 * Cloudflare Worker entry: Markdown content negotiation, then the template's
 * site-entry.js (membership, A/B tests, consent, IndieWeb), unchanged.
 *
 * When a request for a page asks for Markdown (`Accept: text/markdown`),
 * this returns the page's Markdown mirror (/path/index.md, written by
 * scripts/generate-markdown-mirrors.ts) at the page's own URL. Every other
 * request goes to site-entry.js as before.
 *
 * wrangler.jsonc `assets.run_worker_first` limits this Worker to page URLs
 * ("/" and "/*\/"), "/webmention" and "/webmention/photo/*". Files (/_astro/*, images, .md, .xml)
 * skip the Worker.
 *
 * Kept separate from site-entry.js so `/anglesite:update` can replace that
 * template file without losing this.
 *
 * a14y check: markdown.content-negotiation (https://a14y.dev)
 * Negotiation follows Cloudflare's Markdown for Agents rules:
 * https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/
 */

import site from "./site-entry.js";

const MARKDOWN_TYPES = ["text/markdown", "text/x-markdown"];

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (
      (request.method === "GET" || request.method === "HEAD") &&
      url.pathname.endsWith("/") &&
      prefersMarkdown(request.headers.get("Accept"))
    ) {
      const mirrorUrl = new URL(`${url.pathname}index.md`, url.origin);
      const mirror = await env.ASSETS.fetch(new Request(mirrorUrl, request));
      // No mirror (noindex page, or AGENTIC_CRAWLERS=block): serve HTML as usual.
      if (mirror.ok) return markdownResponse(mirror, mirrorUrl.pathname);
    }

    const response = await site.fetch(request, env, ctx);
    // The same URL can now return HTML or Markdown, so caches must key on Accept.
    const out = new Response(response.body, response);
    out.headers.append("Vary", "Accept");
    return out;
  },

  // Checks the webmentions that POST /webmention put in the queue. Cloudflare
  // calls this only when wrangler.jsonc has a queue consumer.
  queue: site.queue,
};

/**
 * True when the Accept header ranks Markdown at least as high as HTML.
 * `text/markdown` → true. A browser's `text/html,…,*\/*;q=0.8` → false.
 * Exported for tests.
 */
export function prefersMarkdown(accept) {
  if (!accept) return false;
  let markdown = 0;
  let html = 0;
  let any = 0;
  for (const part of accept.split(",")) {
    const [type, ...params] = part.trim().toLowerCase().split(";");
    const qParam = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
    const q = qParam ? Number.parseFloat(qParam.slice(2)) : 1;
    if (!Number.isFinite(q)) continue;
    const t = type.trim();
    if (MARKDOWN_TYPES.includes(t)) markdown = Math.max(markdown, q);
    else if (t === "text/html") html = Math.max(html, q);
    else if (t === "*/*" || t === "text/*") any = Math.max(any, q);
  }
  // text/html listed: compare with it. Otherwise compare with a wildcard.
  return markdown > 0 && markdown >= (html || any);
}

function markdownResponse(mirror, mirrorPath) {
  const out = new Response(mirror.body, mirror);
  out.headers.set("Content-Type", "text/markdown; charset=utf-8");
  out.headers.set("Content-Location", mirrorPath);
  out.headers.set("X-Content-Type-Options", "nosniff");
  out.headers.append("Vary", "Accept");
  return out;
}

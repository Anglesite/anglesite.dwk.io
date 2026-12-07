/**
 * Generate public/llms.txt from the built site, using generateLlmsTxt
 * from scripts/seo.ts. Reads SITE_NAME / SITE_DOMAIN / AGENTIC_CRAWLERS
 * from .site-config and crawls the build output (dist/client/ or dist/)
 * for page metadata.
 *
 * Under AGENTIC_CRAWLERS=allow it first writes a Markdown mirror of each
 * page and /sitemap.md (scripts/generate-md-mirrors.ts), and llms.txt links
 * to those mirrors.
 *
 * Runs automatically after `npm run build` (the "postbuild" script).
 * Run by hand via: npm run ai-llms
 */
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { resolveDistDir } from "./dist-dir.ts";
import { generateLlmsTxt, type AgenticCrawlersPolicy, type PageSeoData } from "./seo.ts";
import { generateMarkdownMirrors, mirrorUrlFor, type MirrorPage } from "./generate-md-mirrors.ts";

// dist/client/ with the Cloudflare adapter; see scripts/dist-dir.ts.
const DIST = resolveDistDir("dist");
// Write to public/ (the committed copy, served by the dev server) and to the
// build output (the copy that is deployed). public/ is copied into the
// build before this script runs, so without the second write the deployed
// file would be the stale committed one.
const OUT = join(process.cwd(), "public", "llms.txt");
const BUILT_OUT = join(DIST, "llms.txt");

function readConfig(): Record<string, string> {
  const path = join(process.cwd(), ".site-config");
  if (!existsSync(path)) return {};
  const out: Record<string, string> = {};
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

function walkHtml(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (entry.startsWith("_") || entry === "keystatic") continue;
    const full = join(dir, entry);
    const s = statSync(full);
    if (s.isDirectory()) walkHtml(full, acc);
    else if (entry.endsWith(".html")) acc.push(full);
  }
  return acc;
}

function urlFor(file: string): string {
  const rel = relative(DIST, file).replace(/\\/g, "/");
  if (rel === "index.html") return "/";
  if (rel.endsWith("/index.html")) return "/" + rel.slice(0, -"index.html".length);
  return "/" + rel;
}

function getTitle(html: string): string | undefined {
  return html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
}

function getDesc(html: string): string | undefined {
  // Tolerate apostrophes inside double-quoted attribute values.
  const re =
    /<meta\s+[^>]*name=["']description["'][^>]*content=(?:"([^"]*)"|'([^']*)')[^>]*\/?>/i;
  const m = html.match(re);
  return m?.[1] ?? m?.[2];
}

const config = readConfig();
const agenticCrawlers: AgenticCrawlersPolicy =
  (config.AGENTIC_CRAWLERS as AgenticCrawlersPolicy) || "allow";

if (!existsSync(DIST)) {
  console.error("dist/ not found — run `npm run build` first.");
  process.exit(1);
}

const siteName = config.SITE_NAME ?? "Site";
const siteUrl = config.SITE_DOMAIN ? `https://${config.SITE_DOMAIN}` : "";

// Site-wide description from the homepage's meta description, fallback constant.
const indexHtml = existsSync(join(DIST, "index.html"))
  ? readFileSync(join(DIST, "index.html"), "utf8")
  : "";
const description =
  getDesc(indexHtml) ?? `Pages on ${siteName}.`;

function isNoindex(html: string): boolean {
  return /<meta\s+[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html);
}

const sitePages: MirrorPage[] = walkHtml(DIST)
  .filter((f) => !f.includes("/404.html") && !f.includes("/menu/kiosk/"))
  .flatMap((file) => {
    const html = readFileSync(file, "utf8");
    if (isNoindex(html)) return [];
    const title = getTitle(html);
    const desc = getDesc(html);
    return title && desc ? [{ url: urlFor(file), file, title, description: desc }] : [];
  })
  .sort((a, b) => a.url.localeCompare(b.url));

// llms.txt links to the Markdown mirrors (written below, before llms.txt).
const pages: PageSeoData[] = sitePages.map((p) => ({
  url: mirrorUrlFor(p.url),
  title: p.title,
  description: p.description,
}));

const out = generateLlmsTxt({
  siteName,
  siteUrl,
  description,
  pages,
  agenticCrawlers,
});

if (out === null) {
  console.log(
    `AGENTIC_CRAWLERS=${agenticCrawlers} → not writing llms.txt. Removing existing file if present.`,
  );
  const { unlinkSync } = await import("node:fs");
  for (const file of [OUT, BUILT_OUT]) {
    if (existsSync(file)) {
      unlinkSync(file);
      console.log(`Removed ${file}`);
    }
  }
  process.exit(0);
}

const mirrors = generateMarkdownMirrors(DIST, sitePages, { siteUrl, siteName, description });
console.log(`Wrote ${mirrors} Markdown mirrors and sitemap.md to ${DIST}.`);

for (const file of [OUT, BUILT_OUT]) {
  writeFileSync(file, out, "utf8");
  console.log(`Wrote ${file} — ${pages.length} pages, ${out.length} bytes.`);
}

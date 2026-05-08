/**
 * SEO audit runner. Crawls dist/, runs auditPage / auditSite /
 * validateSitemap / auditRobotsTxt / auditChunkability, prints a
 * formatted markdown report on stdout, summary on stderr.
 *
 * Wraps the bundled seo.ts helpers with site-local fixes:
 *   - tolerant meta extraction (handles apostrophes inside content="")
 *   - sitemap path normalization (matches validateSitemap canonicalization)
 *   - skips noindex pages from length and og:image checks
 *
 * Run via: npm run ai-seo
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import {
  auditPage,
  auditSite,
  validateSitemap,
  auditRobotsTxt,
  auditChunkability,
  formatSeoReport,
  type PageSeoData,
  type SeoIssue,
  type AgenticCrawlersPolicy,
} from "./seo.ts";

const SITE_URL = "https://anglesite.dwk.io";
const DIST = join(process.cwd(), "dist");

function readSiteConfig(): Record<string, string> {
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

// Tolerates apostrophes inside double-quoted attribute values (the bundled
// auditPage regex uses [^"'] which truncates at the first ' — e.g. "I'm").
function extractMeta(html: string, prop: string, attr: "name" | "property"): string | undefined {
  const re = new RegExp(
    `<meta\\s+[^>]*${attr}=["']${prop}["'][^>]*content=(?:"([^"]*)"|'([^']*)')[^>]*/?>` +
      `|<meta\\s+[^>]*content=(?:"([^"]*)"|'([^']*)')[^>]*${attr}=["']${prop}["'][^>]*/?>`,
    "i",
  );
  const m = html.match(re);
  return m ? (m[1] ?? m[2] ?? m[3] ?? m[4]) : undefined;
}

function extractTitle(html: string): string | undefined {
  return html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
}

function hasJsonLd(html: string): boolean {
  return /<script[^>]+type=["']application\/ld\+json["']/i.test(html);
}

function isNoindex(html: string): boolean {
  return /<meta\s+[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html);
}

const config = readSiteConfig();
const agenticCrawlers: AgenticCrawlersPolicy =
  (config.AGENTIC_CRAWLERS as AgenticCrawlersPolicy) || "allow";

const htmlFiles = walkHtml(DIST).filter((f) => !f.includes("/404.html"));
console.error(`Auditing ${htmlFiles.length} HTML files…`);

const allIssues: SeoIssue[] = [];
const pageData: PageSeoData[] = [];
const pagesWithoutJsonLd: string[] = [];

for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const url = urlFor(file);
  // Skip noindex pages — search engines won't index them, so the SEO
  // length and og:image checks don't apply.
  if (isNoindex(html)) continue;

  // Drop bundled auditPage's title-length/description-length issues —
  // its regex truncates at apostrophes. We recompute below from a
  // tolerant extractor.
  const pageIssues = auditPage(html, url).filter(
    (i) => i.code !== "title-length" && i.code !== "description-length",
  );
  allIssues.push(...pageIssues);
  allIssues.push(...auditChunkability(html, url));
  if (!hasJsonLd(html)) pagesWithoutJsonLd.push(url);

  const title = extractTitle(html);
  const desc = extractMeta(html, "description", "name");
  if (title) {
    if (title.length < 30) {
      allIssues.push({
        code: "title-length",
        severity: "warning",
        message: `Title is too short (${title.length} chars, aim for 30–60)`,
        page: url,
      });
    } else if (title.length > 60) {
      allIssues.push({
        code: "title-length",
        severity: "warning",
        message: `Title is too long (${title.length} chars, aim for 30–60)`,
        page: url,
      });
    }
  }
  if (desc) {
    if (desc.length < 50) {
      allIssues.push({
        code: "description-length",
        severity: "warning",
        message: `Meta description is too short (${desc.length} chars, aim for 50–160)`,
        page: url,
      });
    } else if (desc.length > 160) {
      allIssues.push({
        code: "description-length",
        severity: "warning",
        message: `Meta description is too long (${desc.length} chars, aim for 50–160)`,
        page: url,
      });
    }
  }

  pageData.push({ url, title, description: desc });
}

allIssues.push(...auditSite(pageData));

// Sitemap
const sitemapPath = existsSync(join(DIST, "sitemap-0.xml"))
  ? join(DIST, "sitemap-0.xml")
  : join(DIST, "sitemap-index.xml");
if (existsSync(sitemapPath)) {
  const xml = readFileSync(sitemapPath, "utf8");
  const builtPages = pageData.map((p) =>
    p.url === "/" ? "/" : p.url.replace(/\/$/, ""),
  );
  allIssues.push(...validateSitemap(xml, builtPages, SITE_URL));
} else {
  allIssues.push({
    severity: "critical",
    code: "sitemap-missing",
    message: "No sitemap-index.xml or sitemap-0.xml in dist/",
    page: "sitemap.xml",
  });
}

// robots.txt
const robotsPath = join(DIST, "robots.txt");
if (existsSync(robotsPath)) {
  const robots = readFileSync(robotsPath, "utf8");
  allIssues.push(...auditRobotsTxt(robots, SITE_URL, agenticCrawlers));
} else {
  allIssues.push({
    severity: "warning",
    code: "robots-missing",
    message: "No robots.txt in dist/",
    page: "robots.txt",
  });
}

// llms.txt drift check
const llmsPath = join(DIST, "llms.txt");
if (agenticCrawlers === "block" && existsSync(llmsPath)) {
  allIssues.push({
    severity: "warning",
    code: "llms-drift",
    message:
      "llms.txt exists but AGENTIC_CRAWLERS=block — delete public/llms.txt to match policy",
    page: "llms.txt",
  });
}
if (agenticCrawlers === "allow" && !existsSync(llmsPath)) {
  allIssues.push({
    severity: "nice-to-have",
    code: "llms-missing",
    message:
      "AGENTIC_CRAWLERS=allow but no llms.txt — generate public/llms.txt for AI search visibility",
    page: "llms.txt",
  });
}

// JSON-LD coverage
if (pagesWithoutJsonLd.length) {
  allIssues.push({
    severity: "warning",
    code: "schema-missing",
    message: `${pagesWithoutJsonLd.length} pages have no Schema.org JSON-LD`,
    page: pagesWithoutJsonLd.slice(0, 30).join(", ") +
      (pagesWithoutJsonLd.length > 30 ? `, …${pagesWithoutJsonLd.length - 30} more` : ""),
  });
}

console.log(formatSeoReport(allIssues));
console.error(
  `\nDone. ${allIssues.filter((i) => i.severity === "critical").length} critical, ` +
    `${allIssues.filter((i) => i.severity === "warning").length} warnings, ` +
    `${allIssues.filter((i) => i.severity === "nice-to-have").length} nice-to-have.`
);

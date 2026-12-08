/**
 * Write a Markdown copy ("mirror") of each built page, plus /sitemap.md.
 *
 * For every dist/client/<path>/index.html that search engines may index,
 * this writes dist/client/<path>/index.md with:
 *   - YAML frontmatter: title, description, canonical, doc_version, last_updated
 *   - the page's <main> content, converted to Markdown
 *   - a short "## Sitemap" section with links to /sitemap.md and the main pages
 *
 * BaseLayout.astro links each page to its mirror with
 * <link rel="alternate" type="text/markdown">, and public/_headers sends a
 * rel="canonical" Link header that points the mirror back at the HTML page.
 *
 * Runs in "postbuild", before generate-llms-txt.ts (which links to the mirrors).
 * Writes nothing when .site-config has AGENTIC_CRAWLERS=block (see CLAUDE.md).
 * Agent-readability checks: https://a14y.dev
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { load } from "cheerio";
import { NodeHtmlMarkdown } from "node-html-markdown";
import { resolveDistDir } from "./dist-dir.ts";
import { lastModified } from "../src/lib/last-modified.ts";

const DIST = resolveDistDir("dist");
const SITE = "https://anglesite.dwk.io";
const DOC_VERSION: string = JSON.parse(readFileSync("package.json", "utf8")).version;
const BUILD_TIME = new Date().toISOString();

// Mirrors are an agent surface: the owner turns them off with AGENTIC_CRAWLERS=block.
// The build empties dist/ first, so no old mirrors remain.
const siteConfig = existsSync(".site-config") ? readFileSync(".site-config", "utf8") : "";
if (siteConfig.match(/^AGENTIC_CRAWLERS=(.*)$/m)?.[1]?.trim() === "block") {
  console.log("AGENTIC_CRAWLERS=block → not writing Markdown mirrors or sitemap.md.");
  process.exit(0);
}

/** Main pages listed in each mirror's "## Sitemap" section (same as the site nav). */
const MAIN_PAGES: [string, string][] = [
  ["/", "Home"],
  ["/about/", "About"],
  ["/getting-started/", "Getting Started"],
  ["/documentation/", "Documentation"],
  ["/releases/", "Releases"],
  ["/glossary/", "Glossary"],
];

const nhm = new NodeHtmlMarkdown({ bulletMarker: "-", codeFence: "```", maxConsecutiveNewlines: 2 });

interface Mirror {
  url: string; // HTML page URL path, ends in "/"
  mdUrl: string; // mirror URL path
  title: string;
  description: string;
}

function walkHtml(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (entry.startsWith("_") || entry === "keystatic" || entry === "pagefind") continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walkHtml(full, acc);
    else if (entry === "index.html") acc.push(full);
  }
  return acc;
}

const mdUrlFor = (url: string) => `${url}index.md`;

/** YAML double-quoted scalar. */
const yaml = (s: string) => JSON.stringify(s);

/** Remove the " — Anglesite"-style suffix used in <title>. */
const shortTitle = (t: string) => t.split(/ [—|–] /)[0];

const mirrors: Mirror[] = [];
const sizeWarnings: string[] = [];

for (const file of walkHtml(DIST)) {
  const html = readFileSync(file, "utf8");
  const $ = load(html);

  if (/noindex/i.test($('meta[name="robots"]').attr("content") ?? "")) continue;
  const main = $("main").first();
  if (main.length === 0) continue;

  const rel = relative(DIST, file).replace(/\\/g, "/");
  const url = "/" + rel.slice(0, -"index.html".length);
  const title = $("title").first().text().trim();
  const description = $('meta[name="description"]').attr("content")?.trim() ?? "";

  // Keep only the content an agent needs.
  main.find("script, style, noscript, template, svg, nav, header, footer, aside, [data-pagefind-ignore]").remove();
  main.find("img").each((_, el) => {
    const src = $(el).attr("src");
    if (src?.startsWith("/")) $(el).attr("src", SITE + src);
  });
  main.find("a[href]").each((_, el) => {
    const href = $(el).attr("href")!;
    if (href.startsWith("/")) $(el).attr("href", SITE + href);
    else if (href.startsWith("#")) $(el).attr("href", SITE + url + href);
  });

  const body = nhm.translate(main.html() ?? "").trim();
  const sitemap = [
    "## Sitemap",
    "",
    `- [Full sitemap](${SITE}/sitemap.md)`,
    ...MAIN_PAGES.filter(([p]) => p !== url).map(([p, label]) => `- [${label}](${SITE}${mdUrlFor(p)})`),
  ].join("\n");

  const md = [
    "---",
    `title: ${yaml(title)}`,
    `description: ${yaml(description)}`,
    `canonical: ${yaml(SITE + url)}`,
    `doc_version: ${yaml(DOC_VERSION)}`,
    `last_updated: ${yaml(lastModified(url) ?? BUILD_TIME)}`,
    "---",
    "",
    body,
    "",
    sitemap,
    "",
  ].join("\n");

  writeFileSync(join(DIST, rel.replace(/index\.html$/, "index.md")), md, "utf8");
  mirrors.push({ url, mdUrl: mdUrlFor(url), title, description });

  // a14y wants the mirror at least 30% smaller than the HTML page.
  if (Buffer.byteLength(md) > Buffer.byteLength(html) * 0.7) sizeWarnings.push(url);
}

// /sitemap.md: every mirror, grouped by top-level section.
mirrors.sort((a, b) => a.url.localeCompare(b.url));
const groups = new Map<string, Mirror[]>();
for (const m of mirrors) {
  const segs = m.url.split("/").filter(Boolean);
  const key = segs.length > 1 ? segs[0] : "";
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key)!.push(m);
}
const sitemapLines = [
  "# Anglesite sitemap",
  "",
  `Markdown copies of every page on ${SITE}. Each page is also at its URL without \`index.md\`.`,
  "",
];
for (const [key, list] of groups) {
  const parent = mirrors.find((m) => m.url === `/${key}/`);
  sitemapLines.push(`## ${key === "" ? "Pages" : parent ? shortTitle(parent.title) : key}`, "");
  for (const m of parent ? [parent, ...list] : list) {
    if (key === "" && m.url !== "/" && groups.has(m.url.slice(1, -1))) continue; // listed under its own section
    sitemapLines.push(`- [${shortTitle(m.title)}](${SITE}${m.mdUrl}): ${m.description}`);
  }
  sitemapLines.push("");
}
// Site files that are not pages. a14y (discovery.indexed) fails a URL that
// no index (sitemap.xml, llms.txt, sitemap.md) lists. llms.txt may link only
// to .md files, so these go here. List only files the build wrote.
const SITE_FILES: [path: string, name: string, about: string][] = [
  ["/llms.txt", "llms.txt", "a short guide to this site for AI agents"],
  ["/AGENTS.md", "AGENTS.md", "how AI agents install and use Anglesite"],
  ["/rss.xml", "RSS feed", "new release notes and posts"],
  ["/sitemap-index.xml", "XML sitemap", "every page, for search engines"],
];
const siteFiles = SITE_FILES.filter(([path]) => existsSync(join(DIST, path)));
if (siteFiles.length) {
  sitemapLines.push("## Site files", "");
  for (const [path, name, about] of siteFiles) sitemapLines.push(`- [${name}](${SITE}${path}): ${about}`);
  sitemapLines.push("");
}
writeFileSync(join(DIST, "sitemap.md"), sitemapLines.join("\n"), "utf8");

console.log(`Wrote ${mirrors.length} Markdown mirrors and sitemap.md to ${DIST}.`);
if (sizeWarnings.length) {
  console.warn(`WARN: mirror is not 30% smaller than its HTML page: ${sizeWarnings.join(", ")}`);
}

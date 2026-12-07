/**
 * Markdown mirrors: a plain-Markdown copy of every page, for AI agents.
 *
 * For each built page `/path/` this writes `/path/index.md` (the home page
 * gets `/index.md`), plus a site-wide `/sitemap.md`. The page HTML
 * advertises its mirror with `<link rel="alternate" type="text/markdown">`
 * (BaseLayout.astro), `llms.txt` links to the mirrors, and `public/_headers`
 * sends a `Link: rel="canonical"` header that points each mirror back to its
 * HTML page.
 *
 * Each mirror has YAML frontmatter (title, description, url, doc_version,
 * last_updated), the page's `<main>` content converted with Turndown, and a
 * `## Sitemap` section with the site navigation. These are the a14y.dev
 * "Markdown mirror" checks.
 *
 * Called from scripts/generate-llms-txt.ts (the "postbuild" script) only
 * when AGENTIC_CRAWLERS=allow. Writes to the build output only, never to
 * public/.
 *
 * @module
 */

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import TurndownService from "turndown";
import { tables, strikethrough } from "@joplin/turndown-plugin-gfm";

/** One page that gets a mirror. `url` is the HTML page path, e.g. `/about/`. */
export interface MirrorPage {
  url: string;
  file: string;
  title: string;
  description: string;
}

/**
 * Path of the Markdown mirror for an HTML page path.
 * `/` → `/index.md`, `/about/` → `/about/index.md`.
 */
export function mirrorUrlFor(url: string): string {
  const base = url.endsWith("/") ? url : `${url}/`;
  return `${base}index.md`;
}

/** Quote a value for YAML frontmatter. JSON strings are valid YAML. */
function yaml(value: string): string {
  return JSON.stringify(value);
}

function decodeEntities(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&amp;/g, "&");
}

/** The `dateModified` that BaseLayout puts in the page JSON-LD, if any. */
export function dateModifiedFrom(html: string): string | undefined {
  return html.match(/"dateModified"\s*:\s*"([^"]+)"/)?.[1];
}

/** Inner HTML of the page's `<main>` element. */
export function mainHtml(html: string): string | undefined {
  return html.match(/<main\b[^>]*>([\s\S]*)<\/main>/i)?.[1];
}

/** Site navigation from the page `<header>`: internal page links only. */
export function headerLinks(html: string): { url: string; text: string }[] {
  const header = html.match(/<header\b[\s\S]*?<\/header>/i)?.[0] ?? "";
  const links: { url: string; text: string }[] = [];
  for (const m of header.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const url = m[1];
    if (!url.startsWith("/") || url.startsWith("//")) continue;
    const text = decodeEntities(m[2].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
    if (text) links.push({ url, text });
  }
  return links;
}

/** Turndown set up for page content. */
export function createTurndown(): TurndownService {
  const td = new TurndownService({
    headingStyle: "atx",
    codeBlockStyle: "fenced",
    bulletListMarker: "-",
    emDelimiter: "*",
  });
  td.use([tables, strikethrough]);
  // Drop page chrome and things that have no text meaning in Markdown.
  td.remove(["script", "style", "noscript", "template", "button", "form"]);
  // SVG is not in HTMLElementTagNameMap, so match it by node name.
  td.remove((node) => node.nodeName.toLowerCase() === "svg");
  td.addRule("aria-hidden", {
    filter: (node) =>
      node.nodeType === 1 && (node as HTMLElement).getAttribute("aria-hidden") === "true",
    replacement: () => "",
  });
  // MathML has no Markdown form. Keep it as raw HTML, which Markdown allows.
  td.keep(["math" as keyof HTMLElementTagNameMap]);
  return td;
}

/** Short git commit of the build, used as `doc_version`. */
function buildVersion(): string {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], {
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "unversioned";
  }
}

/** Markdown for one page's mirror. */
export function renderMirror(
  page: MirrorPage,
  html: string,
  opts: { siteUrl: string; docVersion: string; buildTime: string; td: TurndownService },
): string {
  const body = opts.td.turndown(mainHtml(html) ?? "").trim();
  const nav = headerLinks(html);
  const navLines = [
    ...nav.map((l) => `- [${l.text}](${mirrorUrlFor(l.url)})`),
    "- [All pages](/sitemap.md)",
  ];
  const frontmatter = [
    "---",
    `title: ${yaml(page.title)}`,
    `description: ${yaml(page.description)}`,
    `url: ${yaml(opts.siteUrl + page.url)}`,
    `doc_version: ${yaml(opts.docVersion)}`,
    `last_updated: ${yaml(dateModifiedFrom(html) ?? opts.buildTime)}`,
    "---",
  ];
  return `${frontmatter.join("\n")}\n\n${body}\n\n## Sitemap\n\n${navLines.join("\n")}\n`;
}

/** Title for a group of pages in sitemap.md: the parent page's title, or the folder name. */
function groupTitle(segment: string, pages: MirrorPage[]): string {
  const parent = pages.find((p) => p.url === `/${segment}/`);
  if (parent) return parent.title.split(/\s+[—|–-]\s+/)[0];
  return segment.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

/** Markdown for /sitemap.md: every page, grouped by top-level folder. */
export function renderSitemapMd(
  pages: MirrorPage[],
  opts: { siteName: string; description: string },
): string {
  const line = (p: MirrorPage) => `- [${p.title}](${mirrorUrlFor(p.url)}): ${p.description}`;
  const top: MirrorPage[] = [];
  const groups = new Map<string, MirrorPage[]>();
  for (const p of pages) {
    const parts = p.url.split("/").filter(Boolean);
    if (parts.length <= 1) top.push(p);
    else {
      const list = groups.get(parts[0]) ?? [];
      list.push(p);
      groups.set(parts[0], list);
    }
  }
  const out = [`# ${opts.siteName} sitemap`, "", `> ${opts.description}`, "", "## Pages", "", ...top.map(line)];
  for (const [segment, list] of [...groups.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    out.push("", `## ${groupTitle(segment, pages)}`, "", ...list.map(line));
  }
  return out.join("\n") + "\n";
}

/**
 * Write a mirror for each page and /sitemap.md into `distDir`.
 * Returns the number of mirrors written.
 */
export function generateMarkdownMirrors(
  distDir: string,
  pages: MirrorPage[],
  opts: { siteUrl: string; siteName: string; description: string },
): number {
  const td = createTurndown();
  const docVersion = buildVersion();
  const buildTime = new Date().toISOString();
  // Titles and descriptions come from HTML, so decode entities such as &amp;.
  pages = pages.map((p) => ({
    ...p,
    title: decodeEntities(p.title),
    description: decodeEntities(p.description),
  }));
  for (const page of pages) {
    const html = readFileSync(page.file, "utf8");
    const md = renderMirror(page, html, { siteUrl: opts.siteUrl, docVersion, buildTime, td });
    writeFileSync(join(distDir, mirrorUrlFor(page.url)), md, "utf8");
  }
  writeFileSync(
    join(distDir, "sitemap.md"),
    renderSitemapMd(pages, { siteName: opts.siteName, description: opts.description }),
    "utf8",
  );
  return pages.length;
}

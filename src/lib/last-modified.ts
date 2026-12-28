/**
 * Last-modified dates for pages, from git history.
 *
 * Used by the sitemap `lastmod` (astro.config.ts) and the JSON-LD
 * `dateModified` (BaseLayout.astro), so both always agree.
 *
 * A page's date is the newest commit that touched any of its source files:
 * the page file itself, plus content it renders (see EXTRA_SOURCES and the
 * dynamic-route rules below). Layout and style changes do not count.
 *
 * Needs full git history at build time: see scripts/ensure-git-history.ts.
 *
 * @module
 */

import { execSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";

let cache: Map<string, string> | null = null;

/** Map of repo-relative file path → ISO date of the newest commit touching it. */
function gitDates(): Map<string, string> {
  if (cache) return cache;
  cache = new Map();
  try {
    const out = execSync("git log --name-only --pretty=format:__C__%aI", {
      encoding: "utf-8",
      cwd: process.cwd(),
      stdio: ["ignore", "pipe", "ignore"],
      maxBuffer: 64 * 1024 * 1024,
    });
    let date = "";
    for (const line of out.split("\n")) {
      if (line.startsWith("__C__")) date = line.slice(5);
      else if (line && date && !cache.has(line)) cache.set(line, date);
    }
  } catch {
    // git not available or not a repository: no dates.
  }
  return cache;
}

/** Content files rendered by a page, keyed by URL path without slashes. */
const EXTRA_SOURCES: Record<string, string[]> = {
  sustainability: ["src/data/anglesite-carbon-whitepaper.md"],
};

/** Repo-relative source files that make up the page at `pathname`. */
export function sourceFiles(pathname: string): string[] {
  const trimmed = pathname.replace(/^\/+|\/+$/g, "");
  const exts = [".astro", ".md", ".mdoc", ".mdx", ".html"];
  const out: string[] = [];
  const base = trimmed === "" ? "index" : trimmed;
  for (const e of exts) {
    out.push(`src/pages/${base}${e}`);
    out.push(`src/pages/${base}/index${e}`);
    out.push(`src/content/${base}${e}`);
  }
  // Dynamic route: /website-types/<slug>/ renders docs/smb/<slug>.md
  const wt = trimmed.match(/^website-types\/([^/]+)$/);
  if (wt) out.push("src/pages/website-types/[slug].astro", `docs/smb/${wt[1]}.md`);
  // The list at /notes/ shows every note.
  if (trimmed === "notes" && existsSync("src/content/notes")) {
    out.push(...readdirSync("src/content/notes").map((file) => `src/content/notes/${file}`));
  }
  out.push(...(EXTRA_SOURCES[trimmed] ?? []));
  return out;
}

/**
 * ISO date of the newest commit that touched the page at `pathname`
 * (a URL path or a full URL), or `undefined` if git knows none of its files.
 */
export function lastModified(pathOrUrl: string): string | undefined {
  let pathname = pathOrUrl;
  try {
    pathname = new URL(pathOrUrl).pathname;
  } catch {
    // already a path
  }
  const dates = gitDates();
  let newest: string | undefined;
  for (const file of sourceFiles(pathname)) {
    const d = dates.get(file);
    if (d && (!newest || Date.parse(d) > Date.parse(newest))) newest = d;
  }
  return newest;
}

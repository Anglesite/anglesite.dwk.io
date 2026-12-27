/**
 * The release notes as feed items.
 *
 * `src/pages/releases.astro` is the only place where release notes are written. Each release must
 * be a `<section class="release" id="vX-Y-Z">` that starts with
 * `<h2>Version X.Y.Z <span class="release-date">Month D, YYYY</span></h2>` and a summary `<p>`.
 * The build stops if one does not match, so a change of format cannot drop a release silently.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { getCombinedItems } from "../lib/feed-data.ts";
import { absolutizeHtmlUrls, sortAndLimit, type FeedItem } from "../lib/feeds.ts";

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => ENTITIES[entity])
    .replace(/\s+/g, " ")
    .trim();

export function releaseItems(site: string): FeedItem[] {
  const source = readFileSync(resolve(process.cwd(), "src/pages/releases.astro"), "utf-8");
  const sections = [...source.matchAll(/<section class="release" id="([^"]+)">([\s\S]*?)<\/section>/g)];
  const expected = source.match(/<section class="release"/g)?.length ?? 0;
  if (sections.length === 0 || sections.length !== expected) {
    throw new Error("[feeds] src/pages/releases.astro has a release section that does not match the expected format.");
  }

  return sections.map(([, id, html]) => {
    const heading = html.match(/<h2>\s*Version\s+([0-9][\w.-]*)\s*<span class="release-date">([^<]+)<\/span>\s*<\/h2>/);
    const summary = plain(html.match(/<p>([\s\S]*?)<\/p>/)?.[1] ?? "");
    const date = new Date(`${heading?.[2].trim()} 12:00 UTC`);
    if (!heading || !summary || Number.isNaN(date.getTime())) {
      throw new Error(`[feeds] The release section "${id}" in src/pages/releases.astro does not match the expected format.`);
    }
    return {
      title: `Anglesite ${heading[1]}`,
      link: new URL(`/releases/#${id}`, site).href,
      date,
      summary,
      contentHtml: absolutizeHtmlUrls(html.replace(heading[0], "").trim(), site),
    };
  });
}

/** Posts and releases together, newest first: what the site-wide feeds list. */
export async function siteFeedItems(site: string): Promise<FeedItem[]> {
  return sortAndLimit([...(await getCombinedItems(site)), ...releaseItems(site)], 50);
}

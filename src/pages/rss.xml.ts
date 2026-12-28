/**
 * RSS feed endpoint — generates `/rss.xml` at build time.
 *
 * Includes all published (non-draft) blog posts and notes, and every release from the
 * release notes page, sorted newest-first. Discovered via
 * `<link rel="alternate">` in the base layout `<head>`.
 *
 * Release items are read from `src/pages/releases.astro`, which stays the
 * only place release notes are written. Each release must be a
 * `<section class="release" id="vX-Y-Z">` whose first `<h2>` is
 * `Version X.Y.Z <span class="release-date">Month D, YYYY</span>`, followed
 * by a summary `<p>`. The build fails if a section does not match, so a
 * format change cannot silently drop releases from the feed.
 *
 * @see https://docs.astro.build/en/guides/rss/
 * @module
 */

import rss, { type RSSFeedItem } from "@astrojs/rss";
import { getCollection } from "astro:content";
import { noteSummary, publishedNotes } from "../lib/notes";
import type { APIContext } from "astro";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as cheerio from "cheerio";

/** Parse the release sections of the release notes page into feed items. */
function releaseItems(site: URL): RSSFeedItem[] {
  const source = readFileSync(resolve(process.cwd(), "src/pages/releases.astro"), "utf-8");
  const $ = cheerio.load(source.replace(/^---[\s\S]*?---/, ""), null, false);
  const pageUrl = new URL("/releases/", site);

  return $("section.release")
    .toArray()
    .map((el) => {
      const section = $(el);
      const id = section.attr("id");
      const heading = section.find("h2").first();
      const version = heading.text().match(/Version\s+([0-9][0-9A-Za-z.-]*)/)?.[1];
      const dateText = heading.find(".release-date").text().trim();
      const pubDate = new Date(`${dateText} 12:00 UTC`);
      const summary = section.find("p").first().text().trim();
      if (!id || !version || Number.isNaN(pubDate.getTime()) || !summary) {
        throw new Error(
          `rss.xml: a release section in src/pages/releases.astro does not match the expected format (id="${id}", heading="${heading.text().trim()}").`,
        );
      }

      // Full notes without the heading; relative links made absolute.
      const body = section.clone();
      body.find("h2").first().remove();
      body.find("a[href]").each((_, a) => {
        const href = $(a).attr("href")!;
        $(a).attr("href", new URL(href, pageUrl).href);
      });

      return {
        title: `Anglesite ${version}`,
        description: summary,
        content: body.html()?.trim(),
        pubDate,
        link: `/releases/#${id}`,
      };
    });
}

/**
 * Astro API route handler that returns the RSS XML document.
 *
 * @param context - Astro API context (provides `site` from `astro.config.ts`)
 * @returns RSS XML response with posts, notes, and releases
 */
export async function GET(context: APIContext) {
  const posts = await getCollection("posts", ({ data }) => !data.draft);

  const postItems: RSSFeedItem[] = posts.map((post) => ({
    title: post.data.title,
    description: post.data.description,
    pubDate: post.data.publishDate,
    link: `/blog/${post.id}/`,
  }));

  // Most notes have no title. RSS permits an item with a description only.
  const noteItems: RSSFeedItem[] = (await publishedNotes()).map((note) => ({
    ...(note.data.title && { title: note.data.title }),
    description: noteSummary(note, 500),
    pubDate: note.data.publishDate,
    link: `/notes/${note.id}/`,
  }));

  const items = [...postItems, ...noteItems, ...releaseItems(context.site!)].sort(
    (a, b) => (b.pubDate?.getTime() ?? 0) - (a.pubDate?.getTime() ?? 0),
  );

  return rss({
    title: "Anglesite",
    description: "Release notes and posts from Anglesite, the AI webmaster plugin for Claude.",
    site: context.site!,
    items,
    // Links are written in full; do not add "/" after a "#anchor".
    trailingSlash: false,
  });
}

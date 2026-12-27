import type { APIContext } from "astro";
import { readConfig } from "../../scripts/config";
import { feedAuthor, feedRsl } from "../lib/feed-data.ts";
import { renderRss, siteFrom, websubHub } from "../lib/feeds.ts";
import { siteFeedItems } from "../site/release-items.ts";

export async function GET(context: APIContext) {
  const site = siteFrom(context);
  return renderRss({
    title: "Anglesite release notes and posts",
    description: "Posts from this site and the release notes for each version of Anglesite.",
    site,
    items: await siteFeedItems(site),
    hub: websubHub(site, "/rss.xml", readConfig("WEBSUB_ENABLED") === "true"),
    author: feedAuthor(),
    rsl: feedRsl(site),
  });
}

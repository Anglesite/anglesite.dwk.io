import type { APIContext } from "astro";
import { readConfig } from "../../scripts/config";
import { feedAuthor } from "../lib/feed-data.ts";
import { renderJsonFeed, siteFrom, websubHub } from "../lib/feeds.ts";
import { siteFeedItems } from "../site/release-items.ts";

export async function GET(context: APIContext) {
  const site = siteFrom(context);
  return renderJsonFeed({
    title: "Anglesite release notes and posts",
    site,
    feedUrl: new URL("/feed.json", site).href,
    items: await siteFeedItems(site),
    hubUrl: websubHub(site, "/feed.json", readConfig("WEBSUB_ENABLED") === "true")?.hubUrl,
    author: feedAuthor(),
  });
}

import type { APIContext } from "astro";
import { readConfig } from "../../scripts/config";
import { feedAuthor, feedRsl } from "../lib/feed-data.ts";
import { renderAtom, siteFrom, websubHub } from "../lib/feeds.ts";
import { siteFeedItems } from "../site/release-items.ts";

export async function GET(context: APIContext) {
  const site = siteFrom(context);
  return renderAtom({
    title: "Anglesite release notes and posts",
    site,
    feedUrl: new URL("/atom.xml", site).href,
    items: await siteFeedItems(site),
    hubUrl: websubHub(site, "/atom.xml", readConfig("WEBSUB_ENABLED") === "true")?.hubUrl,
    author: feedAuthor(),
    rsl: feedRsl(site),
  });
}

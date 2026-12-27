import type { APIContext } from "astro";
import { siteFrom } from "../lib/feeds.ts";
import { getSitemapUrls } from "../lib/sitemap-data.ts";
import { renderSitemap } from "../lib/sitemap.ts";
import { isNoindexed, readRobotsConfig } from "../lib/robots-config.ts";
import { mainSiteURL } from "../site/shared-pages.ts";

// A sitemap lists the pages that search engines may show. A page that the main site also has
// names the main site's copy, so it is not in this list. A sample post is also not in it.
export async function GET(context: APIContext) {
  const urls = await getSitemapUrls(siteFrom(context));
  const robots = readRobotsConfig(process.cwd());
  return renderSitemap(
    urls.filter((url) => {
      const { pathname } = new URL(url.loc);
      return !mainSiteURL(pathname) && !isNoindexed(pathname, robots);
    }),
  );
}

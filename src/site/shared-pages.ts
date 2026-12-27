/**
 * The pages that this beta site shares with the main site.
 *
 * Two addresses with the same text compete in search. So each shared page names the main site's
 * copy as its canonical URL and stays out of this site's sitemap. A page that is not listed here
 * is this site's own, and keeps its own address.
 *
 * When you add a page to both sites, add its path here. Both sites have a page at /live/, but each
 * one shows its own features, so it is not in this list.
 */
export const MAIN_SITE = "https://anglesite.dwk.io";

const SHARED_PAGES = new Set([
  "/",
  "/about/",
  "/accessibility/",
  "/analytics/",
  "/astro/",
  "/blog-publishing/",
  "/cloudflare/",
  "/contact-forms/",
  "/contract-for-the-web/",
  "/documentation/",
  "/export/",
  "/getting-started/",
  "/glossary/",
  "/hosting/",
  "/import/",
  "/indie-web/",
  "/location/",
  "/mac-app/",
  "/newsletter/",
  "/privacy/",
  "/releases/",
  "/structured-data/",
  "/subscribe/",
  "/sustainability/",
]);

/** The main site's address for `pathname`, or `undefined` when only this site has the page. */
export function mainSiteURL(pathname: string): string | undefined {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const shared = SHARED_PAGES.has(path) || path.startsWith("/website-types/");
  return shared ? new URL(path, MAIN_SITE).href : undefined;
}

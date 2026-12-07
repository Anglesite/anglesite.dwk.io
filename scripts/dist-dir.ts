/**
 * Resolve the directory that holds the built static site.
 *
 * The @astrojs/cloudflare adapter (Workers Static Assets) writes the static
 * pages to `dist/client/` and the worker to `dist/server/`. Audits that map
 * built files to URLs (links, SEO, performance, accessibility, llms.txt)
 * must read `dist/client/`, or every URL gets a `/client/` prefix and files
 * such as `sitemap-index.xml` and `robots.txt` look missing.
 *
 * Returns `<baseDir>/client` when it exists, otherwise `baseDir`, so the
 * scripts also work for a plain static build. Same rule as
 * `resolveDistDir()` in the Anglesite template's `scripts/seo-audit.ts`.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";

export function resolveDistDir(baseDir = "dist"): string {
  const clientDir = join(baseDir, "client");
  return existsSync(clientDir) ? clientDir : baseDir;
}

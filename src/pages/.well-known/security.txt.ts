/**
 * security.txt endpoint — generates `/.well-known/security.txt` at build
 * time (RFC 9116, https://www.rfc-editor.org/rfc/rfc9116).
 *
 * `Expires` is required and must be less than a year ahead, so it is set
 * to 360 days after each build: every deploy renews it. If the site is not
 * rebuilt for a year, the file expires; `/anglesite:check` should flag it.
 *
 * The contact address is the first entry of `PII_EMAIL_ALLOW` in
 * `.site-config` (the same address the privacy page publishes).
 *
 * @module
 */

import type { APIContext } from "astro";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

export function GET(context: APIContext) {
  const configPath = resolve(process.cwd(), ".site-config");
  const config = existsSync(configPath) ? readFileSync(configPath, "utf-8") : "";
  const email = config.match(/^PII_EMAIL_ALLOW=(.+)$/m)?.[1]?.trim().split(",")[0];
  const site = context.site!;
  const expires = new Date(Date.now() + 360 * 24 * 60 * 60 * 1000);
  expires.setUTCHours(0, 0, 0, 0);

  const lines = [
    "# Report security problems with this website here.",
    "# For bugs in the Anglesite plugin that are not security problems,",
    "# use GitHub issues: https://github.com/Anglesite/anglesite-skills/issues",
    ...(email ? [`Contact: mailto:${email}`] : []),
    `Contact: ${new URL("/contact/", site).href}`,
    `Expires: ${expires.toISOString().replace(".000Z", "Z")}`,
    "Preferred-Languages: en",
    `Canonical: ${new URL("/.well-known/security.txt", site).href}`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

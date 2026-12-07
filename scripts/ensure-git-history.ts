/**
 * Prebuild step: make sure git history is available.
 *
 * Cloudflare Workers Builds clones with depth 1. Without history, every
 * page's last-modified date (sitemap `lastmod`, JSON-LD `dateModified`)
 * becomes the latest commit's date. If the clone is shallow, fetch the rest.
 *
 * Never fails the build: if git is missing or the fetch fails, it warns and
 * the dates fall back to what is available.
 *
 * @module
 */

import { execFileSync } from "node:child_process";

function git(args: string[], timeoutMs = 10_000): string {
  return execFileSync("git", args, {
    encoding: "utf-8",
    stdio: ["ignore", "pipe", "pipe"],
    timeout: timeoutMs,
  }).trim();
}

try {
  if (git(["rev-parse", "--is-shallow-repository"]) === "true") {
    git(["fetch", "--unshallow", "--quiet", "--no-tags"], 120_000);
    console.log("ensure-git-history: fetched full history for last-modified dates");
  }
} catch (err) {
  const reason = err instanceof Error ? err.message.split("\n")[0] : String(err);
  console.warn(`ensure-git-history: skipped (${reason}); last-modified dates may be approximate`);
}

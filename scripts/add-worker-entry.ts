/**
 * Add the Worker entry to the deploy config that @astrojs/cloudflare writes.
 *
 * For a static site, the adapter writes dist/client/wrangler.json with the
 * assets settings only. It leaves out `main`, so no Worker code runs. This
 * script copies `main`, `assets.binding` and `assets.run_worker_first` from
 * wrangler.jsonc into that file, with `main` made relative to it.
 *
 * Runs in "postbuild". Wrangler bundles `main` when it deploys.
 * See docs/cloudflare.md ("Worker entry").
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { parse } from "jsonc-parser";

const ROOT = process.cwd();
const DEPLOY_CONFIG = join(ROOT, "dist", "client", "wrangler.json");

interface WranglerConfig {
  main?: string;
  assets?: { binding?: string; run_worker_first?: boolean | string[] };
}

const source = parse(readFileSync(join(ROOT, "wrangler.jsonc"), "utf8")) as WranglerConfig;

if (!source.main) {
  console.log("wrangler.jsonc has no main → deploy stays assets-only.");
  process.exit(0);
}
if (!existsSync(DEPLOY_CONFIG)) {
  console.error(`${DEPLOY_CONFIG} not found. Run \`astro build\` first.`);
  process.exit(1);
}
const entry = resolve(ROOT, source.main);
if (!existsSync(entry)) {
  console.error(`Worker entry ${source.main} not found.`);
  process.exit(1);
}

const deploy = JSON.parse(readFileSync(DEPLOY_CONFIG, "utf8"));
deploy.main = relative(dirname(DEPLOY_CONFIG), entry).replace(/\\/g, "/");
deploy.assets = {
  ...deploy.assets,
  binding: source.assets?.binding ?? "ASSETS",
  ...(source.assets?.run_worker_first !== undefined && {
    run_worker_first: source.assets.run_worker_first,
  }),
};
writeFileSync(DEPLOY_CONFIG, JSON.stringify(deploy));

console.log(
  `Worker entry ${deploy.main} added to dist/client/wrangler.json` +
    (deploy.assets.run_worker_first !== undefined
      ? ` (run_worker_first: ${JSON.stringify(deploy.assets.run_worker_first)}).`
      : "."),
);

import { existsSync } from "node:fs";
import { resolve } from "node:path";

/** The link-preview picture made for this page, in public/images/og/, when there is one. */
export function cardImage(pathname: string): string | undefined {
  const name = pathname.replace(/^\/+|\/+$/g, "") || "index";
  const path = `/images/og/${name}.png`;
  return existsSync(resolve("public", `.${path}`)) ? path : undefined;
}

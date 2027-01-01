/**
 * Astro content collection schemas.
 *
 * Validates frontmatter at build time for all Markdoc files in
 * `src/content/`. The Zod schema here must stay in sync with the
 * Keystatic field definitions in `keystatic.config.ts`.
 *
 * @see https://docs.astro.build/en/guides/content-collections/
 * @module
 */

import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const CONTENT_PATTERN = ["**/*.{md,mdoc}", "!**/_*", "!**/_*/**"];

/**
 * Recursively check whether a directory contains any non-underscored
 * `.md` / `.mdoc` files.
 */
function hasContentFiles(base: string): boolean {
  if (!existsSync(base)) return false;
  for (const entry of readdirSync(base, { withFileTypes: true })) {
    if (entry.name.startsWith("_") || entry.name.startsWith(".")) continue;
    const childPath = join(base, entry.name);
    if (entry.isDirectory()) {
      if (hasContentFiles(childPath)) return true;
    } else if (/\.(md|mdoc)$/.test(entry.name)) {
      return true;
    }
  }
  return false;
}

/**
 * Wrap Astro's glob loader so empty content directories don't emit
 * `[glob-loader] No files found matching ...` warnings during dev. When the
 * directory has no matching files yet, fall back to a no-op loader that
 * registers an empty collection.
 */
function safeGlob(opts: { base: string }) {
  const absolute = resolve(process.cwd(), opts.base);
  if (hasContentFiles(absolute)) {
    return glob({ pattern: CONTENT_PATTERN, base: opts.base });
  }
  return {
    name: "empty-content-loader",
    // Forget entries from an earlier build: after the last file is deleted,
    // Astro's cache would still point at it and the build would fail.
    load: async ({ store }: { store: { clear: () => void } }) => store.clear(),
  };
}

/**
 * A date. Keystatic saves `publishDate: 2026-12-31` without quotes, which YAML
 * reads as a `Date`. A date with quotes is a string.
 */
const dateField = () => z.union([z.string(), z.date()]).pipe(z.coerce.date());

const posts = defineCollection({
  loader: safeGlob({ base: "./src/content/posts" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishDate: dateField(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    sendNewsletter: z.boolean().default(false),
    comments: z.boolean().default(true),
    syndication: z.array(z.string().url()).default([]),
    tier: z.enum(["public", "premium"]).default("public"),
    publicPreview: z.number().int().min(0).default(2),
  }),
});

/** Short posts, often without a title. Pages: `src/pages/notes/`. */
const notes = defineCollection({
  loader: safeGlob({ base: "./src/content/notes" }),
  schema: z.object({
    publishDate: dateField(),
    title: z.string().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    inReplyTo: z.string().url().optional(),
    bookmarkOf: z.string().url().optional(),
    likeOf: z.string().url().optional(),
    repostOf: z.string().url().optional(),
    syndication: z.array(z.string().url()).default([]),
    draft: z.boolean().default(false),
  }),
});

const services = defineCollection({
  loader: safeGlob({ base: "./src/content/services" }),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    price: z.string().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    order: z.number().default(0),
  }),
});

const team = defineCollection({
  loader: safeGlob({ base: "./src/content/team" }),
  schema: z.object({
    name: z.string(),
    role: z.string().optional(),
    bio: z.string().optional(),
    photo: z.string().optional(),
    photoAlt: z.string().optional(),
    order: z.number().default(0),
  }),
});

const testimonials = defineCollection({
  loader: safeGlob({ base: "./src/content/testimonials" }),
  schema: z.object({
    author: z.string(),
    quote: z.string(),
    attribution: z.string().optional(),
    date: dateField().optional(),
    rating: z.number().min(1).max(5).optional(),
  }),
});

const gallery = defineCollection({
  loader: safeGlob({ base: "./src/content/gallery" }),
  schema: z.object({
    image: z.string(),
    alt: z.string(),
    caption: z.string().optional(),
    category: z.string().optional(),
    order: z.number().default(0),
  }),
});

const events = defineCollection({
  loader: safeGlob({ base: "./src/content/events" }),
  schema: z.object({
    title: z.string(),
    date: dateField(),
    time: z.string().optional(),
    endTime: z.string().optional(),
    location: z.string().optional(),
    description: z.string(),
    recurring: z.string().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
  }),
});

const faq = defineCollection({
  loader: safeGlob({ base: "./src/content/faq" }),
  schema: z.object({
    question: z.string(),
    answer: z.string(),
    category: z.string().optional(),
    order: z.number().default(0),
  }),
});

const menus = defineCollection({
  loader: safeGlob({ base: "./src/content/menus" }),
  schema: z.object({
    name: z.string(),
    description: z.string().optional(),
    order: z.number().default(0),
    layout: z.enum(["scroll", "tabs", "pages"]).optional(),
    menuType: z
      .enum([
        "standard",
        "daily-specials",
        "seasonal",
        "kids",
        "catering",
        "wine-cocktails",
      ])
      .default("standard"),
  }),
});

const menuSections = defineCollection({
  loader: safeGlob({ base: "./src/content/menuSections" }),
  schema: z.object({
    name: z.string(),
    menu: z.string().optional(),
    description: z.string().optional(),
    order: z.number().default(0),
  }),
});

const menuItems = defineCollection({
  loader: safeGlob({ base: "./src/content/menuItems" }),
  schema: z.object({
    name: z.string(),
    section: z.string().optional(),
    description: z.string().optional(),
    price: z.string().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    dietary: z.array(z.string()).default([]),
    customTags: z
      .array(
        z.object({
          label: z.string(),
          icon: z.string().optional(),
          color: z.string().optional(),
        }),
      )
      .default([]),
    available: z.boolean().default(true),
    order: z.number().default(0),
  }),
});

const products = defineCollection({
  loader: safeGlob({ base: "./src/content/products" }),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    price: z.number(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    weight: z.number().optional(),
    order: z.number().default(0),
  }),
});

const experiments = defineCollection({
  loader: safeGlob({ base: "./src/content/experiments" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: dateField(),
    tags: z.array(z.string()).default([]),
    library: z.string().optional(),
    thumbnail: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = {
  posts,
  notes,
  services,
  team,
  testimonials,
  gallery,
  events,
  menus,
  menuSections,
  menuItems,
  faq,
  products,
  experiments,
};

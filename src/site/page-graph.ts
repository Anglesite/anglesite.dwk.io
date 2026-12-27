/** One schema.org graph for a page: the page's own entries, then its breadcrumb. */
interface PageGraphInput {
  jsonLd?: Record<string, unknown>;
  title?: string;
  description?: string;
  canonical: string;
  siteName: string;
}

const readable = (segment: string) =>
  segment.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export function pageGraph({ jsonLd, title = "", description, canonical, siteName }: PageGraphInput) {
  const page = jsonLd ?? { "@type": "WebPage", name: title, description, url: canonical };
  const { "@context": _context, "@graph": graph, ...single } = page;
  const entries: unknown[] = Array.isArray(graph) ? graph : [single];

  const url = new URL(canonical);
  const segments = url.pathname.split("/").filter(Boolean);
  const crumbs = [
    { name: siteName, path: "/" },
    ...segments.map((segment, i) => ({
      // The last item uses the title without a " — subtitle" or " | site" tail.
      name: i === segments.length - 1 ? title.split(/ [—|–] /)[0] || readable(segment) : readable(segment),
      path: `/${segments.slice(0, i + 1).join("/")}/`,
    })),
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      ...entries,
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((crumb, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: crumb.name,
          item: new URL(crumb.path, url.origin).href,
        })),
      },
    ],
  };
}

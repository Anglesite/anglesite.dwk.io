/**
 * Esempio Pizza: the sample restaurant at /examples/pizza/.
 *
 * It is not a real business ("esempio" is Italian for "example"). The
 * details below are invented. The `menus`, `menuSections`, `menuItems` and
 * `events` collections in src/content/ hold its menu and events, so the
 * sample uses the same content files as a real Anglesite site.
 *
 * @module
 */
import { getCollection } from "astro:content";

export const shop = {
  name: "Esempio Pizza",
  tagline: "A wood oven, long tables, and dough that we make each morning.",
  base: "/examples/pizza/",
  street: "1 Example Street",
  town: "Sampletown",
  /** 555-0100 to 555-0199 are reserved for fiction, so nobody has this number. */
  phone: "555-0142",
  hours: "11 AM to 10 PM",
  opens: "11:00",
  closes: "22:00",
  /**
   * The address is invented, so the map shows a real place that has no
   * pizza: Parys Mountain in Wales, where the mineral anglesite was first
   * found.
   */
  mapUrl:
    "https://www.openstreetmap.org/export/embed.html?bbox=-4.3700%2C53.3760%2C-4.3180%2C53.3980&layer=mapnik&marker=53.3870%2C-4.3440",
  mapLink: "https://www.openstreetmap.org/?mlat=53.3870&mlon=-4.3440#map=15/53.3870/-4.3440",
} as const;

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;

/** The menu with its sections in order, and only the items that are available. */
export async function getMenu() {
  const menus = (await getCollection("menus")).sort(byOrder);
  const sections = (await getCollection("menuSections")).sort(byOrder);
  const items = (await getCollection("menuItems")).filter((i) => i.data.available).sort(byOrder);
  const menu = menus[0];
  if (!menu) throw new Error("The sample restaurant has no menu: see src/content/menus/.");
  return {
    menus,
    sections,
    items,
    menu,
    groups: sections
      .filter((s) => s.data.menu === menu.id)
      .map((section) => ({ section, items: items.filter((i) => i.data.section === section.id) }))
      .filter((g) => g.items.length > 0),
  };
}

/** What the menu calls each dietary tag. */
export const dietaryLabels: Record<string, string> = {
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  "gluten-free": "Gluten-free",
  "dairy-free": "Dairy-free",
  "nut-free": "Nut-free",
  halal: "Halal",
  kosher: "Kosher",
  spicy: "Spicy",
  raw: "Raw",
  "contains-alcohol": "Contains alcohol",
};

/** Weekly events, and dated events from today on (at the time of the build). */
export async function getEvents() {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const all = (await getCollection("events")).sort((a, b) => a.data.date.valueOf() - b.data.date.valueOf());
  return {
    weekly: all.filter((e) => e.data.recurring),
    upcoming: all.filter((e) => !e.data.recurring && e.data.date >= today),
  };
}

/** Event dates have no time zone, so read them as UTC. */
export const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

/** "7:00 PM" on a date → "2027-01-23T19:00". */
export function isoDateTime(date: Date, time?: string): string {
  const day = date.toISOString().slice(0, 10);
  const m = time?.match(/^(\d{1,2}):(\d{2}) (AM|PM)$/);
  if (!m) return day;
  const hour = (Number(m[1]) % 12) + (m[3] === "PM" ? 12 : 0);
  return `${day}T${String(hour).padStart(2, "0")}:${m[2]}`;
}

/** What a real restaurant's page would tell search engines about the place. */
export function restaurantJsonLd(site: URL | undefined): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: shop.name,
    url: new URL(shop.base, site).toString(),
    telephone: shop.phone,
    servesCuisine: "Pizza",
    address: {
      "@type": "PostalAddress",
      streetAddress: shop.street,
      addressLocality: shop.town,
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: DAYS,
      opens: shop.opens,
      closes: shop.closes,
    },
    hasMenu: new URL(`${shop.base}menu/`, site).toString(),
  };
}

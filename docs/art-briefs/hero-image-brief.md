# Hero Image Art Brief — Nano Banana

**Project:** Anglesite homepage hero image
**Date:** 2026-05-07
**Contact:** DWK

## Concept

A hand-drawn blueprint-style sketch of a fictional local pizza joint's website ("Tony's Pizza"), rendered in the Anglesite "Bento Quiet" palette — ink + indigo on warm off-white, with a single accent color and hairline detailing. The image should feel like an architect's working drawing of a website: technical but warm, precise but human, restrained rather than decorative.

## Color Palette

Use these exact colors. Values are pulled from `src/styles/global.css` (the live design tokens). The site's single accent is indigo — there is no secondary accent color.

| Role | Token | Hex | Usage |
|---|---|---|---|
| Blueprint ground | `--color-primary` | `#3552d4` (indigo) | Background of the sketch area |
| Sketch lines | `--color-bg` | `#f4f3ef` (warm off-white) | All hand-drawn wireframe lines, browser chrome, text placeholders |
| Annotations | `--color-primary` | `#3552d4` (indigo) | Same indigo as the ground; for callouts, render annotations on a paper-cream "margin" outside the blueprint area so they read against `--color-bg`, not the indigo field |
| Shadow/depth | `--color-text` | `#1a1d24` (ink) | Optional subtle drop shadow behind the browser window |
| Paper / margin | `--color-surface` | `#ffffff` (white) | Optional faint paper/parchment overlay for the area surrounding the blueprint |
| Hairline / divider | `--color-border` | `#dcdad4` (warm light gray) | Faint frame around the blueprint, dividers between annotation rows |
| Light annotation | `--color-muted` | `#6b6f78` (warm gray) | Secondary callout text, less-emphasized notes, dimension labels |
| Grid lines | `--color-primary` @ ~25% | `#3552d4` 25% opacity | Faint grid/graph-paper texture on the indigo background |

> **Note on accent.** The previous brief specified an amber accent (`--color-accent`). The current "Bento Quiet" palette dropped the accent token — indigo carries both primary and accent duties. Keep the illustration monochromatic-on-indigo for the blueprint area, and rely on weight, opacity, and warm-gray annotations for hierarchy instead of a second hue.

## What the Sketch Should Depict

A browser window with hand-drawn chrome (address bar, dots for traffic light buttons) showing a small pizza restaurant website. Include:

- **Nav bar:** "Home / Menu / About / Contact" in sketch handwriting
- **Hero area:** Hand-drawn pizza illustration (whole pie, maybe a slice pulled away), shop name "Tony's Pizza" in loose lettering, a sketched "Order Now" button (pill-shaped, matching the site's `--radius-pill` buttons)
- **Hours block:** "Open Daily 11am–10pm" with a little clock icon sketch
- **Menu preview:** 2–3 pizza names with squiggly price lines ($12, $15, $18)
- **Contact section:** Envelope icon, phone icon, a rough map pin
- **Star ratings:** 4.8 stars with tiny hand-drawn stars

## Annotations (the blueprint feel)

Around the browser window, add architect-style callouts. Render these in `--color-muted` (warm gray) on a `--color-bg` or `--color-surface` margin outside the indigo blueprint field — putting amber-style accents on the indigo ground would clash with the Bento Quiet aesthetic.

- Dimension lines showing margins and spacing
- Circled numbers (1, 2, 3) pointing to sections
- Handwritten notes like "hero section", "mobile-ready", "contact form"
- A small compass rose or angle mark in one corner (subtle Anglesite nod)
- Faint graph-paper grid behind everything inside the blueprint area

## Typography References

If any annotation text needs to read as on-brand (not strictly hand-lettered), match the site's two typefaces:

- **Plus Jakarta Sans** — used for all headings and body copy
- **JetBrains Mono** — used for eyebrows, numbers, and metadata; tight 0.14em tracking, uppercase

These are reference points only; the illustration's charm is hand-drawn, so loose lettering is preferred.

## Style

- **Mood:** Blueprint meets napkin sketch. Technical enough to feel like a plan, loose enough to feel hand-made. Quieter than the old amber-accented version — more restraint, more whitespace.
- **Line weight:** Varies — heavier for the browser frame, lighter for content, dashed for annotations.
- **Corners:** Rounded. The site's modules use `--radius-md` (16px) and `--radius-lg` (24px); buttons are pill-shaped (`--radius-pill`). Reflect this in any UI elements drawn inside the browser window.
- **No shadows on UI elements.** Bento Quiet uses hairlines, not elevation. The drop-shadow exception is only the optional outer shadow behind the entire browser window for depth.
- **Not this:** Not a polished wireframe. Not UX mockup gray boxes. Not high-saturation accent splashes. The charm is the hand-drawn imperfection, calmed down by the new palette.

## Dimensions and Format

| Spec | Value |
|---|---|
| Aspect ratio | 16:9 |
| Minimum resolution | 1792 × 1024px (2× retina source) |
| Deliver as | WebP primary (`/public/images/hero-blueprint.webp`); PNG fallback acceptable |
| Display radius | If used inline, expect `border-radius: var(--radius-md)` (16px). Avoid placing critical detail in the outermost ~16px of any corner. |
| Safe zone | Keep key details in the center 70% — edges may crop on narrow screens |

## Placement

The current homepage hero (`src/pages/index.astro` → `.hero`) is text-only: left-aligned eyebrow + headline + body + primary button, capped at `max-width: 36rem` inside the 80rem (`--max-width`) page container. There is no image slot today.

This brief therefore covers a **future** hero illustration. If introduced, plan for:

- A right-column image inside a CSS grid hero, or a wide image stacked above the text on mobile
- The site uses a 80rem max-width container with 80px desktop padding (24px mobile), so a full-width image renders up to ~1120px wide and a half-width image up to ~540px wide on desktop
- The page background is `--color-bg` (`#f4f3ef`); the illustration's outer margin should blend into that or sit on a `--color-surface` (white) card with a `--color-border` hairline

## Accessibility

The image is decorative — the page text conveys all the information. Suggested alt text: `"Blueprint-style sketch of a pizza restaurant website."` Do not include any text in the illustration that is essential for understanding the page.

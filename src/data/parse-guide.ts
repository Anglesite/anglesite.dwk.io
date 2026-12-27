/** Parsing utilities for SMB guide markdown files. */

export interface ParsedGuide {
  title: string;
  intro: string;
  sections: Record<string, string>;
}

export interface ListItem {
  name: string;
  detail: string;
}

/** Convert limited inline markdown to HTML and fix internal links. */
export function md(text: string): string {
  return text
    .replace(/&(?!#?\w+;)/g, "&amp;")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, "<em>$1</em>")
    .replace(/`(.+?)`/g, "<code>$1</code>")
    .replace(/\[(.+?)\]\((.+?)\)/g, (_, label, href) => {
      if (href.endsWith(".md") && !href.includes("/")) {
        const cleanLabel = label.replace(/\.md$/, "").replace(/-/g, " ");
        return `<a href="/website-types/${href.replace(".md", "")}/">${cleanLabel}</a>`;
      }
      if (href.startsWith("http")) return `<a href="${href}">${label}</a>`;
      return label;
    });
}

const splitRow = (row: string): string[] =>
  row
    .replace(/^\s*\|/, "")
    .replace(/\|\s*$/, "")
    .split("|")
    .map((c) => c.trim());

const isTableSeparator = (line: string): boolean =>
  /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(line);

/** Render a block of markdown (paragraphs and GFM pipe tables) to HTML. */
export function mdBlocks(text: string): string {
  const lines = text.split("\n");
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    if (!lines[i].trim()) {
      i++;
      continue;
    }

    if (
      lines[i].trim().startsWith("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = splitRow(lines[i]);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      const thead = headers.map((h) => `<th>${md(h)}</th>`).join("");
      const tbody = rows
        .map(
          (r) =>
            `<tr>${r.map((c) => `<td>${md(c)}</td>`).join("")}</tr>`,
        )
        .join("");
      out.push(`<table><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table>`);
      continue;
    }

    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !lines[i].trim().startsWith("|")) {
      para.push(lines[i].trim());
      i++;
    }
    if (para.length) out.push(`<p>${md(para.join(" "))}</p>`);
  }

  return out.join("\n");
}

/** Parse raw markdown into title, intro paragraph, and named sections. */
export function parseGuide(raw: string): ParsedGuide {
  const lines = raw.split("\n");
  const h1 = lines.findIndex((l) => l.startsWith("# "));
  const title = h1 >= 0 ? lines[h1].replace(/^#\s+/, "") : "";

  const firstH2 = lines.findIndex((l, i) => i > h1 && l.startsWith("## "));
  const intro = lines
    .slice(h1 + 1, firstH2 > 0 ? firstH2 : undefined)
    .join("\n")
    .trim();

  const sections: Record<string, string> = {};
  let key = "";
  let buf: string[] = [];

  for (const line of lines.slice(firstH2 > 0 ? firstH2 : lines.length)) {
    if (line.startsWith("## ")) {
      if (key) sections[key] = buf.join("\n").trim();
      key = line.replace(/^##\s+/, "");
      buf = [];
    } else {
      buf.push(line);
    }
  }
  if (key) sections[key] = buf.join("\n").trim();

  return { title, intro, sections };
}

/** Extract top-level bold bullet items from a markdown section. */
export function parseBullets(content: string): ListItem[] {
  return content
    .split("\n")
    .filter((l) => /^- \*\*/.test(l))
    .map((l) => {
      const m = l.match(/^- \*\*([^*]+)\*\*(?:\s*\([^)]+\))?\s*[—–:]\s*(.+)/);
      return m ? { name: m[1], detail: m[2] } : null;
    })
    .filter((x): x is ListItem => x !== null);
}

/** Extract design mood, color, and typography from the Design section. */
export function getDesign(content: string) {
  const get = (label: string) => {
    const m = content.match(new RegExp(`\\*\\*${label}:\\*\\*\\s*(.+)`));
    return m?.[1] ?? "";
  };
  return {
    mood: get("Visual mood"),
    colors: get("Color direction"),
    typography: get("Typography feel"),
  };
}

/** Extract the first paragraph from a section (before any sub-headings). */
export function getFirstParagraph(content: string): string {
  const lines = content.split("\n");
  const result: string[] = [];
  for (const line of lines) {
    if (line.trim() === "" && result.length > 0) break;
    if (line.startsWith("**") && result.length > 0) break;
    if (line.trim()) result.push(line.trim());
  }
  return result.join(" ");
}

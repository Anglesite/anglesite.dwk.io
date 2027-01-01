/**
 * Notes: short posts in `src/content/notes/`, shown below `/notes/`.
 *
 * @module
 */

import { getCollection, type CollectionEntry } from "astro:content";

export type Note = CollectionEntry<"notes">;

/**
 * Notes for the live site, newest first. Drafts show only in `astro dev`.
 * The editor stores no time, so notes of one day sort by file name, Z to A.
 */
export async function publishedNotes(): Promise<Note[]> {
  const notes = await getCollection("notes", ({ data }) => !import.meta.env.PROD || !data.draft);
  return notes.sort(
    (a, b) =>
      b.data.publishDate.getTime() - a.data.publishDate.getTime() || b.id.localeCompare(a.id),
  );
}

/** "December 27, 2026". The editor stores a date without a time, so UTC. */
export function noteDate(note: Note): string {
  return note.data.publishDate.toLocaleDateString("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** The note's title, or its date: most notes have no title. */
export function noteTitle(note: Note): string {
  return note.data.title || `Note from ${noteDate(note)}`;
}

/** The first words of a note as plain text, for descriptions and the feed. */
export function noteSummary(note: Note, length = 155): string {
  const text = (note.body ?? "")
    .replace(/\{%[\s\S]*?%\}/g, " ") // Markdoc tags
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1") // links and images
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= length) return text || noteTitle(note);
  return `${text.slice(0, length).replace(/\s+\S*$/, "")}…`;
}

/**
 * Types for @joplin/turndown-plugin-gfm, which ships no declarations.
 * Each export is a Turndown plugin: a function that adds rules to a
 * TurndownService. Used by scripts/generate-md-mirrors.ts.
 */
declare module "@joplin/turndown-plugin-gfm" {
  import type TurndownService from "turndown";
  type Plugin = (service: TurndownService) => void;
  export const gfm: Plugin;
  export const tables: Plugin;
  export const strikethrough: Plugin;
  export const taskListItems: Plugin;
}

# beta.anglesite.dwk.io

This is the Anglesite Mac app's copy of the [Anglesite website](https://anglesite.dwk.io/). It shows what the app adds. The [main site](https://github.com/Anglesite/anglesite.dwk.io) is made with the Anglesite plugin, and it does not change when this copy changes.

## Where things are

- `src/pages/`: the pages. Most of them are the same as on the main site.
- `src/site/` and `src/components/site/`: this site's own code. The app does not replace it.
- `scripts/`, `src/lib/` and `worker/`: the app's files. Do not edit them, because the app replaces them.
- `src/site/shared-pages.ts`: the list of pages that both sites have. These pages name the main site as the original, so search engines show that one.
- `docs/smb/`: the text of the website type guides.

## Bring over a text change from the main site

This repository starts from the history of the main site, so Git can merge the text:

```shell
git fetch https://github.com/Anglesite/anglesite.dwk.io.git main
git merge FETCH_HEAD
```

If Git reports a conflict in a file that this copy does not have, such as a plugin script, keep it deleted with `git rm`.

These shared files have a small difference on purpose: `getting-started.astro`, `glossary.astro`, `location.astro`, `releases.astro`, `search.astro`, `sustainability.astro` and `src/data/parse-guide.ts`. The `contact.astro` and `review.astro` pages only link to the main site.

## Build and check

```shell
npm install
npm run build
npm run check
```

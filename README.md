# beta.anglesite.dwk.io

This is the Anglesite Mac app's copy of the [Anglesite website](https://anglesite.dwk.io/). It shows what the app adds. The main site, on the branch `main`, is made with the Anglesite plugin.

## Where things are

- `src/pages/`: the pages. Most of them are the same as on the main site.
- `src/site/` and `src/components/site/`: this site's own code. The app does not replace it.
- `scripts/`, `src/lib/` and `worker/`: the app's files. Do not edit them, because the app replaces them.
- `src/site/shared-pages.ts`: the list of pages that both sites have. These pages name the main site as the original, so search engines show that one.
- `docs/smb/`: the text of the website type guides.

## This branch and `main`

This copy is on the branch `app-version` of the main site's repository. **Do not merge this branch into `main`**: that would replace the live main site with this copy.

To bring over a text change from the main site, merge the other way:

```shell
git fetch origin main
git merge origin/main
```

If Git reports a conflict in a file that this copy does not have, such as a plugin script, keep it deleted with `git rm`.

These shared files have a small difference on purpose: `getting-started.astro`, `glossary.astro`, `location.astro`, `releases.astro`, `search.astro`, `sustainability.astro` and `src/data/parse-guide.ts`. The `contact.astro` and `review.astro` pages only link to the main site, and `live.astro` shows the features of this copy.

## Build and check

```shell
npm install
npm run build
npm run check
```

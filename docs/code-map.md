# What is where

The short version: scripts at the top of the repository collect the data, `frontend/` is the website that shows it, and `.github/workflows` runs both on a timetable. How each set of figures is refreshed is in [data-updates.md](data-updates.md); how to publish is in [publishing.md](publishing.md).

## How data reaches a page

1. A `fetch-*.js` script reads an official source.
2. Its matching library (same name, no `fetch-`, such as `consultations.js`) does the parsing and sorting. That is where the rules and the tests are.
3. The result is either written to the database (MPs, interests, votes, bills) or saved as a file in `frontend/src/data/`.
4. A page reads it: from the database through `frontend/src/supabaseClient.js`, or by importing the file.

`check-*.js` scripts compare what is saved against the source again. `build-*.js` scripts make one saved file out of others.

## The timetable

| Workflow | When (UTC) | What it does |
|---|---|---|
| `fetch-data.yml` | daily 03:23 and 15:17 | interests, votes, bills, news, donors, Lords, petitions, councils, statistics |
| `office-holders.yml` | daily 06:41 | who holds which post |
| `tax-data.yml` | daily 06:17 | tax rates and bands still match the source |
| `site-health.yml` | every 3 hours | the live site still answers |
| `refresh-issue-data.yml` | Mondays | figures on the issue pages |
| `content-check.yml` | Mondays | hand-kept facts that are due a recheck |
| `refresh-area-data.yml` | Wednesdays and Thursdays | the Your area figures |
| `ci.yml` | every push | tests and browser audits |

## The website (`frontend/src`)

| Part | Where |
|---|---|
| Starting point, page changes, search state | `main.jsx`, `App.jsx` |
| Which code each page loads | `pageLoaders.js` |
| Menu groups, page names and addresses | `data/sidebarSections.js`, `data/siteMenu.js` |
| Pages and shared pieces | `components/` |
| Sections, diagrams and pictures used by pages | `components/story/` |
| Logic with no screen (dates, matching, sorting) | `lib/` |
| Saved data and hand-written wording | `data/` |
| Styles | one `.css` file per area, next to these; `index.css` and `chrome.css` are site-wide |
| Offline copy and first paint | `public/sw.js`, `public/early.js`, `index.html` |

## Things that keep it smooth

Change these with care: each fixes a jump or flash that was seen.

- `swapPage` in `App.jsx`: fetches the next page's code before drawing it, then fades.
- `lib/preserveScroll.js`, `lib/scrollAnchor.js`: tabs and filters do not move the page (the second is for Safari).
- `components/Loading.jsx`: the one loading screen; the same picture is in `index.html`.
- `lib/useDialog.js` and `lib/useExit.js`: every pop-up traps the keyboard, locks scrolling and eases out the same way. Use both for a new one.
- `components/Collapse.jsx`, `components/FoldList.jsx`: opening and closing long content.
- `lib/chunkReload.js`: reloads an old tab only when a newer version has really been published.

## Checks

- `npm test` (frontend): unit tests, including the collectors at the top of the repository.
- `npm run test:quick`: a fast pass in a real browser.
- `frontend/e2e/*.spec.js`: browser tests. `frontend/e2e/*.audit.mjs`: measure jumps, flashes, clicks, cut-off text and phone layout across every page. Each file explains how to run it.
- Pushing runs `scripts/push-check.mjs` first and stops the push if anything fails.

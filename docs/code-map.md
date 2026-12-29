# What is where

The short version: `pipeline/` collects the data, `frontend/` is the website that shows it, and `.github/workflows` runs both on a timetable. How each set of figures is refreshed is in [data-updates.md](data-updates.md); how to publish is in [publishing.md](publishing.md).

## How data reaches a page

1. A `fetch-*.js` script reads an official source.
2. Its matching library (same name, no `fetch-`, such as `pipeline/parliament/consultations.js`) does the parsing and sorting. That is where the rules and the tests are.
3. The result is either written to the database (MPs, interests, votes, bills) or saved as a file in `frontend/src/data/`.
4. A page reads it: from the database through `frontend/src/supabaseClient.js`, or by importing the file.

`check-*.js` scripts compare what is saved against the source again. `build-*.js` scripts make one saved file out of others.

## The data scripts (`pipeline/`)

Each collector sits with its own rules and tests. File names are unique across the folders, so searching for a name always finds one file.

| Folder | What it covers |
|---|---|
| `bills/` | bills and their stages and amendments, Acts, statutory instruments, treaties, plain-English summaries |
| `votes/` | Commons and Lords votes and the notes on them |
| `interests/` | what MPs, peers and ministers declare: interests, shares, second jobs, gifts, costs, lobbyists |
| `donors/` | party donations, matching donor names, donor industries, charities |
| `people/` | MPs, peers, office holders, party leaders, portraits, careers, news, activity |
| `parliament/` | committees, standards, petitions, questions, calendar, consultations, audit reports |
| `news/` | who controls each news publisher, from the company register |
| `constituencies/` | seats, election results, councils, deprivation, local jobs |
| `statistics/` | national and area figures: ONS, NHS, crime, roads, house prices, pay |
| `checks/` | what compares saved data with its source and reports what failed |
| `shared/` | readers and helpers used by several folders |

Always run a script from the top of the repository, for example `node pipeline/bills/fetch-bills.js`: that is where `.env` and the data folders are found. `npm run from-here` collects the datasets GitHub cannot reach.

Some scripts are run by hand, when their subject changes, and no timetable calls them: the maps (`constituencies/build-*-map.js`, `fetch-seat-hexes.js`), past elections (`fetch-election-history.js`, `frontend/scripts/build-election-leaders.mjs` and `build-devolved-election-leaders.mjs`) and `frontend/scripts/check-links.mjs`. Keep them.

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
| The In the news page | `components/news/`; its long profiles are `data/newsDossiers/`, its ownership `data/outlet*.js`, the register chain `lib/companyChain.js` |
| Headlines compared, and the outlet directory | `components/news/Compare.jsx` with `lib/headlineWords.js`; `components/news/Directory.jsx` |
| The news tabs, and the banners over each kind of outlet | `components/news/ViewTabs.jsx` with `viewtabs.css`; `components/news/GroupArt.jsx` with `groupart.css` |
| The banners on the ten-year plan cards | `components/news/PlanArt.jsx` with `planart.css` (one scene per proposal id) |
| On now in the Commons | `api/commons-now.js` reads Parliament’s screen service, `lib/commonsNow.js` makes sense of it, `components/story/CommonsNow.jsx` draws it |
| The front page calendar pages that turn | `lib/pagePeel.js` (the sheet), `components/CalendarPad.jsx` (the pad) |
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
- An animation that never ends should move only `transform` or `opacity`; a changing shadow or background repaints the screen every frame.

## Checks

- `npm test` (top of the repository): unit tests for the data scripts, including a check that every run command and import still points at a real file.
- `npm test` (frontend): unit tests for the website.
- `npm run test:quick`: a fast pass in a real browser.
- `frontend/e2e/*.spec.js`: browser tests. `frontend/e2e/*.audit.mjs`: measure jumps, flashes, clicks, cut-off text and phone layout across every page. Each file explains how to run it.
- Pushing runs `scripts/push-check.mjs` first and stops the push if anything fails.

# Keeping Domesday Live up to date

What updates itself, what is watched, and what a person has to do, with the steps for the two days that matter most (a Budget and an election).

## 1. What updates itself

| What | How often | Where |
| --- | --- | --- |
| MPs, parties, interests, votes, bills, news, donors, Lords, petitions, committees, constituencies, councils, statistics, office-holders | daily, 03:23 UTC (catch-up 15:17 if the morning run did not commit) | `.github/workflows/fetch-data.yml` |
| Issue-page data: inequality, defence, education, ageing, Brexit, energy, devolution, transport, care, trust, NHS | weekly, Monday | `.github/workflows/refresh-issue-data.yml` -> `frontend/scripts/refresh-issue-data.mjs` |
| Tax rates against the newest Budget | daily | `.github/workflows/tax-data.yml` |
| Who is Prime Minister, Chancellor, and the First Ministers | daily | `.github/workflows/office-holders.yml` |
| Small copies of member portraits (128 px WebP, `frontend/public/portraits/<member id>.webp`; Parliament's own thumbnails are 230 KB each). Only new members are added; until a copy exists the host passes the request to Parliament (`frontend/vercel.json`) | daily, in the refresh | `fetch-portraits.js` (needs the `cwebp` tool: `brew install webp` / `apt-get install webp`) |
| Sharp copies of current MPs' portraits (up to 512 px WebP, `frontend/public/portraits/hq/<member id>.webp`), for faces drawn at 56 px or more (MP profile, My MP, Your area, the share image). Cut from Parliament's full-size photograph (`Portrait?cropType=FullSize`, about 730 x 1100) at the same face-centred square Parliament uses for its thumbnail, found by `portraitCrop.js`. Members with no large photograph or no confident match are listed in `hq/skipped.json` and retried after 45 days; the page falls back to the 240 px, then 128 px copy | daily, in the refresh (same step as above) | `fetch-portraits.js` (a first run over all MPs takes about 30 minutes; `--shard 0/4` … `3/4` splits it) |
| Small photos of regional office-holders (144 px tall WebP in `frontend/public/portraits/reps/`, list and credits in `frontend/src/data/repPortraits.json`). Official photos for MSPs and MLAs; Wikimedia Commons photos only when licensed freely (credit shown on Your area). Only newcomers are fetched; people with no free photo (about 29 commissioners) keep initials. | Automatic, daily (`node fetch-rep-portraits.js`, needs `cwebp`) | If it fails, the initials circle is shown |
| Links from each commissioner's, regional mayor's, MSP's, MLA's and Senedd member's name to an official page (`frontend/src/data/repLinks.json`). Members of the three parliaments link to their own page on that parliament's site; the address is built from the site's pattern and kept only if the page shows the member's name (311 of 315; four have no matching page), checked once when a member is added (`--refresh` rechecks all). For commissioners and mayors the office's site is found through Wikidata (the office the person holds, matched by place and kind of office; for mayors with no site recorded, the combined authority's own site), then each address is opened to check it still answers. 45 of 51 linked; six commissioners (Durham, Merseyside, Sussex, West Mercia, Northamptonshire, Staffordshire) have no site recorded, so stay unlinked. | Automatic, daily (`node fetch-rep-links.js`) | If it fails the old links stay; a site that says "not found" is dropped |
| Each think tank's Charity Commission register entry: charity number, and the latest income and spending it filed (the Who funds think tanks page) | daily, in the refresh | `fetch-charities.js` with `charityRegister.js` and `charityNames.js`. Think tanks are matched by exact registered name and only when one live charity has it; a think tank that is not a registered charity is not listed. To add one, add its registered name to `charityNames.js` |
| How many spoken contributions each sitting MP made in the last 12 months (the Debates box on MP profiles) | weekly: runs in the daily refresh but does nothing while its file is under six days old | `fetch-mp-speaking.js` with `mpSpeaking.js`; Hansard's search takes about six seconds per MP, so a full run is about 15 minutes. A failed MP keeps the old count; over one in ten failing keeps the old file |
| How many early day motions each sitting MP signed and tabled in the last 12 months, and their latest three (the Early day motions part of MP profiles) | weekly: runs in the daily refresh but does nothing while its file is under six days old | `fetch-edms.js` with `edms.js`. About 2,000 slow requests, two at a time; Parliament's servers limit bursts, so a run that is stopped can be repeated after about 20 minutes. |
| The register of consultant lobbyists (the Lobbying register page): every firm's name, type and day it signed up | weekly: runs in the daily refresh but does nothing while its file is under six days old | `fetch-consultant-lobbyists.js` with `consultantLobbyists.js`, from the Registrar's own "Download Current Yearly Register" file. The investigation cases on the page are still read by hand from the Registrar's news page. |
| Commons votes and bills: every saved bill and every bill of the current session is re-read, so withdrawn ones are marked and none is left out; an MP in both lobbies (an abstention) gets no vote. Then everything saved is read back and compared with Parliament's records | daily, in the refresh | `fetch-votes.js` (`voteRows.js`), `fetch-bills.js` (`billRows.js`), then `check-records.js` (`recordChecks.js`), which changes nothing and shows as a failed source when anything differs. It can be run by hand with the site's public address and key |
| Declared money and who gave it: each MP's whole register is read (20 entries a request), with the donor and amount taken from Parliament's own fields; then which spellings are one donor is worked out, and everything saved is compared with the register | daily, in the refresh | `fetch-interests.js` (`interestRows.js`), `build-donor-links.js` (`donorLinks.js`), then `check-donors.js` (`donorChecks.js`), which changes nothing. Spellings joined by hand are in `frontend/src/data/donorAliases.js`; the spelling rules are in `frontend/src/lib/donorNameRules.js` |
| Which donors and payers get an industry (every one in both registers, one label each): the registers' recorded type first; then an industry checked by hand, what an MP wrote about a payer's business, and the codes a company files at Companies House, with nothing shown where these disagree. Subject colours for bills and debates come from their titles | daily, in the refresh | `fetch-donor-sectors.js` with `donorLabelRun.js` (rules in `sectorTagging.js` and `businessDescriptions.js`, evidence in `donorEvidence.js`, hand checks in `donorIndustriesChecked.js`, types in `frontend/src/lib/donorTypes.js`; a new type of donor fails `build-register-facts.js`). `donorLabels.test.js` checks the saved labels against the rules. About ten minutes, spaced to stay inside Companies House's limit. A title sorted into the wrong subject goes in `frontend/src/lib/sectors.test.js` with the fix in `sectors.js` |
| What may be added to what: pay is never called a donation, a rate of pay is never added to one-off sums, money in both registers is counted once, public money is not a donation, and records the registers have withdrawn are left out | daily, in the refresh | Rules in `frontend/src/lib/moneyKinds.js` (pages and scripts use the same file). `build-register-facts.js` (`registerFacts.js`) writes `frontend/src/data/registerFacts.json` and fails on an unknown kind of entry, a wage with no rate, an unreadable or drifting Electoral Commission list, or too many records vanishing at once (it then keeps the earlier list) |
| How many amendments each bill had at committee and report stage and how they were decided (the bill cards' journey) | daily, in the refresh | `fetch-bill-amendments.js` with `billAmendments.js`. A stage that sat over 60 days ago is kept as it was, so it is not re-read. It and the journeys themselves (`fetch-bill-stages.js`) cover every bill the Bills page lists, not only the recently updated ones (`billList.js`) |
| Treaties laid before Parliament, with their steps and the end of the objection period (The UK abroad page), and the Cabinet Office's annual special advisers report: number, cost, pay bands and the list by minister (Special advisers page) | daily, in the refresh | `fetch-treaties.js` with `treaties.js`; `fetch-special-advisers.js` with `specialAdvisers.js`. A new edition of the special advisers report (published each summer) is picked up on its own; if its layout changes the parser throws, the old file stays and the step shows as failed in the pipeline report |
| Which way each peer voted in each division, one character per division per peer (the Lords votes page flags a peer's vote on a bill in an area where they declare an interest, using this with their register lines) | daily, in the refresh | `fetch-lords-votes.js` (`peerVoteStrings` in `lordsVotes.js`) writes `frontend/src/data/lordsPeerVotes.json` in the same run as `lordsVotes.json`, in the same order (the saved list's division ids); if the two files ever disagree, `lib/lordsFlags.js` flags nothing rather than put a vote against the wrong division. The matching rules (industry to bill area, free-text lines only read if they name a role, one-off payments never) are in `lib/interestFlags.js` with tests; the flag is an overlap, never a finding |
| Every share and investment holding declared in the Commons register (category 7) and the Lords register (category 2), with the company, what it does, why it is registrable and whether it has ended (Shares and investments page) | daily, in the refresh | `fetch-shareholdings.js` with `shareholdings.js` (and `lordsInterests.js`, which keeps every peer's other register lines for the profile: paid work and directorships, property, sponsorship, visits, gifts, other interests, in 16 files under `frontend/src/data/lordsInterests/`; the run fails if fewer than 3,000 lines come back, and prints a NOTE if the Lords register adds a category the code does not know). The Commons side is the Interests API (20 at a time); the Lords side is each peer's `RegisteredInterests` from the Members API, which is structured by category even though each entry is one line of text. Neither register publishes a value or a percentage, so none is shown. If a register comes back much smaller than it should, or more than one peer in ten fails, the old file stays and the step shows as failed in the pipeline report. The two Houses' thresholds differ (Commons: over 15% of the company or over £70,000; Lords: controlling, or over £100,000, plus private equity and company bonds), which the page states; the wording is hand-kept in `components/explainers/shareholdings.jsx` and is due a look if either House changes its Code (see the content ledger) |
| Minimum wage rates for every age group (current, announced, and back to April 2019) and the number of people on zero-hours contracts, in total, by age and by industry (Pay and insecure work page) | daily, in the refresh | `fetch-payWork.js` with `payWork.js`. The rates are the tables on GOV.UK's National Minimum Wage rates page; the zero-hours figures are tables 1, 2 and 6 of the ONS workbook EMP17 (Labour Force Survey, not seasonally adjusted, published quarterly), found through the dataset's current listing. The reader refuses to publish when the layout changes: too few rate rows, a top rate that falls, age groups or industries that do not add up to the total, or a total that implies an impossible number of people in work; the old file then stays and the step shows as failed in the pipeline report. The paragraphs about the law (the Employment Rights Act 2025 and the zero-hours measures expected in 2027) are hand-written from GOV.UK's guidance and roadmap and carry a checked date on the page: read them again when the measures come into force. |
| Open GOV.UK consultations, and constituency jobs and pay (the Have your say page and Your area in numbers) | daily, in the refresh | `fetch-consultations.js`, `fetch-local-economy.js` |
| NHS waiting lists by trust, A&E performance, GP appointments and bathing water ratings. GitHub's servers are refused these (an anti-robot check at the NHS sites, a rate limit at the Environment Agency), so they are collected from a home computer | weekly, by the Monday task on the owner's computer | `node refresh-from-here.js`, then commit the data files. The list is in `frontend/scripts/from-here.mjs`. The content check lists any not collected for 5 days (at home) or 16 days (on GitHub, which opens an issue). Do not try to get round the refusal from a server |
| House prices by council (average price, 12-month change, price by kind of home, ten years of history) and road casualties by council (people killed, seriously and slightly injured, five years, plus who was hurt) for Your area in numbers | daily, in the refresh. House prices: the newest monthly UK House Price Index file is looked for each day and only downloaded when it is a new month. Road casualties: the Department for Transport's two five-year files are checked by size, and re-read when the size changes (a new year of figures, in the autumn) or every 35 days | `fetch-house-prices.js` (`housePrices.js`), `fetch-road-casualties.js` (`roadCasualties.js`) |
| Whether the site, its data and its sources are healthy | daily | `.github/workflows/site-health.yml` |

The heavier numbers for Your area in numbers are rebuilt by `.github/workflows/refresh-area-data.yml` every Wednesday (`frontend/scripts/refresh-area-data.mjs`), which asks each source whether a newer edition is out and rebuilds only what has one: Ofsted school inspections (monthly; also re-read at least every 35 days for the schools register), CQC care ratings (monthly), the Department for Education's school results tables (a new version of any of the four data sets), council road condition and fly-tipping (yearly), Ombudsman complaints (yearly) and council tax (the Ministry's March release, and its April revision; `frontend/scripts/build-council-tax.mjs`). Four further datasets arrived with it: asylum support by council (Home Office, quarterly), homelessness (Ministry of Housing, quarterly), children in low-income families (DWP, each March) and local health (OHID Fingertips: life expectancy, healthy life expectancy, smoking, overweight and inactivity; its newest period is compared with the saved one each week). New homes by council (net additional dwellings, Table 122, each November, with dwelling stock, Table 100, each May; `frontend/scripts/build-housing-supply.mjs`) is rebuilt the same way. When the rebuild works and the tests pass the new figures are pushed to main; if a source cannot be reached, a rebuild fails or a test breaks, an issue labelled `area-data-refresh-failed` says which and why. Each dataset also keeps its row in `frontend/scripts/hand-kept.mjs`, which now acts as the second alarm if the weekly job stops. To rebuild one by hand: `node frontend/scripts/refresh-area-data.mjs --only school-results --force` (or run the builder itself, for example `node scripts/build-health-services.mjs`).

Still typed by a person, because no source publishes them in a form that can be read automatically: the deprivation indices (rebuilt with `fetch-deprivation.js`, a new edition comes every few years), crime by background, and the courts, police and prison headline figures; each has a row with a cadence and is listed in the weekly issue when due.

The Your pay calculator's income tax and National Insurance rules (`frontend/src/data/taxBands.json`) have no builder: a new tax year needs a row added by hand each April (the 1 April 2027 row in `content-ledger.mjs` says so). `frontend/src/lib/taxBandsConsistency.test.js` fails the build if any year from 2008 disagrees with `taxSeries.json`, which the daily tax check keeps against HMRC, so a Budget that changes a rate cannot reach one file and miss the other.

Sources that publish a new edition under a new address (GOV.UK, NHS England, ONS time series, the OECD) are looked up each run, so a new release is picked up without anyone changing a file.

## 2. What is watched (a weekly issue says when it needs a person)

`.github/workflows/content-check.yml` runs `frontend/scripts/audit-content.mjs` every Monday and opens or closes an issue labelled `content-review`. It lists:

- explainer pages and `CHECKED` dates in `frontend/src/data/*.js` that are due a re-read;
- saved data files that have stopped refreshing;
- dated facts in `frontend/scripts/content-ledger.mjs` (`DUE` rows: a fact that stops being true on a known date);
- **hand-typed data on a cadence** (`frontend/scripts/hand-kept.mjs`): each file a person types (inequality gaps, the foreign influence register, inquiries, spending plans, ministerial meetings, party positions, tax wording, pledges, the courts, police, prisons and crime-outcome figures in `justiceFigures.js`, and so on) has a row with how often it is re-read (30 to 180 days), the source to read and the files to change; an overdue row appears in the weekly issue. A new file in `src/data` has to be a row, or marked as rewritten by a scheduled job or as fixed, or `hand-kept.test.js` fails;
- **newer editions** of sources the site reads from a fixed address: ONS dataset files, DWP Households Below Average Income, SIPRI, and every yearly ONS page the site quotes (`.../bulletins/<name>/2026`, `1997to2024`, `financialyearending2025`, `mid2025`, `2024based`). For the yearly pages it asks whether the next year's address exists;
- the hand-typed Brexit headline (`TRADE_LATEST`) when the held series moves a quarter ahead;
- **labels and categories** nobody has checked yet (section 2a);
- source links that have gone.

A data source that has failed on two daily runs in a row opens a `Data sources are failing` issue (`failingSources.js` at the repository root).

A page whose data file has not refreshed for more than three days says so itself (`frontend/src/lib/staleNotice.js`; used on the statutory instruments page). Add `notice={staleNotice(data.generated, now, { source: "..." })}` to an explainer page to give it the same.

## 2a. Labels and categories: how they are kept right

The site works out several labels by rule. Each has one place where the rule lives, tests built from real records, and a line in the weekly issue (`frontend/scripts/sorting-checks.mjs`) when something new appears that nobody has looked at.

| Label | Rule | What has been checked | The weekly issue lists |
|---|---|---|---|
| A bill's subject (bills page, calendar colours, donor and manifesto comparisons) | `src/lib/bills.js` | `scripts/reviewed-bills.json`; a test fails if a rule change moves one | new bills |
| A standards report's outcome | `src/data/standardsReportDetails.json` (typed, never guessed) | the same file | reports with no entry |
| What a Commons vote was, and what Aye meant | `src/lib/divisionExplainer.js` | its tests | votes it cannot explain |
| A committee's colour | `src/lib/committeeColour.js` | its tests | committees with no subject |
| A minister's department | `src/lib/cabinetArea.js` | its tests | offices with no department |
| Kind of register entry or donation | `src/lib/giftPurpose.js` | its tests | kinds it has not seen |
| A donor's industry | `sectorTagging.js`, `donorIndustriesChecked.js` | tests and the hand-checked list | donors giving £50,000 or more (both registers added together) still showing no industry; blank-on-purpose ones are in `donorsWithoutIndustry` in `reviewed-sorting.json`; the daily `check-donors.js` checks the register itself |
| A company's industry on the Shares page, and the link from an industry to a bill's policy area (used by the vote flags) | `frontend/src/lib/companyIndustry.js`, `sectorBillMapping.js` | `companyIndustry.test.js`, and `companyIndustry.data.test.js` against the saved register | a section "Saved data against the label rules" if over 20% of companies are unplaced, a company held by three or more members is unplaced (clear it with a word in `companyIndustry.js`, or list it in `REVIEWED_UNPLACED` in the data test), an industry has no real policy area, or the peer-vote file is out of step with the Lords votes file |

Rules for whoever clears an item:

1. **Read the official text first** (a bill's long title, a report's own findings). Never decide from the name alone, and never from memory.
2. **Standards entries are about a named person.** Say only what the Committee itself found, not what was alleged or what the Commissioner thought if the Committee disagreed. If you cannot read the report, add no entry. `publications.parliament.uk` refuses scripts; `fetch-standards-details.js` reads reports through the Committees API. Reports before 2020 are not held there, so entries for them say `"checked": "published accounts"`.
3. **Check which way round "Aye" points.** "Motion to disagree" and a government amendment to an opposition motion reverse it.
4. When a rule was wrong, add the real title to that rule's test so it cannot come back.
5. Where no one subject fits, say so (`General`, or a line in `scripts/reviewed-sorting.json`) rather than force one.

## 3. What a person does

When the weekly issue lists an item:

1. Read the new release (ONS: use the browser; the bulletin `/data` address was withdrawn in February 2026, but dataset and time-series `/data` still work).
2. Change the figures and the wording that quotes them. Search for the old number and the old year. Prefer computing text from the data object (see `frontend/src/data/inequality.js` and `InequalityDebate.jsx`) so that next time only the data changes.
3. If a test names the old number, rewrite the test to a believable range or a multiple of the data, not a new fixed number.
4. Only then bump the file's `CHECKED` date (or, for a `hand-kept.mjs` row, its `checked` date; the foreign influence and crime files carry their own date inside the file). Bumping it without re-reading defeats the alarm.
5. If a page heading or description changed, redraw its share image: `node scripts/build-page-og.mjs` in `frontend`, and commit `public/og`. CI fails (`build-page-og.mjs --check`) if one is out of date.

## 4. Budget or fiscal event day

1. `node frontend/scripts/read-budget-rates.mjs` reads the rates annex. Check each figure by eye (the parser can mislabel a column).
2. Apply rate changes with `node frontend/scripts/add-tax-change.mjs --file <file>`.
3. Set `NEXT_BUDGET` in `frontend/src/data/taxEvents.js` (to the next event or `null`), update `CAP_NOW` in `frontend/src/data/energy.js` if Ofgem announced a cap.
4. Walk the `DUE` rows in `content-ledger.mjs`; delete rows that have passed, add rows for any new dated promise.
5. Read the Taxes, Ageing, Care, Defence, Transport and Energy pages for anything the Budget changed; bump `CHECKED` on each page you re-read.
6. Check the OBR forecast figures on the public-finances and spending pages.

## 5. Election or by-election

1. The daily refresh updates MPs and parties within a day. Check the Commons seat counts on the home page and the parties page.
2. `office-holders.yml` raises an `office-holder-changed` issue if the Prime Minister or Chancellor changed; the story text in `governments.js` and `chancellors.js` is written by hand.
3. New by-election results: `node fetch-by-elections.js`; election history: `node fetch-election-history.js`.
4. Seat map: `node build-region-map.js` only if boundaries changed.

## 6. When a source is down

A publisher being down is not a bug here. The scripts keep the last good file (they never overwrite it with a short or empty answer), the page shows the date of the data it has, and the next daily run tries again. Two failed runs in a row open an issue. The OECD answers `500` or `429` when asked too fast; `httpFetch.js` now leaves 12 seconds between OECD requests. If an OECD file is more than 60 days old the weekly run fails on purpose.

The Office of Rail and Road's data portal (the rail punctuality and cancellations tables on the Transport page) now draws its tables in the browser from its own report service, so `orrTable` in `build-transport-data.mjs` reads the page's `contentId` and fetches the rows as JSON from `/umbraco/api/databricksreport/getallreportdata`; the old table markup is the fallback. If that page changes again, the weekly issue shows the Transport step failing.

## 7. Checks that run on every push (look-and-feel guards)

These open every page in a browser and fail the build, so a wrong picture cannot ship quietly:

- `frontend/e2e/numbers-fit.audit.mjs`: every page at 320, 390, 768 and 1280 px. Fails on text cut off by the box around it (a headline figure losing its last letters) and on a chart axis that repeats a label ("£25bn" twice). Axis labels take their decimals from the gap between gridlines (`stepDigits` in `src/lib/onsFormat.js`); a new chart formatter should accept `(value, step)` rather than rounding to a fixed number of digits.
- `frontend/e2e/motion-a11y.audit.mjs`: reduced-motion behaviour and screen-reader names for diagrams.
- `frontend/e2e/phone-layout.spec.js`, `flash.audit`, and the WebKit touch checks.
- `frontend/e2e/phone-data.audit.mjs` (run by hand, not in CI: it needs the live database). The push checks refuse every data request, so list pages only ever show their empty state there. This opens every page in mobile WebKit with the real data and reports sideways scroll, cut-off text, bars squeezed to nothing, class-placed buttons that the touch-screen rule in `index.css` would move, errors and failed data requests. Build with the real settings (`set -a; . frontend/.env; set +a; npx vite build --outDir <dir>`), serve that folder with `npx vite preview --outDir <dir> --port 4179`, then `node e2e/phone-data.audit.mjs 375` and again at `320`. Run it after any change to a list, chart or card layout.

Run any of them locally with `npx vite preview --port 4178 --strictPort` and `node scripts/mock-data-service.mjs 54321` running (see the head of each file).

Four cards on Your area in numbers ask their source live (crime near you from data.police.uk, food hygiene, flood warnings and sewage overflows), which means every host they call must be named in `connect-src` in `frontend/vercel.json`: the browser blocks anything else without a word, and the test server has no such header. `frontend/src/lib/csp.test.js` fails if a library fetches a host that is not listed. Asking live means nothing needs rebuilding for them: food hygiene ratings (the Food Standards Agency's ratings service, `frontend/src/lib/foodHygiene.js`) and flood warnings (the Environment Agency's real-time flood-monitoring service, `frontend/src/lib/floodLive.js`; England only). Both are open to any website and need no key. If either service changes its address or answer, the card says it did not load and offers the official site. Road casualties use council codes from the Department's files; the councils reorganised in April 2023 are mapped to their new codes in `CODE_NOW` in `roadCasualties.js`, and the next reorganisation needs a line added there.

## Failure messages in the workflow runs

GitHub no longer lets a workflow set `NODE_OPTIONS` through `$GITHUB_ENV`, so `ci-notes.js` (which turns a failing script's last error lines into a `::error title=<script> failed::` annotation) is loaded per command: `node --import "$GITHUB_WORKSPACE/ci-notes.js" script.js`. Any new node step in a workflow should be written that way, or its failure will show only as "exit code 1".

## Smooth page changes

- `Unfold` (components/Unfold.jsx) grows and shrinks content under a button; `Batches` uses it for "Show ten more" lists so a new page of rows grows under the old ones instead of popping in. Use `settle` where cards have shadows at the edges.
- `swapView(fn)` (lib/preserveScroll.js) swaps a whole view (for example the Lords list and a peer's page) and returns to the top in the same frame.
- Hero scenes (`Scene` in story/EconArt.jsx) start their animation only once the page is idle (`data-run`), so they do not compete with first paint.

## Acts of Parliament, GP appointments and the live grid (added November 2026)

- **Acts passed** (`fetch-acts.js` → `frontend/src/data/acts.json`, daily, in the `lords_files` job of `fetch-data.yml`): reads legislation.gov.uk's own Atom feed of Public General Acts for this year and last, and keeps the saved file unless the list is complete against the feed's own yearly total. The Royal Assent date is the feed's `ukm:CreationDate`. Shown on How a law is made, in the chapter "The Acts that have become law in {year}".
- **GP appointments** (`fetch-gp-appointments.js` → `frontend/src/data/gpAppointments.json`, collected from a home computer by `refresh-from-here.js`, and only downloaded when NHS England has a newer monthly edition): the regional CSV from the "Appointments in General Practice" release, totalled by NHS area (integrated care board) and month. Refuses a file with fewer than 35 areas or an England total outside 20 to 80 million appointments a month. Shown on NHS → Seeing a GP.
- **The grid right now** (`frontend/src/components/GridLive.jsx`): not saved in the repository at all. The visitor's browser asks api.carbonintensity.org.uk directly (allowed in `vercel.json` connect-src) every five minutes while the page is open, so there is no copy to go stale; if the service does not answer, the panel says so.

## Site search: headings inside pages

The search box finds sections inside pages from `frontend/src/data/pageHeadings.json`. It is rebuilt by a script, not typed. After adding a page, or changing a page's section headings, run a fresh build, serve it (`npx vite preview --port 4178 --strictPort`) and then:

```bash
node scripts/build-heading-index.mjs      # all pages; ONLY=a,b refreshes just those and keeps the rest
```

A unit test fails if a page is missing from the file, and the weekly check lists the file every 45 days (row `search-page-headings` in `scripts/hand-kept.mjs`). Cross-section "Related pages" links live in `src/data/relatedPages.js`; add a pair there when a new page has a close relative in another menu group.

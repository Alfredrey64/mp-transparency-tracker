// A weekly check on whether what the site says is still sound. It looks for things a person would otherwise have to notice by chance:
//   - pages of facts (components/explainers) whose figures were last checked against their sources more than 60 days ago,
//   - saved data (src/data) that has stopped being rebuilt,
//   - source links on those pages that have disappeared,
//   - bills, standards reports, votes, committees and offices the site has sorted or labelled that nobody has checked (scripts/sorting-checks.mjs),
//   - newer editions of the few sources a build script reads from a fixed address (a script that names one year's file would otherwise report "no change" forever).
// It prints a report and exits with 1 if there is anything to look at. The weekly workflow (.github/workflows/content-check.yml) opens an issue from it.
//
//   node scripts/audit-content.mjs [--no-links]

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseLongDate, staleExplainers, staleData, staleCheckedConstants, handKeptDue, dueDates, capBehind, tradeHeadlineBehind, brokenLinks, donorsWithoutProfile, teacherLeaderDrift, goneFromLaw, report } from "./audit-content-lib.mjs";
import { DUE } from "./content-ledger.mjs";
import { PARTIES as TEACHER_PARTIES } from "../src/data/teacherMode.js";
import { readName } from "../src/lib/donorNameRules.js";
import { SAME_DONOR } from "../src/data/donorAliases.js";
import { donorKeyWith } from "../../pipeline/donors/donorLinks.js";
import { HAND_KEPT } from "./hand-kept.mjs";
import { sortingFindings, searchedRecently } from "./sorting-checks.mjs";
import { fromHereDue } from "./from-here.mjs";
import { changeFindings, govPath } from "./coming-changes-lib.mjs";
import { CHANGES } from "../src/data/comingChanges.js";
import { yearlyOnsEditions, pinnedOnsFiles, newestOnsEdition, hbaiEndYear, pinnedHbaiSlug, newestHbaiSlug, pinnedSipriYear, newestSipriYear, editionFinding, citedStatistics, laterEdition } from "./source-editions-lib.mjs";
import { fetchFeeds, silentFeeds } from "../src/lib/newsFeeds.js";
import { outletDrift, sourceLinks } from "./outlet-drift.mjs";
import { controlChanges } from "../src/lib/companyChain.js";
import { PUBLISHERS, REVIEWED } from "../src/data/outletCompanies.js";
import { parseScreen } from "../src/lib/commonsNow.js";
import { ASSOCIATION_RULES } from "../src/data/associationRules.js";
import { BUDGET_SHOWN, datedState } from "../src/lib/dated.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const data = path.join(here, "../src/data");
const explainers = path.join(here, "../src/components/explainers");
const now = new Date();

// These are built from data the daily refresh rewrites (the committee reports, the statutory instruments, the calendar), not from hand-checked facts, so they have no "checked" date. (auditWatch and backbench are rebuilt daily, nearYou weekly; each shows the date of its data on the page.)
const FROM_DAILY_DATA = new Set(["mpMoney", "specialAdvisers", "committeeReports", "statutoryInstruments", "upcoming", "auditWatch", "backbench", "nearYou"]);
const pages = fs.readdirSync(explainers).filter((f) => f.endsWith(".jsx") && !f.includes(".test.") && !FROM_DAILY_DATA.has(f.replace(/\.jsx$/, ""))).map((f) => {
  const text = fs.readFileSync(path.join(explainers, f), "utf8");
  return { name: f.replace(/\.jsx$/, ""), checked: /checked: "([^"]+)"/.exec(text)?.[1], urls: [...text.matchAll(/url: "(https:\/\/[^"]+)"/g)].map((m) => m[1]) };
});

// The hand-checked date kept in each "Britain in numbers" data file (src/data/*.js: `export const CHECKED = "13 November 2026";`).
const checkedConstants = fs.readdirSync(data).filter((f) => f.endsWith(".js")).flatMap((f) => {
  const m = /export const CHECKED = "([^"]+)"/.exec(fs.readFileSync(path.join(data, f), "utf8"));
  return m ? [{ name: `src/data/${f}`, checked: m[1] }] : [];
});

// Dates that move on their own: a Budget still shown as "coming up" after the day, and the energy price cap running past its last day.
const read = (f) => fs.readFileSync(path.join(data, f), "utf8");
const moving = [];
moving.push(...teacherLeaderDrift(TEACHER_PARTIES, JSON.parse(read("partyLeaders.json")).leaders));
const nextBudget = /NEXT_BUDGET = \{\s*date: "(\d{4}-\d{2}-\d{2})"/.exec(read("taxEvents.js"));
if (nextBudget && nextBudget[1] < now.toISOString().slice(0, 10)) moving.push({ name: "Tax rates page", problem: `still shows the Budget of ${nextBudget[1]} as coming up. Run the Budget day steps in the README and set NEXT_BUDGET in src/data/taxEvents.js` });
const capFrom = /CAP_NOW = \{ from: "([^"]+)"/.exec(read("energy.js"))?.[1];
try {
  const labels = JSON.parse(read("energyData.json")).cap.periods.map((p) => p.label);
  const newer = capBehind(labels, capFrom);
  if (newer) moving.push({ name: "Energy page", problem: `Ofgem's model now lists a cap period (${newer}) that starts after the one the page states. Update CAP_NOW in src/data/energy.js with the announced figure and the capNews source` });
} catch { /* the data file is checked elsewhere */ }
try {
  const period = /TRADE_LATEST = \{[^}]*period: "([^"]+)"/.exec(read("brexit.js"))?.[1];
  const behind = tradeHeadlineBehind(period, JSON.parse(read("brexitData.json")).trade.quarters.at(-1));
  if (behind > 0) moving.push({ name: "Brexit page", problem: `its headline goods trade (TRADE_LATEST in src/data/brexit.js) is for ${period}, ${behind} quarter${behind === 1 ? "" : "s"} behind the ONS series the site holds. Read the figures excluding precious metals from the latest ONS UK trade release, then update the constant and the tests in src/data/brexit.test.js` });
} catch { /* the data file is checked elsewhere */ }
const cap = /CAP_NOW = \{ from: "[^"]+", to: "(\d{1,2} [A-Za-z]+ \d{4})"/.exec(read("energy.js"));
if (cap) {
  const end = parseLongDate(cap[1]);
  if (end && end < now) moving.push({ name: "Energy page", problem: `shows a price cap that ended on ${cap[1]}. Update CAP_NOW in src/data/energy.js` });
}

// The Promises tracker: the verdict on each curated pledge comes straight from Full Fact's daily feed, but the sentence explaining it is written by hand. Say which sentences
// Full Fact has moved on from since they were read, and which pledges have gone from Full Fact's list altogether.
try {
  const text = read("promises.js");
  const readOn = /EXPLANATIONS_READ = "(\d{4}-\d{2}-\d{2})"/.exec(text)?.[1];
  const feed = new Map(JSON.parse(read("fullFactPledges.json")).pledges.map((p) => [p.slug, p]));
  for (const m of text.matchAll(/promise: "((?:[^"\\]|\\.)*)",\s+slug: "([^"]+)"/g)) {
    const live = feed.get(m[2]);
    const name = m[1].replace(/\\"/g, '"');
    if (!live) moving.push({ name: "Promises tracker", problem: `"${name}" is no longer on Full Fact's list (${m[2]}). Find its new address or remove it from src/data/promises.js` });
    else if (readOn && live.updated > readOn) moving.push({ name: "Promises tracker", problem: `Full Fact updated "${name}" on ${live.updated}, after its explanation was last read (${readOn}). Read https://fullfact.org/government-tracker/${m[2]}/, correct the "reality" sentence in src/data/promises.js, then set EXPLANATIONS_READ` });
  }
} catch { /* the data file is checked elsewhere */ }

const files = [];
(function walk(dir, rel = "") {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) walk(path.join(dir, e.name), `${rel}${e.name}/`);
    else if (e.name.endsWith(".json")) {
      try {
        const j = JSON.parse(fs.readFileSync(path.join(dir, e.name), "utf8"));
        const stamp = j && typeof j === "object" ? (j.fetchedAt ?? j.generatedAt ?? j.generated ?? j.built ?? j.checked ?? null) : null;
        const day = (s) => (typeof s === "string" ? (/^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s}T12:00:00Z` : s) : null);
        files.push({ name: `${rel}${e.name}`, stamp: day(stamp) });
        // The NHS page's file has a part collected from a home computer, with a date of its own (scripts/build-health-data.mjs).
        if (j?.regionsBuilt) files.push({ name: `${rel}${e.name}#regions`, stamp: day(j.regionsBuilt) });
      } catch { /* not a data file this check understands */ }
    }
  }
})(data);

async function check(url) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const c = new AbortController();
      const t = setTimeout(() => c.abort(), 20000);
      const res = await fetch(url, { redirect: "follow", signal: c.signal, headers: { "User-Agent": "domesday-live-content-check/1.0 (+https://domesdaylive.co.uk)" } });
      clearTimeout(t);
      if (res.status === 429 && attempt === 0) { await new Promise((r) => setTimeout(r, 5000)); continue; }
      return { url, status: res.status };
    } catch (e) { if (attempt === 1) return { url, status: 0, error: e.cause?.code ?? e.name }; }
  }
  return { url, status: 0 };
}

let links = [];
if (!process.argv.includes("--no-links")) {
  const urls = [...new Set([...pages.flatMap((p) => p.urls), ...sourceLinks()])];
  let i = 0;
  await Promise.all(Array.from({ length: 4 }, async () => { while (i < urls.length) { const u = urls[i++]; links.push(await check(u)); } }));
}


// Sources a build script reads from one named file. The rest (GOV.UK releases, ONS time series, OECD, NHS England) are looked up afresh on every run, so a new release reaches the
// site by itself; these would not, so each is compared with what the publisher now offers. A publisher that cannot be reached is skipped here and the weekly refresh reports it.
const UA = { "User-Agent": "domesday-live-content-check/1.0 (+https://domesdaylive.co.uk)" };
// Asks politely: a pause before each request, and a longer wait and another try when the publisher says it is busy (ONS answers 429 to a quick run of requests).
// Returns { body } or { failed: "why" }, so a source that could not be asked shows up in the report instead of looking like "nothing newer".
async function ask(url, as = "json") {
  let why = "no answer";
  for (let attempt = 0; attempt < 4; attempt += 1) {
    await new Promise((r) => setTimeout(r, attempt === 0 ? 1500 : 12000 * attempt));
    try {
      const c = new AbortController();
      const t = setTimeout(() => c.abort(), 25000);
      const res = await fetch(url, { headers: UA, signal: c.signal });
      clearTimeout(t);
      if (res.ok) return { body: await res[as === "json" ? "json" : "text"]() };
      if (as === "exists" && res.status === 404) return { body: null, missing: true };
      why = `answered ${res.status}`;
      if (res.status !== 429 && res.status < 500) break;
    } catch (e) { why = `could not be reached (${e.cause?.code ?? e.name})`; }
  }
  return { failed: why };
}
async function newEditions() {
  const out = [];
  const script = (f) => fs.readFileSync(path.join(here, f), "utf8");
  const how = (f) => `Check the new tables still have the same layout, put the new address in scripts/${f}, rebuild it (node scripts/${f}), and read the page's wording against the new figures.`;
  const seen = new Set();
  for (const f of ["build-inequality-data.mjs", "build-place-data.mjs", "build-brexit-data.mjs"]) {
    for (const { dataset, edition } of pinnedOnsFiles(script(f))) {
      if (seen.has(`${dataset}/${edition}`)) continue;
      seen.add(`${dataset}/${edition}`);
      const got = await ask(`https://www.ons.gov.uk${dataset}/data`);
      if (got.failed) { out.push({ name: `ONS ${dataset.split("/").at(-1)}`, problem: `could not be asked whether there is a newer edition than ${edition} (${got.failed}), so it was not checked this week.` }); continue; }
      const newest = newestOnsEdition(got.body);
      if (!newest) out.push({ name: `ONS ${dataset.split("/").at(-1)}`, problem: `answered, but its page no longer lists editions in the form this check reads, so it was not checked this week.` });
      else if (newest !== edition) out.push(editionFinding({ source: `ONS ${dataset.split("/").at(-1)}`, script: f, pinned: edition, newest, how: how(f) }));
    }
  }
  const slug = pinnedHbaiSlug(script("build-inequality-data.mjs"));
  const hb = await ask("https://www.gov.uk/api/content/government/collections/households-below-average-income-hbai--2");
  const newestHbai = hb.failed ? null : newestHbaiSlug(hb.body);
  if (hb.failed || !newestHbai) out.push({ name: "DWP Households Below Average Income", problem: `could not be checked for a newer release (${hb.failed ?? "the collection page lists no release in the form this check reads"}).` });
  else if (slug && hbaiEndYear(newestHbai) > hbaiEndYear(slug)) out.push(editionFinding({ source: "DWP Households Below Average Income", script: "build-inequality-data.mjs and build-place-data.mjs", pinned: slug.replace(/.*ending-/, ""), newest: newestHbai.replace(/.*ending-/, ""), how: how("build-inequality-data.mjs") }));
  const sipri = pinnedSipriYear(script("build-defence-data.mjs"));
  const sp = await ask("https://www.sipri.org/databases/milex", "text");
  const sipriNewest = sp.failed ? null : newestSipriYear(sp.body);
  if (sp.failed || !sipriNewest) out.push({ name: "SIPRI military expenditure database", problem: `could not be checked for a newer file (${sp.failed ?? "its page lists no file in the form this check reads"}).` });
  else if (sipri && sipriNewest > sipri) out.push(editionFinding({ source: "SIPRI military expenditure database", script: "build-defence-data.mjs", pinned: String(sipri), newest: String(sipriNewest), how: how("build-defence-data.mjs") }));
  // Yearly ONS pages the site quotes (a salary, a pay gap, a wealth survey): is there already a page for the next year's edition?
  const sources = [];
  const walk = (dir) => { for (const f of fs.readdirSync(dir, { withFileTypes: true })) { const full = path.join(dir, f.name); if (f.isDirectory()) walk(full); else if (/\.(jsx?|mjs)$/.test(f.name) && !/\.test\./.test(f.name)) sources.push(full); } };
  walk(path.join(here, "../src"));
  const text = sources.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  // Every GOV.UK statistics release the pages link to by name: has the same series published a later one? (The courts and prisons pages once ran a quarter behind unnoticed.)
  const cited = new Set(citedStatistics(text));
  const collections = new Map();
  const unasked = [];
  for (const page of cited) {
    const got = await ask(`https://www.gov.uk/api/content${page}`);
    if (got.failed) { unasked.push(`${page} (${got.failed})`); continue; }
    for (const c of got.body.links?.document_collections ?? []) {
      if (!collections.has(c.base_path)) collections.set(c.base_path, await ask(`https://www.gov.uk/api/content${c.base_path}`));
      const coll = collections.get(c.base_path);
      if (coll.failed) { unasked.push(`${c.base_path} (${coll.failed})`); continue; }
      const later = laterEdition(got.body.title, coll.body.links?.documents ?? []);
      if (later && !cited.has(later.path)) { out.push({ name: got.body.title, problem: `the site links to this edition, but "${later.title}" is out (https://www.gov.uk${later.path}). Read it, then update the figures, the wording and the link.` }); break; }
    }
  }
  if (unasked.length) out.push({ name: "GOV.UK statistics the pages link to", problem: `${unasked.length} could not be asked for a later edition this week: ${unasked.slice(0, 4).join("; ")}.` });
  for (const e of yearlyOnsEditions(text)) {
    const got = await ask(e.nextUrl, "exists");
    const name = `ONS ${e.url.split("/").at(-2)}`;
    if (got.failed) out.push({ name, problem: `could not be asked whether the ${e.next} edition is out (${got.failed}), so it was not checked this week.` });
    else if (!got.missing) out.push({ name, problem: `the site quotes the ${e.shown} edition (${e.url}) but the ${e.next} edition is out (${e.nextUrl}). Update the figures and wording that quote it, and the address.` });
  }
  return out;
}
// "What changes for you" is typed by hand, so each entry is held against its GOV.UK page: still there, still saying the figure, not updated since it was read.
async function comingChanges() {
  const checked = HAND_KEPT.find((h) => h.id === "coming-changes")?.checked;
  const today = now.toISOString().slice(0, 10);
  const out = [];
  const pages = new Map();
  for (const change of CHANGES.filter((c) => c.date > today && govPath(c.source?.[1]))) {
    const at = govPath(change.source[1]);
    if (!pages.has(at)) pages.set(at, await ask(`https://www.gov.uk/api/content${at}`, "exists"));
    const got = pages.get(at);
    // "exists" reads the answer as text
    const answer = got.failed || got.missing ? got : { body: JSON.parse(got.body) };
    out.push(...changeFindings(change, answer, checked));
  }
  return out;
}
// The data service's address and a read key: the weekly workflow supplies them, and on this computer the site's own public ones in .env will do.
function database() {
  let url = process.env.SUPABASE_URL, key = process.env.SUPABASE_KEY;
  if (!url || !key) {
    try {
      const env = fs.readFileSync(path.join(here, "../.env"), "utf8");
      const value = (name) => new RegExp(`^${name}=["']?([^"'\\r\\n]+)`, "m").exec(env)?.[1];
      url = value("VITE_SUPABASE_URL");
      key = value("VITE_SUPABASE_ANON_KEY");
    } catch { /* no .env here */ }
  }
  return url && key ? { url, key } : null;
}
async function rowsFrom({ url, key }, query) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const res = await fetch(`${url}/rest/v1/${query}`, { headers: { apikey: key, Authorization: `Bearer ${key}`, Range: `${from}-${from + 999}`, "Range-Unit": "items" } });
    if (!res.ok) throw new Error(`answered ${res.status}`);
    const page = await res.json();
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
}

// The titles of Commons votes held in the last 45 days, from Parliament's votes service.
async function recentDivisions() {
  const since = new Date(now - 45 * 86400000).toISOString().slice(0, 10);
  const titles = [];
  for (let skip = 0; ; skip += 25) {
    const got = await ask(`https://commonsvotes-api.parliament.uk/data/divisions.json/search?queryParameters.startDate=${since}&queryParameters.take=25&queryParameters.skip=${skip}`);
    if (got.failed) throw new Error(`the votes service ${got.failed}`);
    titles.push(...got.body.map((d) => d.Title));
    if (got.body.length < 25) return titles;
  }
}

// Everything the site labels by rule, checked against what is there now (scripts/sorting-checks.mjs).
async function sorting() {
  const db = database();
  if (!db) return [{ name: "Labels and categories", problem: "could not be checked because there is no data service address and key here." }];
  const json = (f) => JSON.parse(fs.readFileSync(path.join(here, f), "utf8"));
  const out = [];
  const input = { reviewedBills: json("reviewed-bills.json"), reviewed: json("reviewed-sorting.json"), standardsEntries: json("../src/data/standardsReportDetails.json"), donorLabels: json("../src/data/donorSectors.json") };
  const sources = {
    bills: () => rowsFrom(db, "bills?select=short_title,sponsoring_department&order=id.asc"),
    standards: () => rowsFrom(db, "standards_reports?select=id,extracted_name,publication_date&order=id.asc"),
    committees: async () => (await rowsFrom(db, "committees?select=name&order=name.asc")).map((r) => r.name),
    offices: async () => (await rowsFrom(db, "politicians?select=cabinet_role&cabinet_role=not.is.null&order=id.asc")).map((r) => r.cabinet_role),
    categories: async () => (await rowsFrom(db, "financial_interests?select=category&order=id.asc")).map((r) => r.category),
    donationTypes: async () => (await rowsFrom(db, "party_donations?select=donation_type&order=id.asc")).map((r) => r.donation_type),
    divisions: recentDivisions,
    donations: async () => [
      ...(await rowsFrom(db, "party_donations?select=donor_name,donor_status,value&order=id.asc")).map((r) => ({ name: r.donor_name, value: r.value, status: r.donor_status })),
      ...(await rowsFrom(db, "financial_interests?select=donor_name,value_amount,category&category=like.Donations*&order=id.asc")).map((r) => ({ name: r.donor_name, value: r.value_amount })),
    ],
  };
  input.donorKey = donorKeyWith(json("../src/data/donorLinks.json"), SAME_DONOR);
  for (const [name, load] of Object.entries(sources)) {
    try { input[name] = await load(); } catch (e) { out.push({ name: `Labels: ${name}`, problem: `could not be checked (${e.message}).` }); }
  }
  return [...out, ...sortingFindings(input)];
}

// Individuals who have given £100,000 or more but have no profile yet. Without the data service the section says so instead of quietly passing.
async function donorGaps() {
  const db = database();
  if (!db) return [{ name: "Donor profiles", problem: "could not be checked because there is no data service address and key here." }];
  try {
    const rows = await rowsFrom(db, "party_donations?select=donor_name,donor_status,value&donor_status=eq.Individual&order=id.asc");
    // Grouped as the site groups them, hand-joined spellings included.
    const short = (name) => readName(name, { person: true }).short;
    const joined = new Map(SAME_DONOR.map(([as, is]) => [short(as), short(is)]));
    const searched = searchedRecently(JSON.parse(fs.readFileSync(path.join(here, "reviewed-sorting.json"), "utf8")), "people");
    return donorsWithoutProfile(rows, JSON.parse(read("donorProfiles.json")), (name) => joined.get(short(name)) ?? short(name), 100000, searched);
  } catch (e) { return [{ name: "Donor profiles", problem: `could not be checked (${e.message}).` }]; }
}
const donorGapList = process.argv.includes("--no-links") ? [] : await donorGaps();
const sortingList = process.argv.includes("--no-links") ? [] : await sorting();
const editions = process.argv.includes("--no-links") ? [] : await newEditions();
const changesList = process.argv.includes("--no-links") ? [] : await comingChanges();

const quietFeeds = process.argv.includes("--no-links") ? [] : silentFeeds(await fetchFeeds(fetch, 20000));
const outletChanges = process.argv.includes("--no-links") ? [] : await outletDrift();
const newControllers = controlChanges(PUBLISHERS, JSON.parse(read("companyRegister.json")).companies, REVIEWED);
// The live panel on Watching Parliament depends on the shape of Parliament's screen service, which nothing else would notice changing.
async function screenFeed() {
  try {
    const r = await fetch("https://now-api.parliament.uk/api/Message/message/CommonsMain/current", { signal: AbortSignal.timeout(20000) });
    if (r.ok && parseScreen(await r.json())) return [];
  } catch { /* said below */ }
  return [{ name: "On now in the Commons", problem: "Parliament’s screen service did not answer in the shape the page reads, so check api/commons-now.js and src/lib/commonsNow.js" }];
}
const screenProblems = process.argv.includes("--no-links") ? [] : await screenFeed();
// The dark money page's figures are set by law, so the law is read again for them.
async function associationLaw() {
  try {
    const r = await fetch(`${ASSOCIATION_RULES.source}/data.xml`, { signal: AbortSignal.timeout(30000) });
    if (r.ok) return goneFromLaw(await r.text(), ASSOCIATION_RULES).map((k) => ({ name: "Unincorporated associations", problem: `£${ASSOCIATION_RULES[k].toLocaleString("en-GB")} (${k}) is no longer in Schedule 19A, so re-read it and change src/data/associationRules.js` }));
  } catch { /* said below */ }
  return [{ name: "Unincorporated associations", problem: "Schedule 19A could not be read from legislation.gov.uk, so the dark money figures were not checked" }];
}
const lawProblems = process.argv.includes("--no-links") ? [] : await associationLaw();

const budget = datedState({ shown: BUDGET_SHOWN, latest: JSON.parse(read("latestBudget.json")), today: now.toISOString().slice(0, 10) }).newer;
const overtaken = budget ? [{ name: "The Budget pictures", problem: `${budget.name} (${budget.date}) is newer than the Budget they were drawn for, so visitors now see them folded away: redraw howBudgetWorks.jsx, BudgetHome and publicSpending.js, then move BUDGET_SHOWN in src/lib/dated.js` }] : [];

const stopped = [...staleData(files, now), ...fromHereDue(files, now, Boolean(process.env.GITHUB_ACTIONS))];
const { text, total } = report([
  ["Pages whose figures are due a re-check", staleExplainers(pages, now)],
  ["Saved data that has stopped refreshing", stopped],
  ["Pages whose hand-written wording is due a re-check", staleCheckedConstants(checkedConstants, now)],
  ["Dated changes that no longer match their source", changesList],
  ["Hand-typed data that is due another look", handKeptDue(HAND_KEPT, now, (r) => { try { return r.stamp ? JSON.parse(read(r.stamp.file))[r.stamp.key] : null; } catch { return null; } })],
  ["Facts with a built-in end date", [...moving, ...dueDates(DUE, now)]],
  ["Newer editions the site is not reading yet", editions],
  ["Big individual donors with no profile yet", donorGapList],
  ["Labels and categories to check", sortingList],
  ["Pictures overtaken by a newer Budget", overtaken],
  ["Headline feeds on In the news that have gone quiet", quietFeeds],
  ["Editors and bosses on In the news that may have changed", outletChanges],
  ["Owners of news publishers that may have changed", process.argv.includes("--no-links") ? [] : newControllers],
  ["The live Commons panel", screenProblems],
  ["Figures set by law", lawProblems],
  ["Source links that have gone", brokenLinks(links)],
]);
console.log(text);
// With --no-links (the daily data run) only data that has stopped refreshing is a failure: everything else is the Monday check's to raise, and would
// otherwise mark the daily run red every day until someone dealt with it.
if (process.argv.includes("--no-links")) {
  if (stopped.length) console.error(`Saved data that has stopped refreshing: ${stopped.map((s) => s.name).join(", ")}`);
  process.exit(stopped.length ? 1 : 0);
}
process.exit(total ? 1 : 0);

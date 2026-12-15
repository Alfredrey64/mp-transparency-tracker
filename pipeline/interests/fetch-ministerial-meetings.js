// fetch-ministerial-meetings.js
//
// What this does, in plain terms:
// 1. Searches GOV.UK for the departments' quarterly returns of ministers' meetings for the last five quarters.
// 2. For each department, reads the meetings files of its newest quarter (see ministerialMeetings.js for what counts and how it is read).
// 3. Writes frontend/src/data/ministerialMeetings.json. A department whose files cannot be read keeps what was saved, and if too little is found
//    altogether the file is left alone.
// 4. From the same pages, reads the tables of overseas trips for the last four quarters (see ministerialTravel.js) into frontend/src/data/ministerialTravel.json,
//    on the same terms.
//
// Run it with: node pipeline/interests/fetch-ministerial-meetings.js

import { existsSync, readFileSync, writeFileSync } from "fs";
import { fetchRetry, mapLimit } from "../shared/httpFetch.js";
import { readXlsx } from "../shared/xlsx-lite.js";
import { parseCsv } from "../constituencies/councils.js";
import { fromTravelFile, mergeTravel, readTravel, readTripsWell, toTravelFile, wantedTravelAttachment } from "./ministerialTravel.js";
import { decodeCsv, filesByQuarter, fromFile, mergeDepartments, publicationKey, quarter, quarterOf, readMeetings, readWell, toFile, wantedAttachment, wantedPublication } from "./ministerialMeetings.js";

const OUTPUT = "frontend/src/data/ministerialMeetings.json";
const TRAVEL_OUTPUT = "frontend/src/data/ministerialTravel.json";
const MIN_TRAVEL_SOURCES = 12;
const SEARCH = "https://www.gov.uk/api/search.json";
const CONTENT = "https://www.gov.uk/api/content";
const MIN_DEPARTMENTS = 12;
// Departments that put several quarters on one page, under a title that does not say "ministers" or "meetings", so a search by words does not find them.
const SPAN_PUBLISHERS = ["attorney-generals-office"];
const headers = { "User-Agent": "domesday-live (independent, non-commercial)" };

async function get(url) {
  const res = await fetchRetry(url, { headers });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res;
}
const json = async (url) => (await get(url)).json();

// The last five quarters, newest first. A quarter is published a few months after it ends.
function recentQuarters(today) {
  const now = today.getUTCFullYear() * 4 + Math.floor(today.getUTCMonth() / 3);
  return [1, 2, 3, 4, 5].map((n) => quarter(Math.floor((now - n) / 4), (now - n) % 4));
}

async function publications(quarters) {
  // The search also returns returns from years ago.
  const oldest = quarters.at(-1).key;
  const found = new Set();
  const years = [...new Set(quarters.map((q) => Number(q.from.slice(0, 4))))];
  const searches = [
    ...quarters.flatMap((q) => [`ministers meetings ${q.label}`, `ministerial gifts hospitality travel and meetings ${q.label}`, `ministerial transparency data ${q.label}`]),
    // A department that keeps a year on one page (the Ministry of Defence).
    ...years.map((y) => `ministerial overseas travel and meetings January to December ${y}`),
  ].flatMap((text) => [0, 100].map((start) => ({ text, start })));
  await mapLimit(searches, 4, async ({ text, start }) => {
    const query = new URLSearchParams({ q: text, count: "100", start: String(start), fields: "title,link", filter_content_store_document_type: "transparency" });
    for (const r of (await json(`${SEARCH}?${query}`)).results) if (wantedPublication(r.title) && publicationKey(r.title) >= oldest && r.link.startsWith("/government/publications/")) found.add(r.link);
  });
  await mapLimit(SPAN_PUBLISHERS, 2, async (organisation) => {
    const query = new URLSearchParams({ q: "transparency data", count: "50", order: "-public_timestamp", fields: "title,link", filter_organisations: organisation, filter_content_store_document_type: "transparency" });
    for (const r of (await json(`${SEARCH}?${query}`)).results) if (wantedPublication(r.title) && publicationKey(r.title) >= oldest && r.link.startsWith("/government/publications/")) found.add(r.link);
  });
  return [...found];
}

// A file that holds both meetings and trips is downloaded once.
const downloads = new Map();
const download = (url) => {
  if (!downloads.has(url)) downloads.set(url, get(url).then(async (res) => Buffer.from(await res.arrayBuffer())));
  return downloads.get(url);
};
const gridsOf = async (attachment, kind) => {
  const bytes = await download(attachment.url);
  return kind === "csv" ? [parseCsv(decodeCsv(bytes))] : Object.values(readXlsx(bytes));
};

async function readAttachment(attachment, kind, period) {
  const grids = await gridsOf(attachment, kind);
  const tables = grids.map((grid) => readMeetings(grid, period)).filter(Boolean);
  if (!tables.length) return null;
  return { rows: tables.flatMap((t) => t.rows), rejected: tables.reduce((n, t) => n + t.rejected, 0) };
}

async function main() {
  const links = await publications(recentQuarters(new Date()));
  const contents = await mapLimit(links, 4, async (link) => {
    try {
      return { link, page: await json(`${CONTENT}${link}`) };
    } catch (e) {
      console.warn(`  could not read ${link}: ${e.message}`);
      return null;
    }
  });
  // The files of each page that may hold meetings (or trips), grouped by the quarter they cover.
  const pagesFor = (wanted) =>
    contents.filter(Boolean).flatMap(({ link, page }) => {
      const name = page.links?.primary_publishing_organisation?.[0]?.title ?? page.links?.organisations?.[0]?.title;
      const files = (page.details?.attachments ?? []).map((a) => ({ a, kind: wanted(a) })).filter((x) => x.kind);
      return name ? filesByQuarter(page.title, files).map(({ period, files: group }) => ({ name, period, url: `https://www.gov.uk${link}`, files: group })) : [];
    });
  const pages = pagesFor(wantedAttachment);

  const byDepartment = Map.groupBy(pages.filter((p) => p.files.length), (p) => p.name);
  const fresh = [];
  for (const [name, list] of byDepartment) {
    // Newest quarter first; an older one is used only if nothing newer can be read.
    for (const key of [...new Set(list.map((p) => p.period.key))].sort((a, b) => b - a)) {
      const same = list.filter((p) => p.period.key === key);
      const rows = [];
      let ok = true;
      for (const page of same) {
        for (const { a, kind } of page.files) {
          try {
            const read = await readAttachment(a, kind, page.period);
            if (read && (read.rows.length || read.rejected)) {
              if (!readWell(read)) {
                ok = false;
                console.warn(`  ${name}: "${a.title}" was not read well (${read.rows.length} read, ${read.rejected} not)`);
              }
              rows.push(...read.rows);
            }
          } catch (e) {
            ok = false;
            console.warn(`  ${name}: could not read "${a.title}": ${e.message}`);
          }
        }
      }
      if (ok && rows.length) {
        const unique = [...new Map(rows.map((r) => [r.join("|"), r])).values()].sort((a, b) => b[1].localeCompare(a[1]) || a[0].localeCompare(b[0]));
        fresh.push({ name, quarter: same[0].period, url: same[0].url, rows: unique });
        break;
      }
    }
  }

  const saved = existsSync(OUTPUT) ? fromFile(JSON.parse(readFileSync(OUTPUT, "utf8"))) : [];
  const { departments, notes } = mergeDepartments(saved, fresh);
  notes.forEach((n) => console.warn(`  ${n}`));
  if (fresh.length < MIN_DEPARTMENTS) {
    console.error(`Only ${fresh.length} departments could be read today, so ${OUTPUT} was left as it is.`);
    process.exit(1);
  }
  writeFileSync(OUTPUT, toFile({ generated: new Date().toISOString().slice(0, 10), departments }));
  for (const d of departments) console.log(`  ${d.name}: ${d.rows.length} meetings, ${d.quarter.label}`);
  console.log(`Wrote ${OUTPUT}: ${departments.reduce((n, d) => n + d.rows.length, 0)} meetings from ${departments.length} departments.`);

  if (!(await writeTravel(pagesFor(wantedTravelAttachment)))) process.exit(1);
}

// One department's one quarter at a time: every file of it that holds a trips table. Returns false when too little could be read to trust.
async function writeTravel(tripPages) {
  const bySource = Map.groupBy(tripPages.filter((p) => p.files.length), (p) => `${p.name}|${p.period.key}`);
  const fresh = [];
  for (const group of bySource.values()) {
    const { name, period, url } = group[0];
    const rows = [];
    let ok = true;
    for (const page of group) {
      for (const { a, kind } of page.files) {
        try {
          const tables = (await gridsOf(a, kind)).map((grid) => readTravel(grid, period)).filter(Boolean);
          const read = { rows: tables.flatMap((t) => t.rows), rejected: tables.reduce((n, t) => n + t.rejected, 0) };
          if (read.rows.length || read.rejected) {
            if (!readTripsWell(read)) {
              ok = false;
              console.warn(`  ${name}: trips in "${a.title}" were not read well (${read.rows.length} read, ${read.rejected} not)`);
            }
            rows.push(...read.rows);
          }
        } catch (e) {
          ok = false;
          console.warn(`  ${name}: could not read "${a.title}": ${e.message}`);
        }
      }
    }
    if (ok) fresh.push({ name, quarter: period, url, rows: [...new Map(rows.map((r) => [r.join("|"), r])).values()].sort((a, b) => b[1].localeCompare(a[1]) || a[0].localeCompare(b[0])) });
  }
  const saved = existsSync(TRAVEL_OUTPUT) ? fromTravelFile(JSON.parse(readFileSync(TRAVEL_OUTPUT, "utf8"))) : [];
  const { sources, notes } = mergeTravel(saved, fresh);
  notes.forEach((n) => console.warn(`  ${n}`));
  if (fresh.filter((s) => s.rows.length).length < MIN_TRAVEL_SOURCES) {
    console.error(`Only ${fresh.filter((s) => s.rows.length).length} departments' quarters of trips could be read today, so ${TRAVEL_OUTPUT} was left as it is.`);
    return false;
  }
  writeFileSync(TRAVEL_OUTPUT, toTravelFile({ generated: new Date().toISOString().slice(0, 10), sources }));
  console.log(`Wrote ${TRAVEL_OUTPUT}: ${sources.reduce((n, s) => n + s.rows.length, 0)} trips from ${sources.length} returns.`);
  return true;
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

// fetch-official-text.js
//
// Reads, for each entry the site explains, the part of the official document that says what it is about, and saves it beside the data it explains:
//   officialReports.json       the Summary of a select committee report           (Committees API)
//   officialInstruments.json   "What does the legislation do?" in a statutory instrument's Explanatory Memorandum  (legislation.gov.uk)
//   officialClauses.json       the commentary on a clause that a House of Lords vote was about   (Bills API, the bill's Explanatory Notes)
// Documents are read in memory and not kept. Only entries not already saved are read, so most days this asks for very little. A document that cannot be read, or has no
// such section, is noted as empty and tried again after a week. Nothing here is written by a model.
//
// Run it with: node pipeline/bills/fetch-official-text.js

import { existsSync, readFileSync, writeFileSync } from "fs";
import { fetchRetry, mapLimit } from "../shared/httpFetch.js";
import { pdfLines } from "../shared/pdfText.js";
import { clauseNote, headingKey, memoSummary, reportSummary } from "../shared/officialText.js";

const DATA = "frontend/src/data";
const FILES = { report: `${DATA}/officialReports.json`, si: `${DATA}/officialInstruments.json`, clause: `${DATA}/officialClauses.json` };
const RETRY_DAYS = 7;
const MAX_PER_RUN = 400;

const read = (path, fallback) => (existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : fallback);
const today = new Date().toISOString().slice(0, 10);

async function ok(url, init) {
  const res = await fetchRetry(url, init);
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return res;
}
const json = async (url) => (await ok(url, { headers: { Accept: "application/json" } })).json();

async function reportText(id) {
  const api = "https://committees-api.parliament.uk/api";
  const pub = await json(`${api}/Publications/${id}`);
  const doc = (pub.documents ?? []).find((d) => (d.files ?? []).some((f) => f.format === "pdf"));
  if (!doc) return null;
  const file = await json(`${api}/Publications/${id}/Document/${doc.documentId}/OriginalFormat`);
  const t = reportSummary(await pdfLines(Buffer.from(file.data, "base64"), { maxPages: 14 }));
  return t && { t, url: `https://committees.parliament.uk/publications/${id}/default/` };
}

async function memoText(record) {
  const base = record.link?.replace(/\/made\/?$/, "");
  if (!base?.startsWith("https://www.legislation.gov.uk/")) return null;
  // a draft has no "made" version yet
  const xml = await (await ok(base.includes("/ukdsi/") ? `${base.replace(/\/contents$/, "")}/data.xml` : `${base}/made/data.xml`)).text();
  const found = [...xml.matchAll(/<ukm:Alternative URI="([^"]+)"[^>]*Title="[^"]*Explanatory Memorandum"/g)][0]?.[1];
  if (!found) return null;
  const url = found.replace(/^http:/, "https:");
  const t = memoSummary(await pdfLines(await (await ok(url)).arrayBuffer(), { maxPages: 8 }));
  return t && { t, url };
}

// The newest Explanatory Notes for a bill that Parliament serves as a file. Read once per bill per run.
const notesCache = new Map();
function notesFor(billId) {
  if (!notesCache.has(billId)) {
    notesCache.set(billId, (async () => {
      const api = "https://bills-api.parliament.uk/api/v1";
      const { publications } = await json(`${api}/Bills/${billId}/Publications`);
      const pick = (publications ?? [])
        .filter((p) => /explanatory notes/i.test(p.publicationType?.name ?? "") && !/large print/i.test(p.title) && p.files?.some((f) => f.contentType === "application/pdf"))
        .sort((a, b) => b.displayDate.localeCompare(a.displayDate))[0];
      if (!pick) return null;
      const file = pick.files.find((f) => f.contentType === "application/pdf");
      const url = `${api}/Publications/${pick.id}/Documents/${file.id}/Download`;
      return { url, lines: await pdfLines(await (await ok(url)).arrayBuffer()) };
    })());
  }
  return notesCache.get(billId);
}

// Which clauses the saved Lords votes were about: the heading the amendment record quotes.
export function clausesVotedOn(amendments) {
  const wanted = new Map();
  for (const r of Object.values(amendments?.votes ?? {})) {
    const heading = /Clause \d+[A-Z]?, [“"]([^”"]+)[”"]/.exec(r.does ?? "")?.[1];
    if (heading && r.bill) wanted.set(`clause:${r.bill}:${headingKey(heading)}`, { bill: r.bill, heading });
  }
  return [...wanted];
}

async function main() {
  const reports = read(`${DATA}/committeeReports.json`, { reports: [] }).reports;
  const recent = read(`${DATA}/statutoryInstruments.json`, { recent: [] }).recent;
  const items = [
    ...reports.map((r) => [`report:${r.id}`, () => reportText(r.id)]),
    ...recent.map((r) => [`si:${r.id}`, () => memoText(r)]),
    ...clausesVotedOn(read(`${DATA}/lordsAmendments.json`, {})).map(([key, c]) => [key, async () => {
      const notes = await notesFor(c.bill);
      const t = notes && clauseNote(notes.lines, c.heading);
      return t ? { t, url: notes.url } : null;
    }]),
  ];
  // one list while working, keyed "kind:id"; written back out as one file per kind
  const saved = Object.fromEntries(Object.entries(FILES).flatMap(([kind, path]) => Object.entries(read(path, {})).map(([id, v]) => [`${kind}:${id}`, v])));
  const stale = (hit) => !hit || (!hit.t && Date.parse(today) - Date.parse(hit.tried) > RETRY_DAYS * 864e5);
  const todo = items.filter(([key]) => stale(saved[key])).slice(0, MAX_PER_RUN);
  console.log(`${items.length} entries, ${todo.length} to read`);
  let found = 0;
  let failed = 0;
  await mapLimit(todo, 3, async ([key, get]) => {
    try {
      const hit = await get();
      saved[key] = hit ?? { t: null, tried: today };
      if (hit) found++;
    } catch (e) {
      failed++;
      console.warn(`  ${key}: ${e.message}`);
    }
  }, { pauseMs: 200 });
  const live = new Set(items.map(([k]) => k));
  const kept = Object.fromEntries(Object.entries(saved).filter(([k]) => live.has(k)).sort(([a], [b]) => a.localeCompare(b)));
  for (const [kind, path] of Object.entries(FILES)) {
    writeFileSync(path, `${JSON.stringify(Object.fromEntries(Object.entries(kept).filter(([k]) => k.startsWith(`${kind}:`)).map(([k, v]) => [k.slice(kind.length + 1), v])))}\n`);
  }
  console.log(`Official text: ${found} new, ${failed} failed, ${Object.values(kept).filter((v) => v.t).length} of ${items.length} entries have it`);
  // Every read failing means a source has changed, which should show in the daily run rather than pass quietly.
  if (todo.length >= 5 && failed === todo.length) process.exit(1);
}

if (process.argv[1]?.endsWith("fetch-official-text.js")) main().catch((e) => { console.error(e); process.exit(1); });

// fetch-lords-amendments.js
//
// What this does, in plain terms:
// 1. Takes the Lords votes the site shows (frontend/src/data/lordsVotes.json).
// 2. For each one on a numbered amendment to a bill, asks Parliament's Bills API for that amendment, and reads the heading of the clause it touches from the
//    printed bill.
// 3. Writes frontend/src/data/lordsAmendments.json, which the How peers vote page reads under each vote.
// 4. Does the same for Commons votes on a numbered amendment or new clause, into frontend/src/data/commonsAmendments.json, which the pages showing how MPs voted read.
//
// A vote already read is kept and not asked for again, so a day's run only reads new votes. Run it with: node pipeline/votes/fetch-lords-amendments.js

import fs from "fs";
import { amendmentNumber, amendmentRecord, headingsFrom, pickByName, printBefore, searchWords, stagesOn } from "./lordsAmendments.js";
import { commonsAmendment } from "./voteNotes.js";

const DATA = "frontend/src/data";
const OUTPUT_PATH = `${DATA}/lordsAmendments.json`;
const COMMONS_PATH = `${DATA}/commonsAmendments.json`;
const DIVISIONS = "https://commonsvotes-api.parliament.uk/data/divisions.json/search";
const NEWEST = 150;
const BILLS = "https://bills-api.parliament.uk/api/v1";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function read(url, as = "json", tries = 4) {
  for (let i = 1; ; i += 1) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "site-data-builder/1.0" }, signal: AbortSignal.timeout(60000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res[as]();
    } catch (error) {
      if (i >= tries) throw new Error(`${url}: ${error.message}`);
      await sleep(1500 * i);
    }
  }
}

const once = new Map();
const cached = (key, make) => {
  if (!once.has(key)) once.set(key, make());
  return once.get(key);
};

const billFor = (title) => cached(`bill ${title}`, async () => pickByName((await read(`${BILLS}/Bills?SearchTerm=${encodeURIComponent(searchWords(title))}&SortOrder=DateUpdatedDescending&Take=60`)).items, title));

const stagesOf = (billId) => cached(`stages ${billId}`, async () => (await read(`${BILLS}/Bills/${billId}/Stages?Take=100`)).items ?? []);

const amendmentsOf = (billId, stageId) => cached(`amendments ${billId} ${stageId}`, async () => {
  const all = [];
  for (;;) {
    const page = await read(`${BILLS}/Bills/${billId}/Stages/${stageId}/Amendments?Take=40&Skip=${all.length}`);
    all.push(...(page.items ?? []));
    if (!page.items?.length || all.length >= page.totalResults) return all;
  }
});

const publicationsOf = (billId) => cached(`publications ${billId}`, async () => (await read(`${BILLS}/Bills/${billId}/Publications`)).publications ?? []);
const headingsOf = (print) => cached(`print ${print.publication}`, async () => headingsFrom(await read(`${BILLS}/Publications/${print.publication}/Documents/${print.file}/Download`, "text")));

// null when Parliament holds nothing to match the vote to, which is remembered too, with the day it was looked for. `number` is the amendment's place in the list
// for that day ("28", or "NC8" for a Commons new clause).
async function lookUp({ title, date, number, house }) {
  const bill = await billFor(title);
  if (!number || !bill) return null;
  let stage = null;
  let found = null;
  for (const candidate of stagesOn(await stagesOf(bill.billId), date, house)) {
    found = (await amendmentsOf(bill.billId, candidate.id)).find((a) => String(a.marshalledListText).toUpperCase() === number);
    if (found) { stage = candidate; break; }
  }
  if (!found) return null;
  const full = await read(`${BILLS}/Bills/${bill.billId}/Stages/${stage.id}/Amendments/${found.amendmentId}`);
  const print = full.clause != null || full.schedule != null ? printBefore(await publicationsOf(bill.billId), date, house) : null;
  return { ...amendmentRecord(full, print ? await headingsOf(print) : null), bill: bill.billId };
}

// Reads each vote not already on file, and writes the file. `keep` drops votes the page no longer shows.
async function collect(path, wanted, keep) {
  const previous = fs.existsSync(path) ? JSON.parse(fs.readFileSync(path, "utf8")) : { votes: {}, none: {} };
  const today = new Date().toISOString().slice(0, 10);
  // a miss is tried again after a fortnight: Parliament sometimes files an amendment late
  const due = wanted.filter((v) => !previous.votes[v.id] && !(previous.none[v.id] && Date.parse(today) - Date.parse(previous.none[v.id]) < 14 * 86400000));
  console.log(`${path}: ${wanted.length} votes on numbered amendments, ${due.length} to read.`);

  const next = { votes: { ...previous.votes }, none: { ...previous.none } };
  let failed = 0;
  for (const vote of due) {
    try {
      const record = await lookUp(vote);
      if (record) {
        next.votes[vote.id] = vote.house === "Commons" ? { ...record, title: vote.title } : record;
        delete next.none[vote.id];
      } else next.none[vote.id] = today;
    } catch (error) {
      failed += 1;
      console.warn(error.message);
    }
    await sleep(100);
  }
  if (failed > Math.max(5, due.length / 10)) throw new Error(`${failed} of ${due.length} lookups failed, so ${path} was left as it is.`);

  if (keep) for (const key of ["votes", "none"]) next[key] = Object.fromEntries(Object.entries(next[key]).filter(([id]) => keep.has(id)));
  fs.writeFileSync(path, `${JSON.stringify(next, null, 1)}\n`);
  console.log(`Wrote ${Object.keys(next.votes).length} amendments; ${Object.keys(next.none).length} votes had none to match.`);
}

async function main() {
  const lords = JSON.parse(fs.readFileSync(`${DATA}/lordsVotes.json`, "utf8")).list
    .map((v) => ({ id: v.id, title: v.title, date: v.date, number: amendmentNumber(v.note), house: "Lords" }))
    .filter((v) => v.number);
  // only the Lords votes the page still shows are kept
  await collect(OUTPUT_PATH, lords, new Set(lords.map((v) => String(v.id))));

  const divisions = [];
  for (let skip = 0; skip < NEWEST; skip += 25) divisions.push(...(await read(`${DIVISIONS}?queryParameters.take=25&queryParameters.skip=${skip}`)));
  const commons = divisions
    .map((d) => ({ id: d.DivisionId, date: String(d.Date).slice(0, 10), on: commonsAmendment(d.Title), house: "Commons" }))
    .filter((v) => v.on)
    .map((v) => ({ ...v, title: v.on.bill, number: v.on.number.toUpperCase() }));
  // a Commons vote stays on an MP's record long after it leaves the newest list, so nothing is dropped
  await collect(COMMONS_PATH, commons, null);
}

await main();

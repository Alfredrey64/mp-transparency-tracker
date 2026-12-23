// fetch-lords-amendments.js
//
// What this does, in plain terms:
// 1. Takes the Lords votes the site shows (frontend/src/data/lordsVotes.json).
// 2. For each one on a numbered amendment to a bill, asks Parliament's Bills API for that amendment, and reads the heading of the clause it touches from the
//    printed bill.
// 3. Writes frontend/src/data/lordsAmendments.json, which the How peers vote page reads under each vote.
//
// A vote already read is kept and not asked for again, so a day's run only reads new votes. Run it with: node pipeline/votes/fetch-lords-amendments.js

import fs from "fs";
import { amendmentNumber, amendmentRecord, headingsFrom, pickByName, printBefore, searchWords, stageOn } from "./lordsAmendments.js";

const DATA = "frontend/src/data";
const OUTPUT_PATH = `${DATA}/lordsAmendments.json`;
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

const billFor = (title) => cached(`bill ${title}`, async () => pickByName((await read(`${BILLS}/Bills?SearchTerm=${encodeURIComponent(searchWords(title))}&Take=60`)).items, title));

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

// null when Parliament holds nothing to match the vote to, which is remembered too, with the day it was looked for.
async function lookUp(vote) {
  const number = amendmentNumber(vote.note);
  const bill = await billFor(vote.title);
  if (!number || !bill) return null;
  const stage = stageOn(await stagesOf(bill.billId), vote.date);
  if (!stage) return null;
  const found = (await amendmentsOf(bill.billId, stage.id)).find((a) => String(a.marshalledListText).toUpperCase() === number);
  if (!found) return null;
  const full = await read(`${BILLS}/Bills/${bill.billId}/Stages/${stage.id}/Amendments/${found.amendmentId}`);
  const print = full.clause != null || full.schedule != null ? printBefore(await publicationsOf(bill.billId), vote.date) : null;
  return { ...amendmentRecord(full, print ? await headingsOf(print) : null), bill: bill.billId };
}

async function main() {
  const votes = JSON.parse(fs.readFileSync(`${DATA}/lordsVotes.json`, "utf8")).list;
  const previous = fs.existsSync(OUTPUT_PATH) ? JSON.parse(fs.readFileSync(OUTPUT_PATH, "utf8")) : { votes: {}, none: {} };
  const today = new Date().toISOString().slice(0, 10);
  const wanted = votes.filter((v) => amendmentNumber(v.note));
  // a miss is tried again after a fortnight: Parliament sometimes files an amendment late
  const due = wanted.filter((v) => !previous.votes[v.id] && !(previous.none[v.id] && Date.parse(today) - Date.parse(previous.none[v.id]) < 14 * 86400000));
  console.log(`${wanted.length} votes on numbered amendments, ${due.length} to read.`);

  const next = { votes: { ...previous.votes }, none: { ...previous.none } };
  let failed = 0;
  for (const vote of due) {
    try {
      const record = await lookUp(vote);
      if (record) {
        next.votes[vote.id] = record;
        delete next.none[vote.id];
      } else next.none[vote.id] = today;
    } catch (error) {
      failed += 1;
      console.warn(error.message);
    }
    await sleep(100);
  }
  if (failed > Math.max(5, due.length / 10)) throw new Error(`${failed} of ${due.length} lookups failed, so ${OUTPUT_PATH} was left as it is.`);

  // only the votes the page still shows are kept
  const shown = new Set(wanted.map((v) => String(v.id)));
  for (const key of ["votes", "none"]) next[key] = Object.fromEntries(Object.entries(next[key]).filter(([id]) => shown.has(id)));
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(next, null, 1)}\n`);
  console.log(`Wrote ${Object.keys(next.votes).length} amendments; ${Object.keys(next.none).length} votes had none to match.`);
}

await main();

// fetch-vote-notes.js
//
// What this does, in plain terms:
// 1. Lists the newest Commons votes (Commons Votes API) and the Lords votes the site already holds (frontend/src/data/lordsVotes.json).
// 2. For each vote on a proposed change to a bill that has no plain line yet, finds that change in the Bills API (by bill, sitting date and number).
// 3. Saves the proposer's own explanatory statement and their party to frontend/src/data/voteNotes.json (see voteNotes.js).
//
// The site shows a hand-written line first (frontend/src/data/voteHeadlines.js), then this, then a general explanation of the kind of vote. A note that
// has been found is kept, so each run only asks about new votes. If the vote list cannot be read the file is left as it is.
//
// Run it with: node pipeline/votes/fetch-vote-notes.js

import { readFileSync, writeFileSync, existsSync } from "fs";
import { fetchRetry } from "../shared/httpFetch.js";
import { COMMONS_LINES } from "../../frontend/src/data/voteHeadlines.js";
import { billKey, commonsAmendment, lordsAmendment, plainStatement, proposer } from "./voteNotes.js";

const BILLS = "https://bills-api.parliament.uk/api/v1";
const VOTES = "https://commonsvotes-api.parliament.uk/data/divisions.json/search";
const OUTPUT = "frontend/src/data/voteNotes.json";
const NEWEST = 150;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson(url) {
  const res = await fetchRetry(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  await sleep(100);
  return res.json();
}

const cache = new Map();
const once = (key, make) => cache.get(key) ?? cache.set(key, make()).get(key);

const billsNamed = (name) => once(`bill:${name}`, async () => {
  const items = (await getJson(`${BILLS}/Bills?SearchTerm=${encodeURIComponent(name)}&SortOrder=DateUpdatedDescending&Take=20`)).items ?? [];
  return items.filter((b) => billKey(b.shortTitle) === billKey(name)).map((b) => b.billId);
});
const stagesOf = (bill) => once(`stages:${bill}`, async () => (await getJson(`${BILLS}/Bills/${bill}/Stages?Take=60`)).items ?? []);
const amendmentsOf = (bill, stage) => once(`amendments:${bill}:${stage}`, async () => {
  const all = [];
  for (let skip = 0; ; skip += 200) {
    const page = await getJson(`${BILLS}/Bills/${bill}/Stages/${stage}/Amendments?Take=200&Skip=${skip}`);
    all.push(...(page.items ?? []));
    if (skip + 200 >= (page.totalResults ?? 0)) return all;
  }
});

// [who proposed it, what it would do], or null where Parliament has no usable statement.
async function noteFor({ bill, number }, house, date) {
  for (const id of await billsNamed(bill)) {
    for (const stage of await stagesOf(id)) {
      if (stage.house !== house || !stage.stageSittings?.some((s) => String(s.date).slice(0, 10) === date)) continue;
      const hit = (await amendmentsOf(id, stage.id)).find((a) => a.marshalledListText === number);
      if (!hit) continue;
      const full = await getJson(`${BILLS}/Bills/${id}/Stages/${stage.id}/Amendments/${hit.amendmentId}`);
      const line = plainStatement(full.explanatoryText);
      return line ? [proposer(full.sponsors), line] : null;
    }
  }
  return null;
}

async function main() {
  const before = existsSync(OUTPUT) ? JSON.parse(readFileSync(OUTPUT, "utf8")) : { commons: {}, lords: {} };
  const commons = [];
  for (let skip = 0; skip < NEWEST; skip += 25) commons.push(...(await getJson(`${VOTES}?queryParameters.take=25&queryParameters.skip=${skip}`)));
  const lords = existsSync("frontend/src/data/lordsVotes.json") ? JSON.parse(readFileSync("frontend/src/data/lordsVotes.json", "utf8")).list ?? [] : [];

  const todo = [
    ...commons.filter((d) => !COMMONS_LINES[d.DivisionId]).map((d) => ({ house: "Commons", key: "commons", id: d.DivisionId, date: String(d.Date).slice(0, 10), on: commonsAmendment(d.Title) })),
    ...lords.map((d) => ({ house: "Lords", key: "lords", id: d.id, date: d.date, on: lordsAmendment(d.title, d.note) })),
  // A note that was cut off is asked for again, so that none of what it would change is left out.
  ].filter((t) => t.on && (!before[t.key]?.[t.id] || before[t.key][t.id][1].endsWith("…")));

  const out = { commons: { ...before.commons }, lords: { ...before.lords } };
  let found = 0;
  let failed = 0;
  for (const t of todo) {
    try {
      const note = await noteFor(t.on, t.house, t.date);
      if (note) {
        out[t.key][t.id] = note;
        found += 1;
      }
    } catch (err) {
      failed += 1;
      console.error(`  ${t.house} vote ${t.id}: ${err.message}`);
    }
  }
  // Hand-written lines win, so a note is not kept once one exists.
  for (const id of Object.keys(out.commons)) if (COMMONS_LINES[id]) delete out.commons[id];
  writeFileSync(OUTPUT, `${JSON.stringify(out, null, 1)}\n`);
  console.log(`Vote notes: ${todo.length} votes to explain, ${found} found, ${failed} could not be read.`);
  if (todo.length && failed === todo.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

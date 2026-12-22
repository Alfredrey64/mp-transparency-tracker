// fetch-committee-about.js
//
// What this does, in plain terms:
// 1. Lists every committee named on an MP's or peer's career timeline.
// 2. Asks Parliament's Committees API what each one was, and, for a committee set up for one bill, asks the Bills API what the bill was.
// 3. Writes frontend/src/data/committeeAbout.json, which the box that opens from a timeline entry reads.
//
// A committee is read when first seen and again after three months, so a changed statement of purpose is picked up.
//
// Run it with: node pipeline/parliament/fetch-committee-about.js

import fs from "fs";
import { billStem, committeeRecord, dueNames, normName, pickBill } from "./committeeAbout.js";

const DATA = "frontend/src/data";
const OUTPUT_PATH = `${DATA}/committeeAbout.json`;
const COMMITTEES = "https://committees-api.parliament.uk/api/Committees";
const BILLS = "https://bills-api.parliament.uk/api/v1/Bills";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url, tries = 4) {
  for (let i = 1; ; i += 1) {
    try {
      const res = await fetch(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(30000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (error) {
      if (i >= tries) throw new Error(`${url}: ${error.message}`);
      await sleep(1500 * i);
    }
  }
}

function careerCommittees() {
  const names = new Set();
  for (const folder of ["careerDetail", "lordsCareerDetail"]) {
    for (const file of fs.readdirSync(`${DATA}/${folder}`)) {
      const shard = JSON.parse(fs.readFileSync(`${DATA}/${folder}/${file}`, "utf8"));
      for (const career of shard.c ? [shard] : Object.values(shard)) for (const [name] of career?.c ?? []) names.add(name);
    }
  }
  return [...names];
}

async function allCommittees() {
  const all = [];
  for (;;) {
    const page = await getJson(`${COMMITTEES}?CommitteeStatus=All&Take=256&Skip=${all.length}`);
    all.push(...page.items);
    if (!page.items.length || all.length >= page.totalResults) return all;
  }
}

async function billFor(name) {
  const stem = billStem(name);
  if (!stem) return null;
  const found = await getJson(`${BILLS}?SearchTerm=${encodeURIComponent(stem.replace(/ bill$/i, ""))}&Take=20`);
  const bill = pickBill(stem, found.items ?? []);
  return bill ? getJson(`${BILLS}/${bill.billId}`) : null;
}

async function main() {
  const previous = fs.existsSync(OUTPUT_PATH) ? JSON.parse(fs.readFileSync(OUTPUT_PATH, "utf8")) : {};
  const today = new Date().toISOString().slice(0, 10);
  const names = careerCommittees();
  const due = dueNames(names, previous, today);
  console.log(`${names.length} committees on timelines, ${due.length} to read.`);
  if (!due.length) return;

  const listed = new Map();
  for (const c of await allCommittees()) {
    listed.set(normName(c.name), c);
    // a committee that was renamed is still found under the name the timeline holds
    for (const old of c.nameHistory ?? []) if (old.name && !listed.has(normName(old.name))) listed.set(normName(old.name), c);
  }

  const next = { ...previous };
  let failed = 0;
  for (const name of due) {
    const committee = listed.get(normName(name));
    if (!committee) continue;
    await sleep(120);
    try {
      next[name] = committeeRecord(committee, await getJson(`${COMMITTEES}/${committee.id}`), await billFor(name), today);
    } catch (error) {
      failed += 1;
      console.warn(error.message);
    }
  }
  if (failed > Math.max(5, due.length / 10)) throw new Error(`${failed} of ${due.length} lookups failed, so ${OUTPUT_PATH} was left as it is.`);
  const sorted = Object.fromEntries(Object.keys(next).sort().map((k) => [k, next[k]]));
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(sorted, null, 1)}\n`);
  console.log(`Wrote ${Object.keys(sorted).length} committees.`);
}

await main();

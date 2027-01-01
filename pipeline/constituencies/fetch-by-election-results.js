// fetch-by-election-results.js
//
// What this does, in plain terms:
// 1. Asks Parliament's Members API for the by-elections held in each constituency, and every candidate's vote in them.
// 2. Writes frontend/src/data/byElectionResults.json, which the result box on an MP's Career tab reads. Parliament's API holds results from 2010.
//    A result already saved is kept (past votes do not change), so a run only adds what is new.
//
// The daily run asks about today’s constituencies. FULL=1 also walks the older ones, which only needs doing once.
//
// Run it with: node pipeline/constituencies/fetch-by-election-results.js

import fs from "node:fs";
import { fetchRetry } from "../shared/httpFetch.js";
import { byElectionRecord, byElectionsIn } from "./byElectionResults.js";

const OUTPUT = "frontend/src/data/byElectionResults.json";
const API = "https://members-api.parliament.uk/api/Location/Constituency";
// every id Parliament has used for a constituency: seats created before 2010 have low numbers
const OLD_AND_NEW = [1, 4520];
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function ask(path) {
  await sleep(120);
  const res = await fetchRetry(`${API}/${path}`, { headers: { "User-Agent": "domesday-live (independent, non-commercial)" } });
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`${res.status} for ${path}`);
  return (await res.json()).value;
}

async function currentIds() {
  const ids = [];
  for (let skip = 0; skip < 800; skip += 20) {
    await sleep(120);
    const res = await fetchRetry(`${API}/Search?skip=${skip}&take=20`);
    if (!res.ok) throw new Error(`${res.status} for the constituency list`);
    const items = (await res.json()).items ?? [];
    ids.push(...items.map((i) => i.value.id));
    if (items.length < 20) break;
  }
  if (ids.length < 600) throw new Error(`Only ${ids.length} constituencies were listed.`);
  return ids;
}

async function main() {
  const previous = fs.existsSync(OUTPUT) ? JSON.parse(fs.readFileSync(OUTPUT, "utf8")) : { results: {} };
  const ids = process.env.FULL ? Array.from({ length: OLD_AND_NEW[1] - OLD_AND_NEW[0] }, (_, i) => OLD_AND_NEW[0] + i) : await currentIds();
  const results = { ...previous.results };
  let failed = 0;
  let added = 0;
  for (const id of ids) {
    try {
      for (const one of byElectionsIn(await ask(`${id}/ElectionResults`))) {
        const day = String(one.electionDate).slice(0, 10);
        if (Object.keys(results).some((k) => k.startsWith(`${day}|`) && results[k].id === id)) continue;
        const record = byElectionRecord(await ask(`${id}/ElectionResult/${one.electionId}`));
        if (record) { results[record[0]] = { ...record[1], id }; added += 1; }
      }
    } catch (error) {
      failed += 1;
      console.warn(`${id}: ${error.message}`);
      if (failed > 30) break;
    }
  }
  if (failed > 30) throw new Error(`${failed} lookups failed, so ${OUTPUT} was left as it is.`);
  if (!added && previous.results) return console.log("No new by-election results.");
  const sorted = Object.fromEntries(Object.keys(results).sort().map((k) => [k, results[k]]));
  fs.writeFileSync(OUTPUT, `${JSON.stringify({ source: "UK Parliament", results: sorted })}\n`);
  console.log(`Saved ${Object.keys(sorted).length} by-election results (${added} new).`);
}

main().catch((error) => { console.error(error.message); process.exit(1); });

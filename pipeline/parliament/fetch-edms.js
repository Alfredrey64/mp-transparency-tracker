// fetch-edms.js
//
// What this does, in plain terms:
// 1. Lists the current MPs from the Members API.
// 2. Lists every early day motion tabled in the last 12 months (Early Day Motions API, 100 at a time), leaving out amendments.
// 3. Reads the signatures on each motion (one request each, two at a time with a pause, because Parliament's servers limit bursts), and counts for each sitting MP how many they signed and how many they tabled.
// 4. Writes the counts, the middle MP's count for comparison and each MP's three latest tabled motions to frontend/src/data/edms.json (see edms.js and MpCards.jsx).
//
// The counts move slowly, so a file built in the last six days is left alone unless FORCE=1. A motion whose signatures cannot be read is left out of the signature counts; if more than
// one in ten fail, the old file is kept as it is and the run fails (so the pipeline report says so).
//
// Run it with: node pipeline/parliament/fetch-edms.js

import { readFileSync, writeFileSync, existsSync } from "fs";
import { fetchRetry, mapLimit, tooManyFailed } from "../shared/httpFetch.js";
import { buildEdms, shapeMotion, shownTexts, signerIds, windowTo } from "./edms.js";

const OUTPUT = "frontend/src/data/edms.json";
const TEXTS = "frontend/src/data/edmTexts.json";
const API = "https://oralquestionsandmotions-api.parliament.uk";
const MEMBERS = "https://members-api.parliament.uk/api/Members/Search?House=1&IsCurrentMember=true";
const PAGE_SIZE = 20;
const MIN_MPS = 600;
const MIN_MOTIONS = 500;
const REFRESH_AFTER_DAYS = 6;

async function getJson(url) {
  const res = await fetchRetry(url, { headers: { Accept: "application/json" } }, { timeoutMs: 90_000 });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return res.json();
}

async function currentMpIds() {
  const ids = [];
  for (let skip = 0; ; skip += PAGE_SIZE) {
    const data = await getJson(`${MEMBERS}&skip=${skip}&take=${PAGE_SIZE}`);
    const items = data?.items ?? [];
    ids.push(...items.map((i) => i.value?.id).filter(Number.isInteger));
    if (items.length < PAGE_SIZE || ids.length >= data.totalResults) break;
  }
  return ids;
}

async function allMotions(from) {
  const out = [];
  for (let skip = 0; ; skip += 100) {
    const data = await getJson(`${API}/EarlyDayMotions/list?parameters.tabledStartDate=${from}&parameters.orderBy=DateTabledDesc&parameters.skip=${skip}&parameters.take=100`);
    const rows = data?.Response;
    if (!Array.isArray(rows)) throw new Error("not an early day motions list");
    out.push(...rows);
    if (rows.length < 100 || out.length >= (data.PagingInfo?.Total ?? 0)) break;
  }
  return out.map(shapeMotion).filter(Boolean);
}

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  const before = existsSync(OUTPUT) ? JSON.parse(readFileSync(OUTPUT, "utf8")) : null;
  if (before && !process.env.FORCE && (new Date(`${today}T12:00:00Z`) - new Date(`${before.to}T12:00:00Z`)) / 86400000 < REFRESH_AFTER_DAYS) {
    return console.log(`Early day motion counts are from ${before.to}, so they were left as they are (set FORCE=1 to rebuild).`);
  }
  const ids = await currentMpIds();
  if (ids.length < MIN_MPS) throw new Error(`Only ${ids.length} current MPs came back, so ${OUTPUT} was left as it is.`);
  const { from, to } = windowTo(today);
  const motions = await allMotions(from);
  if (motions.length < MIN_MOTIONS) throw new Error(`Only ${motions.length} motions came back, so ${OUTPUT} was left as it is.`);
  console.log(`Reading signatures on ${motions.length} motions, ${from} to ${to}...`);

  let failed = 0;
  let done = 0;
  const signed = new Map();
  await mapLimit(motions, 2, async (m) => {
    try {
      const detail = await getJson(`${API}/EarlyDayMotion/${m.id}`);
      const list = signerIds(detail?.Response ?? detail);
      if (!list) throw new Error("no signatures in the response");
      signed.set(m.id, list);
    } catch (err) {
      failed += 1;
      console.error(`  motion ${m.id}: ${err.message}`);
    } finally {
      done += 1;
      if (done % 200 === 0) console.log(`  ${done} of ${motions.length}`);
    }
  }, { pauseMs: 250 });
  if (tooManyFailed(failed, motions.length)) throw new Error(`${failed} of ${motions.length} motions could not be read, so ${OUTPUT} was left as it is.`);

  const file = buildEdms(motions, signed, ids, { from, to });
  writeFileSync(OUTPUT, `${JSON.stringify(file)}\n`);
  writeFileSync(TEXTS, `${JSON.stringify(shownTexts(motions, file))}\n`);
  console.log(`Wrote ${OUTPUT}: ${ids.length} MPs, ${motions.length} motions (${failed} unreadable).`);
}

main().catch((err) => { console.error("Something went wrong:", err.message); process.exit(1); });

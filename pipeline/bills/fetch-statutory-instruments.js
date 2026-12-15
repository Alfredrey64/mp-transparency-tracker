// fetch-statutory-instruments.js
//
// What this does, in plain terms:
// 1. Lists every statutory instrument laid before Parliament in the last 12 months from Parliament's Statutory Instruments API, a page of 100 at a time, newest first.
// 2. Fetches the fuller record of the most recent ones, for the department that laid each and the date it comes into force, and each one's Explanatory Note from
//    legislation.gov.uk, whose opening sentences become the "what it does" summary.
// 3. Writes frontend/src/data/statutoryInstruments.json for the Laws made by ministers page (see statutoryInstruments.js).
//
// If too few come back (an upstream outage) the existing file is left alone.
//
// Run it with: node pipeline/bills/fetch-statutory-instruments.js

import { readFileSync, writeFileSync } from "fs";
import { fetchRetry } from "../shared/httpFetch.js";
import { readBackTo, summariseInstruments, summariseNote } from "./statutoryInstruments.js";

const OUTPUT = "frontend/src/data/statutoryInstruments.json";
const API = "https://statutoryinstruments-api.parliament.uk/api/v2/StatutoryInstrument";
const MIN_INSTRUMENTS = 300;
const RECENT = 60;

// The service sometimes answers "not found" for an instrument it has just listed, and answers properly a moment later, so that is asked again too.
async function getJson(url, tries = 3) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetchRetry(url, { headers: { Accept: "application/json" } });
    if (res.ok) return res.json();
    if (res.status !== 404 || attempt === tries) throw new Error(`${res.status} ${res.statusText} for ${url}`);
    await new Promise((done) => setTimeout(done, attempt * 2000));
  }
}

const savedRecent = () => {
  try { return JSON.parse(readFileSync(OUTPUT, "utf8")).recent ?? []; } catch { return []; }
};

async function main() {
  const end = new Date();
  // From the first of the month eleven months back, so the twelve months on the page add up to the total.
  const from = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - 11, 1)).toISOString().slice(0, 10);
  const generated = end.toISOString().slice(0, 10);

  const items = await readBackTo(from, (skip) => getJson(`${API}?Take=100&Skip=${skip}&OrderBy=DateLaid&Descending=true`), {
    wait: (ms) => new Promise((done) => setTimeout(done, ms)),
    log: (line) => console.log(line),
  });

  // The fuller record of the newest few, five at a time. One that cannot be fetched just goes without its department.
  const first = summariseInstruments(items, {}, { from, generated, recent: RECENT });
  const details = {};
  for (let i = 0; i < first.recent.length; i += 5) {
    await Promise.all(first.recent.slice(i, i + 5).map(async (r) => {
      try { details[r.id] = await getJson(`${API}/${r.id}`); } catch (e) { console.warn(`  no detail for ${r.id}: ${e.message}`); }
    }));
  }

  // Each one's Explanatory Note, five at a time. One that cannot be fetched just goes without a summary.
  const notes = {};
  const saved = new Map(savedRecent().map((r) => [r.id, r]));
  for (let i = 0; i < first.recent.length; i += 5) {
    await Promise.all(first.recent.slice(i, i + 5).map(async (r) => {
      const link = details[r.id]?.value?.link ?? saved.get(r.id)?.link;
      if (!/^https:\/\/www\.legislation\.gov\.uk\//.test(link ?? "")) return;
      try {
        const res = await fetchRetry(`${link.replace(/\/$/, "")}/data.xml`, { headers: { Accept: "application/xml" } });
        if (res.ok) notes[r.id] = summariseNote(await res.text());
      } catch (e) { console.warn(`  no note for ${r.id}: ${e.message}`); }
    }));
  }

  const out = summariseInstruments(items, details, { from, generated, recent: RECENT, notes, previous: savedRecent() });
  if (out.total < MIN_INSTRUMENTS) {
    console.error(`Only ${out.total} instruments came back, so ${OUTPUT} was left as it is.`);
    process.exit(1);
  }
  writeFileSync(OUTPUT, `${JSON.stringify(out)}\n`);
  console.log(`Wrote ${OUTPUT}: ${out.total} instruments; of the newest ${out.recent.length}, ${out.recent.filter((r) => r.department).length} with a department and ${out.recent.filter((r) => r.summary).length} with a summary.`);
}

main().catch((err) => { console.error(err); process.exit(1); });

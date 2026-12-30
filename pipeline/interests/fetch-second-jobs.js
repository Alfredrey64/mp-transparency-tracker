// fetch-second-jobs.js
//
// What this does, in plain terms:
// 1. Reads every sitting MP and every "Employment and earnings" entry from the site's own database (filled each day by fetch-interests.js from Parliament's Register of Members' Financial Interests).
// 2. Adds up, for the 12 months to today, how many MPs declared one-off payments, how much, which MPs declared the most, and how that splits by party (see secondJobs.js).
// 3. For each of those MPs, reads Parliament's own entry for every counted payment, so the page can list who paid and for what.
// 4. Writes the summary to frontend/src/data/secondJobs.json for the "Second jobs" part of the "What MPs cost and earn" page.
//
// A short or empty answer from the database leaves the old file as it is and fails the run.
//
// Run it with: node pipeline/interests/fetch-second-jobs.js

import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { readFileSync, writeFileSync } from "fs";
import { currentRows } from "../../frontend/src/lib/moneyKinds.js";
import { buildSecondJobs, windowTo, withPayers } from "./secondJobs.js";
import { memberInterests, oneInterest } from "./interestsApi.js";

const OUTPUT = "frontend/src/data/secondJobs.json";
const MIN_MPS = 600;
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function all(query) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await query().range(from, from + 999);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

// The register's entries for the top MPs' counted payments and the jobs they hang from. A member's list is read in one go; anything that has since left it is asked for by number.
async function registerEntries(top) {
  const entries = new Map();
  const need = async (id) => {
    if (id && !entries.has(id)) {
      const e = await oneInterest(id);
      if (e) entries.set(id, e);
    }
    return entries.get(id);
  };
  for (const m of top) {
    if (m.face) for (const e of await memberInterests(m.face)) entries.set(e.id, e);
    for (const id of m.ids) await need((await need(id))?.parentInterestId);
  }
  return entries;
}

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  const mps = await all(() => supabase.from("politicians").select("id, name, party, party_colour, constituency, thumbnail_url").order("id"));
  if (mps.length < MIN_MPS) throw new Error(`Only ${mps.length} MPs came back, so ${OUTPUT} was left as it is.`);
  const interests = await all(() => supabase.from("financial_interests").select("id, politician_id, category, summary, value_amount, source_url, parliament_interest_id").like("category", "Employment and earnings%").order("id"));
  if (interests.length < 100) throw new Error(`Only ${interests.length} employment entries came back, so ${OUTPUT} was left as it is.`);
  const facts = JSON.parse(readFileSync("frontend/src/data/registerFacts.json", "utf8"));
  const summary = buildSecondJobs(mps, currentRows(interests, facts), windowTo(today));
  const out = withPayers(summary, await registerEntries(summary.top));
  writeFileSync(OUTPUT, `${JSON.stringify(out)}\n`);
  console.log(`Wrote ${OUTPUT}: ${out.adHoc.mps} MPs with one-off payments (£${Math.round(out.adHoc.total).toLocaleString("en-GB")}), ${out.ongoing.mps} with ongoing paid work.`);
}

main().catch((err) => { console.error("Something went wrong:", err.message); process.exit(1); });

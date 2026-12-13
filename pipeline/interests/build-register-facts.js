// Writes frontend/src/data/registerFacts.json (see registerFacts.js). Reads the database only; fails the step if something
// looks wrong, after writing what is still safe to write.
//
// Run it with: node pipeline/interests/build-register-facts.js (SUPABASE_URL and a key that can read; the public one is enough)

import "dotenv/config";
import { readFile, writeFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { allInterests, oneInterest } from "./interestsApi.js";
import { partyDonations } from "../donors/ecApi.js";
import { buildFacts, entriesToLookUp } from "./registerFacts.js";
import { mapLimit } from "../shared/httpFetch.js";

const OUT = new URL("../../frontend/src/data/registerFacts.json", import.meta.url);
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function all(table, columns) {
  const out = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from(table).select(columns).order("id").range(from, from + 999);
    if (error) throw error;
    out.push(...data);
    if (data.length < 1000) return out;
  }
}

const previous = await readFile(OUT, "utf8").then(JSON.parse).catch(() => null);
const today = new Date().toISOString().slice(0, 10);
const register = await allInterests();
if (register.length < 1000) throw new Error(`The register returned only ${register.length} entries, so nothing was written.`);

const saved = await all("financial_interests", "id, politician_id, category, value_amount, date_registered, source_url");
const savedDonations = await all("party_donations", "id, accepted_date, donor_status");

const looked = [];
await mapLimit(entriesToLookUp(saved, register, previous), 3, async (id) => looked.push(await oneInterest(id)), { pauseMs: 100 });

// A day inside the window asked for, so a donation on its first day is not taken for a missing one.
const commissionFrom = savedDonations.map((r) => r.accepted_date?.slice(0, 10)).filter(Boolean).sort()[0] ?? today;
const asked = new Date(Date.parse(commissionFrom) - 86400000).toISOString().slice(0, 10);
const commissionIds = await partyDonations(asked, today)
  .then((list) => list.map((d) => d.Id))
  .catch((err) => { console.error(err.message); return null; });

const { facts, problems } = buildFacts({ register, saved, looked, savedDonations, commissionIds, commissionFrom: asked, previous, today });
await writeFile(OUT, `${JSON.stringify(facts)}\n`);
console.log(`Register facts: ${Object.keys(facts.per).length} regular payments, ${facts.expected.length} expected, ${facts.donated.length} passed on, ${facts.viaParty.length} received by a party; no longer published: ${facts.withdrawn.length} MP entries, ${facts.withdrawnDonations.length} party donations.`);
for (const problem of problems) console.error(`  ✗ ${problem}`);
if (problems.length) process.exit(1);

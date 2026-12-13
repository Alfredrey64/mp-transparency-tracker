// fetch-donor-sectors.js
//
// What this does, in plain terms:
// 1. Lists every donor and payer in both registers (MPs' interests and party
//    donations), each once however it is spelt.
// 2. Reads what the registers record about each: the type of donor, any company
//    number, and what MPs wrote about a payer's business.
// 3. Decides the label by the rules in sectorTagging.js (labelDonor).
// 4. Writes frontend/src/data/donorSectors.json — a static, checked-in file the
//    app reads directly. Nothing is written back to Supabase; this is
//    reference data, not live data.
//
// Anything not confidently matched is simply left out of the file — the
// app treats that as "Uncategorised" rather than guessing.
//
// Run it with: node pipeline/donors/fetch-donor-sectors.js

import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { findCompany, getCompanyProfile, labelDonor, searchCompany, sleep, stillAllowed } from "./sectorTagging.js";
import { donorEvidenceFrom } from "./donorEvidence.js";
import { everyDonor, labelEveryDonor } from "./donorLabelRun.js";
import { allInterests } from "../interests/interestsApi.js";
import { donorRecords } from "../interests/interestRows.js";
import { donorKeyWith } from "./donorLinks.js";
import { SAME_DONOR } from "../../frontend/src/data/donorAliases.js";
import { allRows } from "../shared/allRows.js";
import fs from "fs";

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

const OUTPUT_PATH = "frontend/src/data/donorSectors.json";
const META_PATH = "frontend/src/data/donorSectorsMeta.json";

// Companies House allows 600 requests in five minutes, so they are spaced a little over half a second apart.
let last = 0;
const paced = (call) => async (...args) => {
  const wait = last + 550 - Date.now();
  if (wait > 0) await sleep(wait);
  last = Date.now();
  return call(...args);
};
const lookups = { profileOf: paced((n) => getCompanyProfile(n)), search: paced((n) => searchCompany(n)) };
const label = (name, evidence) => labelDonor(name, evidence, (n, numbers) => findCompany(n, numbers, lookups));

async function main() {
  const interestRows = await allRows(() => supabase.from("financial_interests").select("donor_name").not("donor_name", "is", null));
  const partyRows = await allRows(() => supabase.from("party_donations").select("donor_name, donor_status, company_registration_number").not("donor_name", "is", null));
  const keyOf = donorKeyWith(JSON.parse(fs.readFileSync("frontend/src/data/donorLinks.json", "utf8")), SAME_DONOR);
  const interests = await allInterests();
  const known = donorEvidenceFrom(interests, partyRows, keyOf);
  const donors = everyDonor(interestRows, partyRows, keyOf, interests.flatMap((item) => donorRecords(item).map((r) => r.name)));
  console.log(`Processing ${donors.length} donors.\n`);

  const previous = fs.existsSync(OUTPUT_PATH) ? JSON.parse(fs.readFileSync(OUTPUT_PATH, "utf8")) : {};
  const { labels, tagged, people, failed } = await labelEveryDonor(donors, known, { label, keyOf, previous, stillAllowed, log: console.log });

  if (failed.length > donors.length / 20) throw new Error(`${failed.length} of ${donors.length} lookups failed, so ${OUTPUT_PATH} was left as it is.`);
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(labels, null, 2));
  fs.writeFileSync(META_PATH, JSON.stringify({ generatedAt: new Date().toISOString(), donorsConsidered: donors.length, donorsTagged: tagged, individualsSkipped: people }, null, 2));

  console.log(`\nDone. ${tagged} of ${donors.length} donors have an industry; ${people} are people. Written to ${OUTPUT_PATH}.`);
}

main().catch((err) => {
  console.error("Something went wrong:", err.message);
  process.exit(1);
});

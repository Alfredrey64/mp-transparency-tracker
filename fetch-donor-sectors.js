// fetch-donor-sectors.js
//
// What this does, in plain terms:
// 1. Pulls every declared donor from financial_interests, aggregates total
//    declared value per donor, and focuses on the top donors by value —
//    that's where almost all the £ (and the influence signal) actually is.
// 2. Reads what both registers record about each: the type of donor and any
//    company number.
// 3. Decides the label by the rules in sectorTagging.js (labelDonor): the
//    declared type first, then the company on Companies House, and only where
//    its industry codes point to one industry.
// 4. Writes the result to frontend/src/data/donorSectors.json — a static,
//    checked-in file the app reads directly. Nothing is written back to
//    Supabase; this is reference data, not live data.
//
// Anything not confidently matched is simply left out of the file — the
// app treats that as "Uncategorised" rather than guessing.
//
// Run it with: node fetch-donor-sectors.js

import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { sleep, labelDonor, stillAllowed } from "./sectorTagging.js";
import { donorEvidenceFrom } from "./donorEvidence.js";
import { allInterests } from "./interestsApi.js";
import { donorKeyWith } from "./donorLinks.js";
import { allRows } from "./allRows.js";
import fs from "fs";

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

const OUTPUT_PATH = "frontend/src/data/donorSectors.json";
const META_PATH = "frontend/src/data/donorSectorsMeta.json";
const TOP_N_DONORS = 300;

const JUNK_NAME = /^(agreement( starting.*)?|payment received.*|undisclosed|n\/a)$/i;

// ---- Step 1: aggregate donors by total declared value ----
async function loadTopDonors() {
  const data = await allRows(() => supabase.from("financial_interests").select("donor_name, value_amount").not("donor_name", "is", null));

  const totals = new Map();
  for (const row of data) {
    const name = row.donor_name.trim();
    if (!name || JUNK_NAME.test(name)) continue;
    totals.set(name, (totals.get(name) ?? 0) + (row.value_amount ?? 0));
  }

  return [...totals.entries()]
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, TOP_N_DONORS);
}

// What both registers record about each donor: the types they give and any company numbers.
async function donorEvidence(keyOf) {
  const party = await allRows(() => supabase.from("party_donations").select("donor_name, donor_status, company_registration_number"));
  return donorEvidenceFrom(await allInterests(), party, keyOf);
}

// ---- Run everything ----
async function main() {
  console.log("Loading top donors by declared value...");
  const donors = await loadTopDonors();
  console.log(`Processing ${donors.length} donors.\n`);
  const keyOf = donorKeyWith(JSON.parse(fs.readFileSync("frontend/src/data/donorLinks.json", "utf8")));
  const known = await donorEvidence(keyOf);

  const result = {};
  const previous = fs.existsSync(OUTPUT_PATH) ? JSON.parse(fs.readFileSync(OUTPUT_PATH, "utf8")) : {};
  let failed = 0;
  let tagged = 0;
  let skippedIndividuals = 0;

  for (const [i, donor] of donors.entries()) {
    const at = `[${i + 1}/${donors.length}] "${donor.name}"`;
    const evidence = known(donor.name);
    try {
      const { tag, skip } = await labelDonor(donor.name, evidence);
      if (tag) {
        result[donor.name] = tag;
        if (tag.sector !== "Other / Uncategorised") tagged++;
        console.log(`${at} → ${tag.sector} (${tag.companyName ?? tag.source})`);
      } else {
        if (/person/.test(skip)) skippedIndividuals++;
        console.log(`${at}: ${skip}`);
      }
    } catch (err) {
      console.error(`${at}: error: ${err.message}`);
      // Not looked up today, so the label it had stays, if it passes today's rules.
      failed++;
      if (previous[donor.name] && stillAllowed(previous[donor.name])) {
        result[donor.name] = previous[donor.name];
        if (previous[donor.name].sector !== "Other / Uncategorised") tagged++;
      }
    }
    await sleep(200);
  }

  if (failed > donors.length / 10) throw new Error(`${failed} of ${donors.length} lookups failed, so ${OUTPUT_PATH} was left as it is.`);
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(result, null, 2));

  const meta = {
    generatedAt: new Date().toISOString(),
    donorsConsidered: donors.length,
    donorsTagged: tagged,
    individualsSkipped: skippedIndividuals,
    uncategorised: donors.length - tagged - skippedIndividuals,
    matching: "company number from the registers, else the same name",
  };
  fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 2));

  console.log(`\nDone. ${tagged} donors tagged, ${skippedIndividuals} individuals skipped, ${donors.length - tagged - skippedIndividuals} left uncategorised.`);
  console.log(`Written to ${OUTPUT_PATH} and ${META_PATH}`);
}

main().catch((err) => {
  console.error("Something went wrong:", err.message);
  process.exit(1);
});

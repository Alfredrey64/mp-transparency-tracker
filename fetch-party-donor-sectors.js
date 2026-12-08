// fetch-party-donor-sectors.js
//
// What this does, in plain terms:
// 1. Pulls every donation from party_donations (donations made directly to
//    political parties), aggregates total value per donor, and focuses on
//    the top donors by value.
// 2. Decides each label by the rules in sectorTagging.js (labelDonor): the
//    type the Electoral Commission records for the donor comes first (people,
//    clubs and public money get no industry; unions are tagged directly).
// 3. A company is found by the registration number the Commission gives, else
//    by the same name, and labelled only where its industry codes point to one
//    industry.
// 4. Writes the result to frontend/src/data/partyDonorSectors.json — a
//    static, checked-in file the app reads directly, same pattern as
//    donorSectors.json.
//
// Run it with: node fetch-party-donor-sectors.js

import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { sleep, labelDonor, stillAllowed } from "./sectorTagging.js";
import { allRows } from "./allRows.js";
import fs from "fs";

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

const OUTPUT_PATH = "frontend/src/data/partyDonorSectors.json";
const META_PATH = "frontend/src/data/partyDonorSectorsMeta.json";
const TOP_N_DONORS = 150;

// ---- Step 1: aggregate donors by total declared value ----
async function loadTopDonors() {
  const data = await allRows(() => supabase.from("party_donations").select("donor_name, donor_status, company_registration_number, value").not("donor_name", "is", null));

  const totals = new Map();
  for (const row of data) {
    const name = row.donor_name.trim();
    if (!name) continue;
    const existing = totals.get(name);
    totals.set(name, {
      total: (existing?.total ?? 0) + (row.value ?? 0),
      statuses: [...(existing?.statuses ?? []), row.donor_status].filter(Boolean),
      numbers: [...new Set([...(existing?.numbers ?? []), row.company_registration_number].filter(Boolean))],
    });
  }

  return [...totals.entries()]
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.total - a.total)
    .slice(0, TOP_N_DONORS);
}

// ---- Run everything ----
async function main() {
  console.log("Loading top party donors by declared value...");
  const donors = await loadTopDonors();
  console.log(`Processing ${donors.length} donors.\n`);

  const result = {};
  const previous = fs.existsSync(OUTPUT_PATH) ? JSON.parse(fs.readFileSync(OUTPUT_PATH, "utf8")) : {};
  let failed = 0;
  let tagged = 0;
  let skippedIndividuals = 0;
  let skippedOther = 0;

  for (const [i, donor] of donors.entries()) {
    const at = `[${i + 1}/${donors.length}] "${donor.name}"`;
    try {
      const { tag, skip } = await labelDonor(donor.name, { statuses: donor.statuses, numbers: donor.numbers });
      if (tag) {
        result[donor.name] = tag;
        if (tag.sector !== "Other / Uncategorised") tagged++;
        console.log(`${at} → ${tag.sector} (${tag.companyName ?? tag.source})`);
      } else {
        if (/person/.test(skip)) skippedIndividuals++;
        else if (/public money/.test(skip)) skippedOther++;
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
    publicFundingSkipped: skippedOther,
    uncategorised: donors.length - tagged - skippedIndividuals - skippedOther,
    matching: "company number from the registers, else the same name",
  };
  fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 2));

  console.log(`\nDone. ${tagged} donors tagged, ${skippedIndividuals} individuals skipped, ${skippedOther} public funding skipped, ${donors.length - tagged - skippedIndividuals - skippedOther} left uncategorised.`);
  console.log(`Written to ${OUTPUT_PATH} and ${META_PATH}`);
}

main().catch((err) => {
  console.error("Something went wrong:", err.message);
  process.exit(1);
});

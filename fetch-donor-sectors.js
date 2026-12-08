// fetch-donor-sectors.js
//
// What this does, in plain terms:
// 1. Pulls every declared donor from financial_interests, aggregates total
//    declared value per donor, and focuses on the top donors by value —
//    that's where almost all the £ (and the influence signal) actually is.
// 2. Skips anything that looks like a named individual (Mr/Mrs/Dr/Lord/...)
//    rather than risk mismatching a person to an unrelated company —
//    e.g. "David Sainsbury" is not "Sainsbury's".
// 3. Checks a small manual list of well-known UK trade unions first, since
//    they're major donors and worth tagging reliably.
// 4. For everything else, finds the company on Companies House (by the number
//    the registers give, else by the same name) and maps its SIC (industry)
//    code to a broad, human-readable sector.
// 5. Writes the result to frontend/src/data/donorSectors.json — a static,
//    checked-in file the app reads directly. Nothing is written back to
//    Supabase; this is reference data, not live data.
//
// Anything not confidently matched is simply left out of the file — the
// app treats that as "Uncategorised" rather than guessing.
//
// Run it with: node fetch-donor-sectors.js

import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import {
  sleep,
  looksLikeIndividual,
  matchesKnownUnion,
  matchesManualOverride,
  sicToSector,
  findCompany,
} from "./sectorTagging.js";
import { allInterests } from "./interestsApi.js";
import { donorRecords } from "./interestRows.js";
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

// The company numbers both registers give for each donor, so a company is looked up by number where it can be.
async function loadCompanyNumbers(keyOf) {
  const numbers = new Map();
  const add = (name, number) => {
    const key = name && number ? keyOf(name) : "";
    if (!key) return;
    if (!numbers.has(key)) numbers.set(key, new Set());
    numbers.get(key).add(number);
  };
  for (const item of await allInterests()) for (const r of donorRecords(item)) add(r.name, r.companyNumber);
  const data = await allRows(() => supabase.from("party_donations").select("donor_name, company_registration_number").not("company_registration_number", "is", null));
  for (const row of data) add(row.donor_name, row.company_registration_number);
  return numbers;
}

// ---- Run everything ----
async function main() {
  console.log("Loading top donors by declared value...");
  const donors = await loadTopDonors();
  console.log(`Processing ${donors.length} donors.\n`);
  const keyOf = donorKeyWith(JSON.parse(fs.readFileSync("frontend/src/data/donorLinks.json", "utf8")));
  const numbers = await loadCompanyNumbers(keyOf);

  const result = {};
  const previous = fs.existsSync(OUTPUT_PATH) ? JSON.parse(fs.readFileSync(OUTPUT_PATH, "utf8")) : {};
  let failed = 0;
  let tagged = 0;
  let skippedIndividuals = 0;

  for (const [i, donor] of donors.entries()) {
    const override = matchesManualOverride(donor.name);
    if (override) {
      result[donor.name] = { sector: override.sector, source: "manual-override" };
      tagged++;
      console.log(`[${i + 1}/${donors.length}] "${donor.name}" → ${override.sector} (manual override)`);
      continue;
    }

    if (matchesKnownUnion(donor.name)) {
      result[donor.name] = { sector: "Trade Unions", source: "known-union-list" };
      tagged++;
      console.log(`[${i + 1}/${donors.length}] "${donor.name}" → Trade Unions (known union)`);
      continue;
    }

    if (looksLikeIndividual(donor.name)) {
      skippedIndividuals++;
      console.log(`[${i + 1}/${donors.length}] "${donor.name}" — looks like an individual, skipped`);
      continue;
    }

    try {
      const match = await findCompany(donor.name, [...(numbers.get(keyOf(donor.name)) ?? [])]);
      if (!match) {
        console.log(`[${i + 1}/${donors.length}] "${donor.name}" — no certain Companies House match`);
        await sleep(200);
        continue;
      }
      const { profile } = match;
      // Dissolved/liquidated companies are a common source of stale or
      // coincidental name matches — only trust ones still on the register.
      if (profile.company_status && profile.company_status !== "active") {
        console.log(`[${i + 1}/${donors.length}] "${donor.name}" — matched "${match.title}" but it's ${profile.company_status}, skipped`);
        await sleep(200);
        continue;
      }
      const sicCode = (profile.sic_codes ?? [])[0];
      const sector = sicToSector(sicCode);
      if (sector) {
        result[donor.name] = {
          sector,
          source: "companies-house",
          companyName: match.title,
          companyNumber: match.number,
          sicCode,
        };
        tagged++;
        console.log(`[${i + 1}/${donors.length}] "${donor.name}" → ${sector} (via "${match.title}", SIC ${sicCode})`);
      } else {
        console.log(`[${i + 1}/${donors.length}] "${donor.name}" — matched "${match.title}" but no usable SIC code`);
      }
    } catch (err) {
      console.error(`[${i + 1}/${donors.length}] "${donor.name}" — error: ${err.message}`);
      // Not looked up today, so the label it had stays.
      failed++;
      if (previous[donor.name]) {
        result[donor.name] = previous[donor.name];
        tagged++;
      }
    }
    await sleep(200);
  }

  // Second safety net: even though every tagged name already passed the
  // individual check before being looked up, re-check the final tagged set
  // once more. If a name pattern that looks personal ended up tagged anyway
  // (e.g. reached via the union list or a manual override typo), pull it
  // back out rather than publish a possible person-vs-company mismatch, and
  // report it so it can be reviewed by hand.
  const flaggedForReview = [];
  for (const name of Object.keys(result)) {
    if (result[name].source !== "companies-house") continue;
    if (looksLikeIndividual(name)) {
      flaggedForReview.push({ name, ...result[name] });
      delete result[name];
      tagged--;
    }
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
    flaggedForReview: flaggedForReview.length,
  };
  fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 2));

  if (flaggedForReview.length > 0) {
    console.log(`\n⚠ ${flaggedForReview.length} match(es) removed by the safety net — name looked personal despite matching a company:`);
    for (const f of flaggedForReview) console.log(`   "${f.name}" was going to be ${f.sector} (via "${f.companyName}")`);
  }

  console.log(`\nDone. ${tagged} donors tagged, ${skippedIndividuals} individuals skipped, ${donors.length - tagged - skippedIndividuals} left uncategorised.`);
  console.log(`Written to ${OUTPUT_PATH} and ${META_PATH}`);
}

main().catch((err) => {
  console.error("Something went wrong:", err.message);
  process.exit(1);
});

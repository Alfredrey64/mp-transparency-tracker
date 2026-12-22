// fetch-company-records.js
//
// What this does, in plain terms:
// 1. Lists every company number recorded against a party donation or a labelled donor.
// 2. Asks Companies House when each was registered, what business it has on file and whether it still exists.
// 3. Writes frontend/src/data/companyRecords.json, which the "who is this donor" box reads. A new donor is described without anyone typing anything.
//
// A number is asked about when first seen and again after a month, so a company that is dissolved or changes its business is picked up.
//
// Run it with: node pipeline/donors/fetch-company-records.js

import "dotenv/config";
import fs from "fs";
import { createClient } from "@supabase/supabase-js";
import { allRows } from "../shared/allRows.js";
import { companyRecord, dueNumbers } from "./companyRecords.js";
import { getCompanyProfile, sleep } from "./sectorTagging.js";

const OUTPUT_PATH = "frontend/src/data/companyRecords.json";

async function main() {
  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
  const rows = await allRows(() => supabase.from("party_donations").select("company_registration_number").not("company_registration_number", "is", null));
  const labels = JSON.parse(fs.readFileSync("frontend/src/data/donorSectors.json", "utf8"));
  const previous = fs.existsSync(OUTPUT_PATH) ? JSON.parse(fs.readFileSync(OUTPUT_PATH, "utf8")) : {};
  const today = new Date().toISOString().slice(0, 10);
  const due = dueNumbers([...rows.map((r) => r.company_registration_number), ...Object.values(labels).map((l) => l.companyNumber)], previous, today);
  console.log(`${due.length} company records to read.`);

  const next = { ...previous };
  let failed = 0;
  for (const number of due) {
    // Companies House allows 600 requests in five minutes.
    await sleep(550);
    try {
      next[number] = companyRecord(await getCompanyProfile(number), today);
    } catch (error) {
      failed += 1;
      console.warn(`${number}: ${error.message}`);
      // a refused key fails every time: stop rather than ask hundreds of times
      if (failed >= 20 && failed > due.length / 2) break;
    }
  }
  if (failed > Math.max(5, due.length / 10)) throw new Error(`${failed} of ${due.length} lookups failed, so ${OUTPUT_PATH} was left as it is.`);
  const sorted = Object.fromEntries(Object.keys(next).sort().map((k) => [k, next[k]]));
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(sorted, null, 1)}\n`);
}

await main();

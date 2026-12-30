// fetch-company-records.js
//
// What this does, in plain terms:
// 1. Lists every company number recorded against a party donation or a labelled donor.
// 2. Asks Companies House when each was registered, what business it has on file and whether it still exists.
// 3. Writes frontend/src/data/companyRecords.json, which the "who is this donor" box reads. A new donor is described without anyone typing anything.
// 4. Asks who runs each company and who controls it, and writes frontend/src/data/companyPeople.json (names and roles only), read only when a donor's box is opened.
//
// A number is asked about when first seen and again after a month, so a company that is dissolved or changes its business is picked up.
//
// Run it with: node pipeline/donors/fetch-company-records.js

import "dotenv/config";
import fs from "fs";
import { createClient } from "@supabase/supabase-js";
import { allRows } from "../shared/allRows.js";
import { companyPeople, companyRecord, dueNumbers } from "./companyRecords.js";
import { companyNumberOf, getCompanyProfile, sleep } from "./sectorTagging.js";
import { fetchRetry } from "../shared/httpFetch.js";

const OUTPUT_PATH = "frontend/src/data/companyRecords.json";
const PEOPLE_PATH = "frontend/src/data/companyPeople.json";
// two requests a company, so a run reads at most this many and the rest wait for tomorrow
const PEOPLE_IN_ONE_RUN = Number(process.env.PEOPLE_LIMIT) || 250;

async function ask(path) {
  await sleep(550);
  const res = await fetchRetry(`https://api.company-information.service.gov.uk/company/${path}`, { headers: { Authorization: "Basic " + Buffer.from(`${process.env.COMPANIES_HOUSE_API_KEY}:`).toString("base64") } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Companies House error: ${res.status}`);
  return res.json();
}

const byNumber = (object) => `${JSON.stringify(Object.fromEntries(Object.keys(object).sort().map((k) => [k, object[k]])), null, 1)}\n`;

// One company's failure leaves what was saved for it; many failures leave the whole file as it was.
async function readPeople(numbers, records, today) {
  const previous = fs.existsSync(PEOPLE_PATH) ? JSON.parse(fs.readFileSync(PEOPLE_PATH, "utf8")) : {};
  const standing = numbers.filter((n) => records[companyNumberOf(n)]?.status !== "dissolved");
  const due = dueNumbers(standing, previous, today).slice(0, PEOPLE_IN_ONE_RUN);
  console.log(`${due.length} companies to read for who runs and controls them.`);
  const next = { ...previous };
  let failed = 0;
  for (const number of due) {
    try {
      next[number] = companyPeople(await ask(`${number}/officers?items_per_page=100`), await ask(`${number}/persons-with-significant-control?items_per_page=100`), today);
    } catch (error) {
      failed += 1;
      console.warn(`${number}: ${error.message}`);
      if (failed >= 20 && failed > due.length / 2) break;
    }
  }
  if (failed > Math.max(5, due.length / 10)) throw new Error(`${failed} of ${due.length} lookups failed, so ${PEOPLE_PATH} was left as it is.`);
  fs.writeFileSync(PEOPLE_PATH, byNumber(next));
}

async function main() {
  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
  const rows = await allRows(() => supabase.from("party_donations").select("company_registration_number").not("company_registration_number", "is", null));
  const labels = JSON.parse(fs.readFileSync("frontend/src/data/donorSectors.json", "utf8"));
  const previous = fs.existsSync(OUTPUT_PATH) ? JSON.parse(fs.readFileSync(OUTPUT_PATH, "utf8")) : {};
  const today = new Date().toISOString().slice(0, 10);
  const numbers = [...rows.map((r) => r.company_registration_number), ...Object.values(labels).map((l) => l.companyNumber)];
  const due = dueNumbers(numbers, previous, today);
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
  fs.writeFileSync(OUTPUT_PATH, byNumber(next));
  await readPeople(numbers, next, today);
}

await main();

// fetch-holding-companies.js
//
// Finds the Companies House record for each company named on the registers' shareholdings, so the box that opens on a holding can say when it was set up and what
// business it has on file. Writes frontend/src/data/holdingCompanies.json, keyed as the Shares page groups companies. A name with no certain match is remembered
// as looked at, with nothing else, and tried again after two months.
//
// Run it with: node pipeline/interests/fetch-holding-companies.js
// HOLDING_LIMIT sets how many are asked about in one run (the daily job uses the default, so it stays short).

import "dotenv/config";
import fs from "fs";
import { fetchRetry } from "../shared/httpFetch.js";
import { getCompanyProfile, sleep } from "../donors/sectorTagging.js";
import { companyRecord } from "../donors/companyRecords.js";
import { companiesHeld, dueCompanies, sameCompany } from "./holdingCompanies.js";

const HOLDINGS = "frontend/src/data/shareholdings.json";
const OUTPUT = "frontend/src/data/holdingCompanies.json";
const MOST = Number(process.env.HOLDING_LIMIT) || 300;
const key = process.env.COMPANIES_HOUSE_API_KEY;
const AUTH = "Basic " + Buffer.from(`${key}:`).toString("base64");

async function search(name) {
  const res = await fetchRetry(`https://api.company-information.service.gov.uk/search/companies?q=${encodeURIComponent(name)}&items_per_page=20`, { headers: { Authorization: AUTH } });
  if (!res.ok) throw new Error(`Companies House search error: ${res.status}`);
  return (await res.json()).items ?? [];
}

function write(saved) {
  const sorted = Object.fromEntries(Object.keys(saved).sort().map((k) => [k, saved[k]]));
  fs.writeFileSync(OUTPUT, `${JSON.stringify({ about: "Companies House records for companies named on the registers' shareholdings", companies: sorted }, null, 1)}\n`);
}

async function main() {
  if (!key) throw new Error("COMPANIES_HOUSE_API_KEY is not set.");
  const held = companiesHeld(JSON.parse(fs.readFileSync(HOLDINGS, "utf8")));
  const saved = fs.existsSync(OUTPUT) ? JSON.parse(fs.readFileSync(OUTPUT, "utf8")).companies : {};
  const today = new Date().toISOString().slice(0, 10);
  const due = dueCompanies(held, saved, today, MOST);
  console.log(`${held.length} companies with a legal name on the registers; ${due.length} to look up.`);
  let failed = 0, found = 0, done = 0;
  for (const company of due) {
    try {
      // Companies House allows 600 requests in five minutes.
      await sleep(550);
      const match = sameCompany(company.name, await search(company.name), company.declared);
      if (match) {
        await sleep(550);
        saved[company.key] = { n: match.company_number, ...companyRecord(await getCompanyProfile(match.company_number), today) };
        found += 1;
      } else saved[company.key] = { seen: today };
    } catch (error) {
      failed += 1;
      console.warn(`${company.name}: ${error.message}`);
      if (failed >= 20 && failed > done / 2) break;
    }
    done += 1;
    if (done % 100 === 0) { write(saved); console.log(`${done} of ${due.length}, ${found} matched`); }
  }
  if (failed > Math.max(5, due.length / 10)) throw new Error(`${failed} of ${due.length} lookups failed.`);
  write(saved);
  console.log(`Done: ${found} matched, ${done - found - failed} with no certain match, ${failed} failed.`);
}

await main();

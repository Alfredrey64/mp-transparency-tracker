// fetch-mp-costs.js
//
// What this does, in plain terms:
// 1. Reads IPSA's "Annual budgets, costs and claims" page to find which years of "Total spend" files it publishes.
// 2. Downloads the newest three and adds up, for each, what MPs spent on staffing, offices, accommodation, travel and other costs (see mpCosts.js).
// 3. Writes the totals to frontend/src/data/mpCosts.json for the "What MPs cost" part of the "What MPs cost and earn" page.
//
// A year that cannot be read leaves the old file as it is and fails the run. Run weekly: IPSA publishes a new year each November.
//
// Run it with: node pipeline/interests/fetch-mp-costs.js

import { writeFileSync } from "fs";
import { fetchRetry } from "../shared/httpFetch.js";
import { summariseYear, yearCodes } from "./mpCosts.js";

const OUTPUT = "frontend/src/data/mpCosts.json";
const BASE = "https://www.theipsa.org.uk";
const PAGE = `${BASE}/mp-staffing-business-costs/annual-publications`;
const YEARS = 3;

async function get(url) {
  const res = await fetchRetry(url, { headers: { "User-Agent": "Mozilla/5.0" } }, { timeoutMs: 90_000 });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return res.text();
}

async function main() {
  const codes = yearCodes(await get(PAGE)).slice(0, YEARS);
  if (codes.length < 2) throw new Error(`Found ${codes.length} years on IPSA's page, so ${OUTPUT} was left as it is.`);
  const years = [];
  for (const code of codes) {
    const summary = summariseYear(await get(`${BASE}/api/download?type=totalSpend&year=${code}`), code);
    if (!summary) throw new Error(`IPSA's file for ${code} was not the table expected, so ${OUTPUT} was left as it is.`);
    years.push(summary);
  }
  writeFileSync(OUTPUT, `${JSON.stringify({ builtAt: new Date().toISOString().slice(0, 10), page: PAGE, years })}\n`);
  console.log(`Wrote ${OUTPUT}: ${years.map((y) => `${y.year} £${(y.total / 1e6).toFixed(1)}m (${y.mps} MPs)`).join(", ")}.`);
}

main().catch((err) => { console.error("Something went wrong:", err.message); process.exit(1); });

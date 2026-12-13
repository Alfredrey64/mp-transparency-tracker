// fetch-payWork.js
//
// What this does, in plain terms:
// 1. Reads the minimum wage rates tables on GOV.UK (current rates, the next year's when announced, and the history back to April 2019).
// 2. Finds the latest ONS workbook EMP17 (people on zero-hours contracts, from the Labour Force Survey), downloads it, and reads the total, the age split and the industry split.
// 3. Writes both to frontend/src/data/payWork.json for the Pay and insecure work page (see payWork.js for the checks that stop a changed layout publishing wrong figures).
//
// Most days nothing has changed and the file is not rewritten. If either source cannot be read or fails its checks, the old file is kept and the run fails, so the pipeline report says so.
//
// Run it with: node pipeline/statistics/fetch-payWork.js

import { readFileSync, writeFileSync, existsSync } from "fs";
import { fetchRetry } from "../shared/httpFetch.js";
import { readXlsx } from "../shared/xlsx-lite.js";
import { buildFile, parseRates, parseZeroHours } from "./payWork.js";

const OUTPUT = "frontend/src/data/payWork.json";
const RATES_API = "https://www.gov.uk/api/content/national-minimum-wage-rates";
const RATES_PAGE = "https://www.gov.uk/national-minimum-wage-rates";
const EMP17_PATH = "/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/datasets/emp17peopleinemploymentonzerohourscontracts/current";
const HEADERS = { "User-Agent": "domesday-live (independent, non-commercial; contact via GitHub)" };

async function get(url, as) {
  const res = await fetchRetry(url, { headers: HEADERS }, { timeoutMs: 90_000 });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return as === "buffer" ? Buffer.from(await res.arrayBuffer()) : res.json();
}

async function main() {
  const page = await get(RATES_API);
  const rates = parseRates(page.details?.body);

  const listing = await get(`https://www.ons.gov.uk${EMP17_PATH}/data`);
  const fileName = listing.downloads?.map((d) => d.file).find((f) => /^emp17.*\.xlsx$/i.test(f ?? ""));
  if (!fileName) throw new Error("The ONS zero-hours dataset page did not list a workbook.");
  const workbook = readXlsx(await get(`https://www.ons.gov.uk/file?uri=${EMP17_PATH}/${fileName}`, "buffer"));
  const zeroHours = parseZeroHours(workbook, fileName);

  const file = buildFile({
    rates,
    zeroHours,
    ratesPage: { url: RATES_PAGE, updated: page.public_updated_at ?? null },
    zeroHoursPage: { url: `https://www.ons.gov.uk${EMP17_PATH.replace(/\/current$/, "")}` },
    fetchedAt: new Date().toISOString(),
  });
  const sameBody = (a, b) => JSON.stringify({ ...a, fetchedAt: 0 }) === JSON.stringify({ ...b, fetchedAt: 0 });
  const before = existsSync(OUTPUT) ? JSON.parse(readFileSync(OUTPUT, "utf8")) : null;
  if (before && sameBody(before, file)) return console.log(`Pay and insecure work unchanged (zero hours ${zeroHours.latest.period}, ${rates.length} rate rows).`);
  writeFileSync(OUTPUT, `${JSON.stringify(file)}\n`);
  console.log(`Wrote ${OUTPUT}: ${rates.length} minimum wage rows (latest ${rates[0].label}), zero hours to ${zeroHours.latest.period} (${zeroHours.latest.people} people, ${zeroHours.latest.pct}%).`);
}

main().catch((err) => { console.error("Something went wrong:", err.message); process.exit(1); });

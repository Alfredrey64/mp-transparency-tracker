// fetch-company-register.js
//
// What this does, in plain terms:
// 1. Starts from the company that publishes each news outlet (frontend/src/data/outletCompanies.js).
// 2. Asks Companies House who has significant control of it, and of each UK company above it, up to the top.
// 3. Writes frontend/src/data/companyRegister.json, which the outlet and owner boxes on the In the news page read. A sale or a new owner appears without anyone typing it.
//
// Run it with: node pipeline/news/fetch-company-register.js

import "dotenv/config";
import fs from "fs";
import { fetchRetry } from "../shared/httpFetch.js";
import { PUBLISHERS, ALSO } from "../../frontend/src/data/outletCompanies.js";
import { current, walk } from "./companyRegister.js";

const OUTPUT_PATH = "frontend/src/data/companyRegister.json";
const API = "https://api.company-information.service.gov.uk/company/";
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function ask(path) {
  // Companies House allows 600 requests in five minutes.
  await sleep(550);
  const res = await fetchRetry(`${API}${path}`, { headers: { Authorization: "Basic " + Buffer.from(`${process.env.COMPANIES_HOUSE_API_KEY}:`).toString("base64") } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Companies House error: ${res.status}`);
  return res.json();
}

async function read(number) {
  const profile = await ask(number);
  if (!profile?.company_name) throw new Error("no such company");
  const control = await ask(`${number}/persons-with-significant-control?items_per_page=100`);
  return { name: profile.company_name, controllers: current(control?.items) };
}

async function main() {
  const previous = fs.existsSync(OUTPUT_PATH) ? JSON.parse(fs.readFileSync(OUTPUT_PATH, "utf8")) : { companies: {} };
  const { companies, failed } = await walk([...Object.values(PUBLISHERS), ...ALSO], read, previous.companies);
  failed.forEach((line) => console.warn(line));
  if (failed.length > 5) throw new Error(`${failed.length} lookups failed, so ${OUTPUT_PATH} was left as it is.`);
  // the date moves only when what the register says does, so an unchanged week makes no commit
  if (JSON.stringify(companies) === JSON.stringify(previous.companies) && previous.checkedOn && Date.now() - Date.parse(previous.checkedOn) < 7 * 864e5) return console.log("No change on the register.");
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify({ checkedOn: new Date().toISOString().slice(0, 10), companies }, null, 1)}\n`);
  console.log(`Saved ${Object.keys(companies).length} companies.`);
}

await main();

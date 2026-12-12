// fetch-register-details.js
//
// What this does, in plain terms:
// 1. Reads every entry in Parliament's Register of Members' Financial Interests (the published register; no key is needed).
// 2. Keeps what each says beyond its one-line summary, and the day it ended if it has (see registerDetails.js).
// 3. Writes frontend/src/data/registerDetails.json for the MP pages. If too few entries come back (an outage), the existing file is left alone.
//
// Run it with: node fetch-register-details.js

import { writeFileSync } from "fs";
import { allInterests } from "./interestsApi.js";
import { summariseDetails } from "./registerDetails.js";

const OUTPUT = "frontend/src/data/registerDetails.json";
const MIN_ENTRIES = 2000;

async function main() {
  const items = await allInterests();
  if (items.length < MIN_ENTRIES) {
    console.error("Only " + items.length + " register entries came back, so " + OUTPUT + " was left as it is.");
    process.exit(1);
  }
  const out = summariseDetails(items, new Date().toISOString().slice(0, 10));
  writeFileSync(OUTPUT, JSON.stringify(out) + "\n");
  const ended = Object.values(out.entries).filter((d) => d.e && d.e <= out.generated).length;
  console.log("Wrote " + OUTPUT + ": details for " + Object.keys(out.entries).length + " of " + items.length + " entries, " + ended + " of them ended.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

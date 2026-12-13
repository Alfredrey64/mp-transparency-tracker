// fetch-register-details.js
//
// What this does, in plain terms:
// 1. Reads every entry in Parliament's Register of Members' Financial Interests (the published register; no key is needed).
// 2. Keeps everything each one says beyond its one-line summary, and the day it ended if it has (see registerDetails.js).
// 3. Writes frontend/src/data/registerDetails.json (which entries are published and which have ended) and frontend/src/data/registerLines/00.json to 15.json (the detail
//    lines, split by member). If too few entries come back (an outage), the existing files are left alone.
//
// Run it with: node pipeline/interests/fetch-register-details.js

import { writeFileSync, mkdirSync } from "fs";
import { allInterests } from "./interestsApi.js";
import { buildFiles, unknownFields } from "./registerDetails.js";

const INDEX = "frontend/src/data/registerDetails.json";
const LINES = "frontend/src/data/registerLines";
const MIN_ENTRIES = 2000;

async function main() {
  const items = await allInterests();
  if (items.length < MIN_ENTRIES) {
    console.error(`Only ${items.length} register entries came back, so ${INDEX} was left as it is.`);
    process.exit(1);
  }
  const { index, shards } = buildFiles(items, new Date().toISOString().slice(0, 10));
  writeFileSync(INDEX, `${JSON.stringify(index)}\n`);
  mkdirSync(LINES, { recursive: true });
  for (const [name, entries] of Object.entries(shards)) writeFileSync(`${LINES}/${name}.json`, `${JSON.stringify(entries)}\n`);
  console.log(`Wrote ${INDEX} and ${LINES}: ${items.length} entries, ${Object.keys(index.ended).length} with an end date.`);
  const unknown = unknownFields(items);
  if (unknown.length) {
    console.error(`The register has fields the site does not show yet: ${unknown.join(", ")}. Add them to registerDetails.js.`);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

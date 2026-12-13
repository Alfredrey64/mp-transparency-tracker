// fetch-ministers-interests.js
//
// What this does, in plain terms:
// 1. Asks GOV.UK which edition of the List of Ministers' Interests is newest, and reads that web page (see ministersInterests.js).
// 2. Asks Parliament for the current members of both Houses, and matches each minister to their member number, chamber and party.
// 3. Writes frontend/src/data/ministersInterests.json. If the page's layout has changed, or too little can be read or matched, the existing file is left alone.
//
// Run it with: node pipeline/interests/fetch-ministers-interests.js

import { writeFileSync } from "fs";
import { fetchRetry, mapLimit } from "../shared/httpFetch.js";
import { parseList, matchMembers, newestEdition, problemsWith } from "./ministersInterests.js";

const OUTPUT = "frontend/src/data/ministersInterests.json";
const CONTENT = "https://www.gov.uk/api/content";
const PUBLICATION = "/government/publications/list-of-ministers-interests";
const MEMBERS = "https://members-api.parliament.uk/api/Members/Search";
const PAGE = 20;

// Names the list spells differently from Parliament, by member number.
const BY_HAND = { "Baroness Ruth Mackenzie": 5466, "Daniel Tomlinson": 5282 };

async function json(url) {
  const res = await fetchRetry(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}

async function currentMembers(house) {
  const url = (skip) => `${MEMBERS}?House=${house}&IsCurrentMember=true&take=${PAGE}&skip=${skip}`;
  const first = await json(url(0));
  const skips = Array.from({ length: Math.ceil(first.totalResults / PAGE) - 1 }, (_, i) => (i + 1) * PAGE);
  const rest = await mapLimit(skips, 4, (skip) => json(url(skip)));
  return [first, ...rest].flatMap((page) => page.items).map(({ value }) => ({ id: value.id, name: value.nameDisplayAs, house, party: value.latestParty?.name ?? null, colour: value.latestParty?.backgroundColour ?? null }));
}

async function main() {
  const index = await json(`${CONTENT}${PUBLICATION}`);
  const newest = newestEdition(index.details.attachments ?? []);
  if (!newest) throw new Error("No web-page edition of the list was found on GOV.UK.");
  const page = await json(`${CONTENT}${newest.path}`);
  const members = [...(await currentMembers(1)), ...(await currentMembers(2))];
  const ministers = matchMembers(parseList(page.details.body), members, BY_HAND);
  const problems = problemsWith(ministers);
  if (problems.length) {
    console.error(`${OUTPUT} was left as it is: ${problems.join("; ")}.`);
    process.exit(1);
  }
  const out = {
    generated: new Date().toISOString().slice(0, 10),
    edition: newest.edition,
    updated: String(page.public_updated_at ?? "").slice(0, 10),
    url: `https://www.gov.uk${newest.path}`,
    ministers: ministers.sort((a, b) => a.name.localeCompare(b.name)),
  };
  writeFileSync(OUTPUT, `${JSON.stringify(out)}\n`);
  const unmatched = ministers.filter((m) => !m.id).map((m) => m.name);
  const family = ministers.filter((m) => m.interests.family?.length).length;
  console.log(`Wrote ${OUTPUT}: ${ministers.length} ministers from the ${newest.edition} list, ${family} with family interests.${unmatched.length ? ` Not matched: ${unmatched.join(", ")}.` : ""}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

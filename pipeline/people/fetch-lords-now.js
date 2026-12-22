// fetch-lords-now.js
//
// What this does, in plain terms:
// 1. Asks Parliament's Members API for everyone who is a member of the House of Lords today, and for the number of women MPs.
// 2. Writes frontend/src/data/lordsNow.json: the counts the Peerages page draws, and the ids of current peers, which the site uses to hide anyone who has left.
//
// Run it with: node pipeline/people/fetch-lords-now.js

import fs from "fs";
import { fetchRetry } from "../shared/httpFetch.js";
import { lordsNow } from "./lordsNow.js";

const OUTPUT_PATH = "frontend/src/data/lordsNow.json";
const API = "https://members-api.parliament.uk/api";

async function getJson(url) {
  const res = await fetchRetry(url);
  if (!res.ok) throw new Error(`Members API error ${res.status}: ${url}`);
  return res.json();
}

async function main() {
  const members = [];
  for (let skip = 0; ; skip += 20) {
    const page = await getJson(`${API}/Members/Search?House=2&IsCurrentMember=true&skip=${skip}&take=20`);
    members.push(...(page.items ?? []).map((i) => i.value));
    if (skip + 20 >= (page.totalResults ?? 0) || !page.items?.length) break;
  }
  const today = new Date().toISOString().slice(0, 10);
  const commons = await getJson(`${API}/Parties/StateOfTheParties/1/${today}`);
  const out = lordsNow(members, commons.items ?? [], today);
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(out)}\n`);
  console.log(`${out.total} peers, ${out.sitting} able to sit. ${out.women} women.`);
}

main().catch((err) => {
  console.error("Something went wrong:", err.message);
  process.exit(1);
});

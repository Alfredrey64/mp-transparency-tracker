// Saves who holds each government post and each opposition post, for the Shadow cabinet page. Run from the repository root.
// Needs no key. Writes frontend/src/data/frontBench.json and leaves it as it is if either list comes back short.
import { existsSync, readFileSync, writeFileSync } from "fs";
import { fetchRetry } from "../shared/httpFetch.js";
import { frontBenchPosts } from "./frontbench.js";

const OUTPUT = "frontend/src/data/frontBench.json";
const BASE = "https://members-api.parliament.uk/api/Posts";
const MIN_POSTS = 15;

async function posts(path) {
  const res = await fetchRetry(`${BASE}/${path}`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${path}`);
  return frontBenchPosts(await res.json());
}

async function main() {
  const government = await posts("GovernmentPosts");
  const opposition = await posts("OppositionPosts");
  if (government.length < MIN_POSTS || opposition.length < MIN_POSTS) {
    console.error(`Only ${government.length} government and ${opposition.length} opposition posts came back, so ${OUTPUT} was left as it is.`);
    process.exit(1);
  }
  const saved = existsSync(OUTPUT) ? JSON.parse(readFileSync(OUTPUT, "utf8")) : null;
  // the date moves only when a post changes hands, so an ordinary day leaves the file alone
  const same = saved && JSON.stringify([saved.government, saved.opposition]) === JSON.stringify([government, opposition]);
  writeFileSync(OUTPUT, `${JSON.stringify({ changed: same ? saved.changed : new Date().toISOString().slice(0, 10), government, opposition })}\n`);
  console.log(`  ${government.length} government posts and ${opposition.length} opposition posts${same ? ", unchanged" : ""}`);
}

main().catch((error) => { console.error(error.message); process.exit(1); });

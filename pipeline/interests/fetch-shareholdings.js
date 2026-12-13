// fetch-shareholdings.js
//
// What this does, in plain terms:
// 1. Reads every share and investment holding declared in the House of Commons register (interests-api.parliament.uk, category 7 "Shareholdings").
// 2. Lists every current member of the House of Lords (Members API), then reads each peer's own register entries (/Members/{id}/RegisteredInterests) and keeps the
//    "Category 2: Shareholdings etc." ones. (An earlier note on the Lords page said the Lords register was not available as structured data. It is, from this address.)
// 3. Writes both to frontend/src/data/shareholdings.json for the Shares and investments page (see shareholdings.js for the shape and the rules).
// 4. From the same answers, writes every peer's other register entries (paid work and directorships, property, sponsorship, visits, gifts, other interests) to
//    frontend/src/data/lordsInterests/, sixteen small files by peer id, for the "Declared interests" part of each peer's profile (see lordsInterests.js).
//
// Most days nothing has changed and the file is not rewritten. If either register comes back much smaller than it should, or more than one peer in ten fails, the old file
// is kept as it is and the run fails (so the pipeline report says so).
//
// Run it with: node pipeline/interests/fetch-shareholdings.js

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { fetchRetry, mapLimit, tooManyFailed } from "../shared/httpFetch.js";
import { buildFile, commonsHolding, lordsHoldings, summarise } from "./shareholdings.js";
import { peerInterests, shardFiles, summariseInterests } from "./lordsInterests.js";

const OUTPUT = "frontend/src/data/shareholdings.json";
const INTERESTS = "https://interests-api.parliament.uk/api/v1/Interests?CategoryId=8";
const MEMBERS = "https://members-api.parliament.uk/api/Members";
const PAGE_SIZE = 20; // the Interests API will not give more than 20 at a time
const MIN_PEERS = 700;
const MIN_COMMONS_ENTRIES = 100;
const MIN_PEER_ENTRIES = 3000; // the Lords register holds about 5,200 lines outside "Nil"; far fewer means the answers changed shape
const INTERESTS_DIR = "frontend/src/data/lordsInterests";

async function getJson(url) {
  const res = await fetchRetry(url, { headers: { Accept: "application/json" } }, { timeoutMs: 90_000 });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return res.json();
}

async function commonsEntries() {
  const items = [];
  for (let skip = 0; ; skip += PAGE_SIZE) {
    const data = await getJson(`${INTERESTS}&take=${PAGE_SIZE}&skip=${skip}`);
    items.push(...(data.items ?? []));
    if (!data.items?.length || items.length >= data.totalResults) break;
  }
  return items.map(commonsHolding).filter(Boolean);
}

async function memberTotal(house) {
  return (await getJson(`${MEMBERS}/Search?House=${house}&IsCurrentMember=true&take=1`)).totalResults ?? null;
}

async function currentPeers() {
  const peers = [];
  for (let skip = 0; ; skip += PAGE_SIZE) {
    const data = await getJson(`${MEMBERS}/Search?House=2&IsCurrentMember=true&take=${PAGE_SIZE}&skip=${skip}`);
    for (const { value: m } of data.items ?? []) {
      peers.push({ id: m.id, name: m.nameDisplayAs, house: "L", party: m.latestParty?.name ?? null, place: m.latestHouseMembership?.membershipFrom ?? null });
    }
    if (!data.items?.length || peers.length >= data.totalResults) break;
  }
  return peers;
}

async function main() {
  const commons = await commonsEntries();
  if (commons.length < MIN_COMMONS_ENTRIES) throw new Error(`Only ${commons.length} Commons holdings came back, so ${OUTPUT} was left as it is.`);
  const peers = await currentPeers();
  if (peers.length < MIN_PEERS) throw new Error(`Only ${peers.length} current peers came back, so ${OUTPUT} was left as it is.`);

  let failed = 0;
  const byPeer = {};
  const unknownCategories = new Set();
  const lords = (await mapLimit(peers, 5, async (person) => {
    try {
      const data = await getJson(`${MEMBERS}/${person.id}/RegisteredInterests`);
      const mine = peerInterests(data.value, unknownCategories);
      if (mine) byPeer[person.id] = mine;
      const items = lordsHoldings(data.value);
      return items.length ? { person, items } : null;
    } catch (err) {
      failed += 1;
      console.error(`Could not read ${person.name}'s register entry: ${err.message}`);
      return null;
    }
  })).filter(Boolean);
  if (tooManyFailed(failed, peers.length)) throw new Error(`${failed} of ${peers.length} peers could not be read, so ${OUTPUT} was left as it is.`);

  const interests = summariseInterests(byPeer);
  if (interests.entries < MIN_PEER_ENTRIES) throw new Error(`Only ${interests.entries} Lords register lines came back, so ${OUTPUT} and ${INTERESTS_DIR} were left as they are.`);
  for (const name of unknownCategories) console.warn(`NOTE: the Lords register has a category this code does not know ("${name}"); its lines are not shown. Add it to lordsInterests.js.`);
  mkdirSync(INTERESTS_DIR, { recursive: true });
  let changedShards = 0;
  for (const [name, text] of shardFiles(byPeer)) {
    const path = `${INTERESTS_DIR}/${name}`;
    if (existsSync(path) && readFileSync(path, "utf8") === text) continue;
    writeFileSync(path, text);
    changedShards += 1;
  }
  console.log(`Peers' other interests: ${interests.entries} lines for ${interests.peers} peers (${interests.declaredNone} declare none); ${changedShards} of 16 files changed.`);

  const file = buildFile({ commons, lords, fetchedAt: new Date().toISOString(), members: { C: await memberTotal(1), L: peers.length } });
  const sameBody = (a, b) => JSON.stringify({ ...a, fetchedAt: 0 }) === JSON.stringify({ ...b, fetchedAt: 0 });
  const before = existsSync(OUTPUT) ? JSON.parse(readFileSync(OUTPUT, "utf8")) : null;
  const s = summarise(file);
  if (before && sameBody(before, file)) return console.log(`Shares and investments unchanged (${s.current} current holdings, ${s.commonsMembers} MPs, ${s.lordsMembers} peers).`);
  writeFileSync(OUTPUT, `${JSON.stringify(file)}\n`);
  console.log(`Wrote ${OUTPUT}: ${s.entries} entries (${s.current} current) for ${s.commonsMembers} MPs and ${s.lordsMembers} peers, ${s.companies} companies; ${failed} peers could not be read.`);
}

main().catch((err) => { console.error("Something went wrong:", err.message); process.exit(1); });

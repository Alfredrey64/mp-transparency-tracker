// fetch-registered-leaders.js
//
// What this does, in plain terms:
// 1. Reads every registered party from the Electoral Commission's register, in Great Britain and Northern Ireland, and the person each has registered as its leader.
// 2. For the parties that appear in the donations the site shows, looks for a portrait: Parliament's own picture for a sitting MP or peer, otherwise a freely licensed picture
//    from Wikimedia Commons, and only if the person's Wikipedia article connects them with that party.
// 3. Writes frontend/src/data/registeredLeaders.json.
//
// It runs in the daily refresh. The register is the source, so a new leader appears once the party has told the Commission. A register that comes back short is refused, and the last file
// is kept. By hand: SUPABASE_URL=… SUPABASE_SERVICE_KEY=… node pipeline/people/fetch-registered-leaders.js   (the public key is enough: it only reads)

import fs from "fs";
import { fetchRetry } from "../shared/httpFetch.js";
import { commonsFile, creditFrom, hasLeft, leadersFromRegister, memberPortrait, partyWords, photoFromSummary } from "./registeredLeaders.js";

const OUTPUT_PATH = "frontend/src/data/registeredLeaders.json";
const HEADERS = { "User-Agent": "domesday-live/1.0 (civic information site)" };
const REGISTER = "https://search.electoralcommission.org.uk/api/search/Registrations?query=&et=pp&regStatus=registered&sort=RegulatedEntityName&order=asc&rows=50";
const PAGE = 50; // the API always returns 50
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const json = async (url) => {
  const res = await fetchRetry(url, { headers: { ...HEADERS, Accept: "application/json" } });
  if (!res.ok) throw new Error(`${new URL(url).hostname} answered ${res.status}`);
  return res.json();
};

async function register(name) {
  const rows = [];
  for (let start = 0; ; start += PAGE) {
    const data = await json(`${REGISTER}&register=${name}&start=${start}`);
    rows.push(...(data.Result ?? []));
    if (rows.length >= data.Total) return rows;
    if ((data.Result ?? []).length < PAGE) throw new Error(`the register stopped at ${rows.length} of ${data.Total}`);
    await sleep(200);
  }
}

// The names of the parties in the donations the site shows.
async function partiesWithMoney() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) return [];
  const names = new Set();
  for (let from = 0; ; from += 1000) {
    const res = await fetchRetry(`${url}/rest/v1/party_donations?select=party_name&order=id&offset=${from}&limit=1000`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
    if (!res.ok) throw new Error(`the donations table answered ${res.status}`);
    const rows = await res.json();
    for (const r of rows) if (r.party_name) names.add(r.party_name);
    if (rows.length < 1000) return [...names];
  }
}

// The article may go by a shorter name (Nick for Nicholas), so where there is no page under the registered name, search for one with the same surname in this party.
async function searchTitle(name, party) {
  const surname = name.split(" ").at(-1).toLowerCase();
  const data = await json(`https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=5&srsearch=${encodeURIComponent(`${surname} ${partyWords(party)} leader`)}`);
  return (data.query?.search ?? []).map((r) => r.title).find((t) => t.replace(/ \([^)]*\)$/, "").toLowerCase().endsWith(` ${surname}`)) ?? null;
}

// The Wikipedia summary for a person: their own page, the "(politician)" one where the plain name is shared, or the one the search finds. Null if there is none.
async function article(name, party) {
  for (const title of [name, `${name} (politician)`, null]) {
    const wanted = title ?? (await searchTitle(name, party));
    if (!wanted) return null;
    const res = await fetchRetry(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wanted.replace(/ /g, "_"))}`, { headers: HEADERS });
    if (res.status === 404) continue;
    if (!res.ok) throw new Error(`Wikipedia answered ${res.status}`);
    const summary = await res.json();
    if (summary.type !== "disambiguation") return summary;
    await sleep(1000);
  }
  return null;
}

// { photo, left } for a party's registered leader.
async function lookUp(party, name) {
  const found = await json(`https://members-api.parliament.uk/api/Members/Search?Name=${encodeURIComponent(name)}&take=20`);
  const member = memberPortrait(found.items, name);
  if (member) return { photo: member, left: false };
  const summary = await article(name, party);
  return { photo: photoFromSummary(summary, party), left: hasLeft(summary, party) };
}

// Every Commons picture is shown with its author and licence. One whose licence is not free, or cannot be read and was never read before, is taken off.
async function addCredits(leaders, previous) {
  const files = new Map(Object.entries(leaders).flatMap(([party, l]) => (commonsFile(l.photo) ? [[party, commonsFile(l.photo)]] : [])));
  let pages = [];
  let names = {};
  try {
    const data = await json(`https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=extmetadata&titles=${encodeURIComponent([...new Set(files.values())].slice(0, 50).join("|"))}`);
    pages = Object.values(data.query?.pages ?? {});
    names = Object.fromEntries((data.query?.normalized ?? []).map((n) => [n.from, n.to]));
  } catch (e) { console.log(`::warning::Registered leaders — photo credits not read (${e.message})`); }
  for (const [party, file] of files) {
    const page = pages.find((p) => p.title === (names[file] ?? file));
    const old = previous.leaders[party];
    const credit = page ? creditFrom(page.imageinfo?.[0]?.extmetadata) : old?.photo === leaders[party].photo ? old.credit : null;
    if (credit) leaders[party] = { ...leaders[party], credit };
    else leaders[party] = { name: leaders[party].name };
  }
}

async function main() {
  let previous = { leaders: {} };
  try { previous = JSON.parse(fs.readFileSync(OUTPUT_PATH, "utf8")); } catch { /* first run */ }

  const names = leadersFromRegister([...(await register("gb")), ...(await register("ni"))]);
  const count = Object.keys(names).length;
  const before = Object.keys(previous.leaders).length;
  if (count < 100 || count < before * 0.7) throw new Error(`the register gave only ${count} parties with a leader (${before} last time), so the file is left as it was`);

  const wanted = new Set(await partiesWithMoney());
  const leaders = {};
  let failed = 0;
  for (const [party, name] of Object.entries(names)) {
    const old = previous.leaders[party];
    let photo = old?.name === name ? old.photo ?? null : null;
    let left = old?.name === name && old.left === true;
    if (wanted.has(party)) {
      try { ({ photo, left } = await lookUp(party, name)); } catch (e) { failed += 1; console.log(`::warning::Registered leaders — ${party}: not looked up (${e.message})`); }
      await sleep(1500);
    }
    if (left) console.log(`${party}: the register still names ${name}, but their article says they have left, so no leader is shown`);
    leaders[party] = left ? { name, left: true } : photo ? { name, photo } : { name };
  }

  await addCredits(leaders, previous);

  const next = { retrieved: new Date().toISOString().slice(0, 10), source: "Electoral Commission register of political parties; portraits from UK Parliament and Wikimedia Commons", leaders };
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(next, null, 1)}\n`);
  const faces = Object.values(leaders).filter((l) => l.photo).length;
  console.log(`${count} parties have a registered leader; ${faces} of the ${wanted.size} parties with donations have a portrait.`);
  process.exit(failed > 3 ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });

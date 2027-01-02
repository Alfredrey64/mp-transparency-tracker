// fetch-member-faces.js
//
// Some pages name people who are not in the current Commons list: a minister who has since left it, one who sits in the Lords, or a former MP named in a standards report. Their faces would be two initials. This looks each
// such name up in Parliament's own list of members and saves the member id, so the page can show Parliament's portrait. A name is only taken when exactly one member matches it;
// anything doubtful keeps its initials. The result is frontend/src/data/memberFaces.json; fetch-portraits.js then makes the small copies.
//
// Run it with: node pipeline/people/fetch-member-faces.js

import "dotenv/config";
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { fetchRetry, mapLimit, tooManyFailed } from "../shared/httpFetch.js";
import { plainName } from "../../frontend/src/lib/plainName.js";
import { exactMember, bareTitle, searchWords, peerByShortTitle } from "./memberFaces.js";

const DATA = "frontend/src/data";
// hand-checked matches for peers named by their own names (see the file)
const PEERS = JSON.parse(fs.readFileSync("pipeline/people/peerNames.json", "utf8")).names;
const OUT = `${DATA}/memberFaces.json`;

const read = (file) => JSON.parse(fs.readFileSync(`${DATA}/${file}`, "utf8"));
// The members named in Standards Committee reports who are no longer MPs. null when the reports cannot be read, and then nothing saved before is dropped.
async function namedInReports() {
  const { SUPABASE_URL: url, SUPABASE_SERVICE_KEY: key } = process.env;
  if (!url || !key) return null;
  const { data, error } = await createClient(url, key).from("standards_reports").select("extracted_name").is("politician_id", null);
  if (error) { console.warn(`Could not read the standards reports: ${error.message}`); return null; }
  return data.map((r) => r.extracted_name);
}

const reported = await namedInReports();
const names = new Set([
  ...read("ministerialTravel.json").trips.map((t) => t[1]),
  ...read("ministerialMeetings.json").meetings.map((m) => m[1]),
  ...(reported ?? []),
].filter((n) => typeof n === "string" && n.trim()));

async function search(words) {
  const res = await fetchRetry(`https://members-api.parliament.uk/api/Members/Search?Name=${encodeURIComponent(words)}&take=20`);
  if (!res.ok) throw new Error(`Members search answered ${res.status}`);
  return (await res.json()).items.map((i) => i.value);
}

async function member(id) {
  const res = await fetchRetry(`https://members-api.parliament.uk/api/Members/${id}`);
  if (!res.ok) throw new Error(`Members answered ${res.status}`);
  return (await res.json()).value;
}

// A peer is listed by Parliament under their title alone. The minister's own GOV.UK page gives that title.
async function fromGovUk(plain) {
  const res = await fetchRetry(`https://www.gov.uk/api/content/government/people/${plain.replace(/[^a-z]+/g, "-")}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GOV.UK answered ${res.status}`);
  const display = bareTitle((await res.json()).title);
  if (!display || plainName(display) === plain) return null;
  const members = await search(searchWords(display));
  return exactMember(plainName(display), members) ?? peerByShortTitle(display, members);
}

// null for a name nobody matches, undefined for one that could not be looked up this time.
const results = await mapLimit([...names], 4, async (name) => {
  const plain = plainName(name);
  try {
    const hit = PEERS[plain] ? await member(PEERS[plain]) : exactMember(plain, await search(plain)) ?? (await fromGovUk(plain));
    return hit ? { id: hit.id, colour: hit.latestParty?.backgroundColour ? `#${hit.latestParty.backgroundColour}` : null } : null;
  } catch { return undefined; }
});
const failed = results.filter((r) => r === undefined).length;
if (tooManyFailed(failed, results.length)) throw new Error(`${failed} of ${results.length} names could not be looked up`);

// A name that failed this time keeps what was saved before.
const before = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
const found = reported ? {} : { ...before };
[...names].forEach((name, i) => {
  const plain = plainName(name);
  const face = results[i] === undefined ? before[plain] : results[i];
  if (face) found[plain] = face;
});
const sorted = Object.fromEntries(Object.entries(found).sort(([a], [b]) => a.localeCompare(b)));
fs.writeFileSync(OUT, `${JSON.stringify(sorted)}\n`);
console.log(`${Object.keys(sorted).length} of ${names.size} names matched to one member${failed ? `; ${failed} could not be looked up` : ""}.`);

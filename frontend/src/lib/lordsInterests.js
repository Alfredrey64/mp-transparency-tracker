// Loads a peer's register entries (data/lordsInterests/NN.json, written by fetch-shareholdings.js; the same sixteen-way split by peer id as lordsInterests.js
// at the project root, which the pipeline test pins). A profile loads only its own file, which is kept once loaded.

const SHARDS = 16;
const FILES = import.meta.glob("../data/lordsInterests/*.json", { import: "default" });
const loaded = new Map();

export const shardFor = (id) => String(Number(id) % SHARDS).padStart(2, "0");

export function loadPeerInterests(id) {
  const key = `../data/lordsInterests/${shardFor(id)}.json`;
  const load = FILES[key];
  if (!load) return Promise.resolve(null);
  if (!loaded.has(key)) loaded.set(key, load().catch((err) => { loaded.delete(key); throw err; }));
  return loaded.get(key).then((shard) => shard[String(id)] ?? null);
}

// The seven register categories, in the order the register uses, with a plain-English name and what goes in it.
export const LORDS_SECTIONS = [
  { key: "employment", title: "Paid work, roles and directorships", plain: "Jobs, advisory roles and company directorships, paid or unpaid, as the register words them." },
  { key: "property", title: "Land and property", plain: "Property the peer owns or has an interest in, usually where it earns rent." },
  { key: "sponsorship", title: "Sponsorship and support", plain: "Staff, research help or funding for their parliamentary work that someone else pays for." },
  { key: "gifts", title: "Gifts, benefits and hospitality", plain: "Tickets, hospitality and gifts above the register's threshold." },
  { key: "visits", title: "Overseas visits", plain: "Trips abroad paid for by someone else." },
  { key: "misc", title: "Other financial interests", plain: "Anything else that might be seen as influencing their actions, including family ties to other members." },
];

// A register line that names a director role at its start ("Director, X Ltd", "Non-executive Director, ...", "Independent Director ..."). The line is shown as written either way;
// this only decides whether a "Director" tag is drawn beside it, so "Director of Public Prosecutions" and the like never count (they do not begin with a role word and "director").
const ROLE_WORDS = "(?:non[- ]?executive|executive|independent|senior independent|managing|honorary|alternate|founding|sole|company|associate|lead|joint|deputy|vice|government|chair(?:man|woman|person)?(?: of the board)?|and|&)";
const DIRECTOR = new RegExp(`^(?:${ROLE_WORDS}\\s+)*director\\s*(?:,|\\(|\\band\\b|\\bof\\s+[A-Z][^,]*(?:Ltd|Limited|plc|PLC|LLP|Inc|Group|Holdings)\\b|-|:|\\s[A-Z])`, "i");
export const isDirectorship = (text) => DIRECTOR.test(String(text ?? "").trim()) && !/^director of public/i.test(String(text ?? "").trim());

// Entries split into those still declared and those the register marks as ended.
export const splitEnded = (entries, endedAt) => ({ current: entries.filter((e) => !e[endedAt]), ended: entries.filter((e) => e[endedAt]) });

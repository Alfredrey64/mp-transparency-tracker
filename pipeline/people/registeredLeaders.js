// The rules behind frontend/src/data/registeredLeaders.json: the leader each party has registered with the Electoral Commission, and where a portrait may come from. The party funding page
// reads it for every party that is not one of the twelve on the Party History page (those come from partyLeaders.js). No network here, so it can all be tested.

const TITLE = /^(the |rt\.? |hon\.? |right |honourable |mr\.? |mrs\.? |ms\.? |miss |mx\.? |sir |dame |dr\.? |cllr\.? |councillor |lord |lady |baroness |reverend |rev\.? )+/i;

// "Mr Rupert Lowe" → "Rupert Lowe".
export const personName = (name) => String(name ?? "").replace(/\s+/g, " ").trim().replace(TITLE, "").trim();

// { "Restore Britain": "Rupert Lowe", … } from the register's rows. A party registered in both Great Britain and Northern Ireland keeps the Great Britain entry, and a registration that is
// no longer authorised never replaces one that is.
export function leadersFromRegister(rows) {
  const best = new Map();
  for (const row of rows) {
    const officer = (row.Officers ?? []).find((o) => o.Role === "Leader");
    const name = personName(officer?.Name);
    const party = String(row.RegulatedEntityName ?? "").trim();
    if (!party || name.split(" ").length < 2) continue;
    const score = (row.RegulatedEntityStatusName === "Authorised" ? 2 : 0) + (row.RegisterName === "Great Britain" ? 1 : 0);
    if (!best.has(party) || score > best.get(party).score) best.set(party, { name, score });
  }
  return Object.fromEntries([...best].sort(([a], [b]) => a.localeCompare(b)).map(([party, v]) => [party, v.name]));
}

// The words that tie a person's Wikipedia summary to a party: its name without the "[De-registered …]" note, brackets, "The" and "Party".
export const partyWords = (party) => String(party).replace(/\[[^\]]*\]|\([^)]*\)/g, " ").replace(/\s-\s.*$/, " ").replace(/^\s*the\s+/i, "").replace(/\s+party\s*$/i, "").replace(/\s+/g, " ").trim();

// A portrait from a Wikipedia summary, or null. It is taken only if the article is about someone it connects with this party (so a namesake is never shown) and the picture is on Wikimedia
// Commons, where every file is freely licensed (pictures kept on Wikipedia itself may not be).
export function photoFromSummary(summary, party) {
  const about = `${summary?.description ?? ""} ${summary?.extract ?? ""}`.toLowerCase();
  const words = partyWords(party).toLowerCase();
  const src = summary?.thumbnail?.source;
  if (summary?.type !== "standard" || !words || !about.includes(words)) return null;
  return src && /^https:\/\/(thumb|upload)\.wikimedia\.org\/wikipedia\/commons\//.test(src) && src.startsWith("https://thumb.wikimedia.org/") ? src : null;
}

// The register can be months behind a resignation. If the article about this person and this party says the leadership has ended, the site shows no leader rather than a former one.
export function hasLeft(summary, party) {
  const about = `${summary?.description ?? ""} ${summary?.extract ?? ""}`;
  if (!partyWords(party) || !about.toLowerCase().includes(partyWords(party).toLowerCase())) return false;
  return /\b(served|was) as (the )?leader\b[^.]*\b(to|until) (\w+ )?\d{4}/i.test(about) || /\bserved as (the )?leader\b[^.]*\bfrom \d{4} to \d{4}/i.test(about) || about.toLowerCase().includes(`former leader of the ${partyWords(party).toLowerCase()}`);
}

// The sitting MP or peer with exactly this name, from a Members API search, or null.
export function memberPortrait(items, name) {
  const same = (s) => personName(s).toLowerCase().replace(/[^\p{L}]+/gu, " ").trim();
  const hits = (items ?? []).map((i) => i.value).filter((m) => m?.latestHouseMembership?.membershipStatus?.statusIsActive && same(m.nameDisplayAs) === same(name));
  return hits.length === 1 ? `https://members-api.parliament.uk/api/Members/${hits[0].id}/Portrait?cropType=ThreeFour` : null;
}

// "File:Name.jpg" for a Wikimedia Commons thumbnail address, or null for any other picture.
export function commonsFile(url) {
  const m = /^https:\/\/thumb\.wikimedia\.org\/wikipedia\/commons\/thumb\/[0-9a-f]\/[0-9a-f]{2}\/([^/?]+)\//.exec(String(url ?? ""));
  return m ? `File:${decodeURIComponent(m[1]).replace(/_/g, " ")}` : null;
}

// The credit a Commons picture has to be shown with ("Author, licence"), from its page's details. Null if the licence is not a free one: the picture is then not used.
const FREE = /^(cc0|cc by(-sa)?( \d(\.\d)?)?( [a-z]{2,3})?|public domain|ogl\b.*|open government licence.*|attribution)$/i;
export function creditFrom(meta) {
  const licence = String(meta?.LicenseShortName?.value ?? "").trim();
  if (!FREE.test(licence)) return null;
  const author = String(meta?.Artist?.value ?? "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&#0?39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
  return [author && author.length <= 90 ? author : "Wikimedia Commons contributor", licence].join(", ");
}

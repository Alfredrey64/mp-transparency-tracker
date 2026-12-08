// The one answer to "is this the same donor?", used everywhere the site groups or adds up money by name.
//   1. the spelling rules (lib/donorNameRules.js);
//   2. what the registers themselves link, such as one company number (data/donorLinks.json, rebuilt each day);
//   3. a short list checked by hand (data/donorAliases.js).

import links from "../data/donorLinks.json";
import { SAME_DONOR } from "../data/donorAliases";
import { readName, isDonorName, bestSpelling } from "./donorNameRules";

export { isDonorName, bestSpelling };

const linked = (full, short) => links[full] ?? links[short] ?? short;

const keyBeforeHand = (name) => {
  const { full, short } = readName(name);
  return linked(full, short);
};

const HAND = new Map(SAME_DONOR.map(([from, to]) => [keyBeforeHand(from), keyBeforeHand(to)]));

const seen = new Map();

// "" for text that is not a name at all.
export function donorKey(name) {
  if (!isDonorName(name)) return "";
  let key = seen.get(name);
  if (key === undefined) {
    const own = keyBeforeHand(name);
    key = HAND.get(own) ?? own;
    seen.set(name, key);
  }
  return key;
}

export const sameDonor = (a, b) => donorKey(a) !== "" && donorKey(a) === donorKey(b);

// The same donor, or one name carrying extra words after the other ("Google UK" and "Google UK Public Policy").
// Sharing a word is not enough: it matched unrelated people and bodies.
export function sameBody(a, b) {
  const x = donorKey(a);
  const y = donorKey(b);
  if (!x || !y) return false;
  if (x === y) return true;
  const [short, long] = x.length < y.length ? [x, y] : [y, x];
  return short.includes(" ") && long.startsWith(`${short} `);
}

// [{ key, name, rows }], one for each donor. Rows with no usable name are left out.
export function groupByDonor(rows, nameOf = (row) => row.donor_name) {
  const groups = new Map();
  for (const row of rows ?? []) {
    const key = donorKey(nameOf(row));
    if (!key) continue;
    if (!groups.has(key)) groups.set(key, { key, rows: [] });
    groups.get(key).rows.push(row);
  }
  return [...groups.values()].map((g) => ({ ...g, name: bestSpelling(g.rows.map(nameOf)) }));
}

// A word of a typed name to search the registers with: the longest, which narrows things most.
export const searchWord = (text) => String(text ?? "").split(/[^A-Za-z0-9]+/).sort((a, b) => b.length - a.length)[0] ?? "";

// The words that find the other spellings of these donors: "BPI" is also typed as "British Phonographic Industry".
export function otherSearchWords(keys, already, limit = 12) {
  const wanted = new Set(keys);
  const have = already.toLowerCase();
  const words = new Set();
  const add = (spelling) => {
    const word = searchWord(spelling).toLowerCase();
    if (word.length >= 3 && !word.includes(have)) words.add(word);
  };
  for (const [from, to] of Object.entries(links)) if (wanted.has(to) && from !== to) add(from);
  for (const [from, to] of SAME_DONOR) if (wanted.has(donorKey(to))) add(from);
  return [...words].slice(0, limit);
}

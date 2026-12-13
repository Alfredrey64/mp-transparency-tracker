// What the registers themselves say about which spellings are one donor, worked out from every spelling on record:
//   * the same company registration number, where the two names also share a distinctive word or one is the other's initials
//     (the registers sometimes hold the wrong number, so a number alone is not enough);
//   * a person the register marks as an individual, written with middle names in one place and without them in another.
// Two people with the same first name and surname but different middle initials are kept apart.

import { readName, isDonorName } from "../../frontend/src/lib/donorNameRules.js";

const COMMON = new Set(
  ("the and for ltd limited plc llp company group club association foundation trust society services holdings british national london england uk international " +
    "football council institute centre partners management investments capital properties estates solicitors chambers union party").split(" ")
);

const tidyNumber = (n) => {
  const s = String(n ?? "").toUpperCase().replace(/\s+/g, "").replace(/^0+/, "");
  return /\d{4}/.test(s) ? s : "";
};

const initials = (key) => key.split(" ").filter((w) => !["the", "and", "of", "for"].includes(w)).map((w) => w[0]).join("");

// Do two names for the same company number look like the same body?
export function alike(a, b) {
  // At least half of the shorter name's distinctive words must be in the other one.
  const distinctive = (key) => key.split(" ").filter((w) => w.length >= 3 && !COMMON.has(w));
  const [fewer, more] = [distinctive(a), distinctive(b)].sort((x, y) => x.length - y.length);
  const shared = fewer.filter((w) => more.includes(w)).length;
  if (shared > 0 && shared * 2 >= fewer.length) return true;
  const stands = (short, long) => short.split(" ").some((w) => w.length >= 3 && initials(long).startsWith(w));
  return stands(a, b) || stands(b, a);
}

const compatible = (a, b) => {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i += 1) if (a[i][0] !== b[i][0]) return false;
  return true;
};

// The key a name is grouped by, given the saved links and the spellings joined by hand (the pages do the same in
// frontend/src/lib/donorIdentity.js).
export const donorKeyWith = (links, sameDonor = []) => {
  const own = (name) => {
    const { full, short } = readName(name);
    return links[full] ?? links[short] ?? short;
  };
  const hand = new Map(sameDonor.map(([from, to]) => [own(from), own(to)]));
  return (name) => hand.get(own(name)) ?? own(name);
};

// records: [{ name, individual, companyNumber }], one for every time a name appears. Returns { [key]: groupKey }.
export function buildDonorLinks(records) {
  const reads = new Map(); // name -> { read, individual, numbers, count }
  for (const r of records) {
    const name = String(r.name ?? "").trim();
    if (!isDonorName(name)) continue;
    const entry = reads.get(name) ?? { individual: false, numbers: new Set(), count: 0 };
    entry.count += 1;
    if (r.individual) entry.individual = true;
    const number = tidyNumber(r.companyNumber);
    if (number) entry.numbers.add(number);
    reads.set(name, entry);
  }
  for (const [name, e] of reads) e.read = readName(name, { person: e.individual });

  const links = {};

  // People: the whole name points at first name and surname, unless two different sets of middle names share them.
  const people = new Map(); // short -> Map(full -> middles)
  for (const [name, e] of reads) {
    if (!e.read.middles.length) continue;
    const group = people.get(e.read.short) ?? new Map();
    group.set(e.read.full, e.read.middles);
    people.set(e.read.short, group);
    const plain = readName(name);
    if (plain.full !== e.read.full) group.set(plain.full, e.read.middles);
  }
  for (const [short, group] of people) {
    const all = [...group.values()];
    const clash = all.some((a) => all.some((b) => !compatible(a, b)));
    for (const full of group.keys()) if (full !== short) links[full] = clash ? full : short;
  }
  const keyOf = (name) => {
    const { full, short } = reads.get(name).read;
    return links[full] ?? links[short] ?? short;
  };

  // Companies: spellings sharing a number and looking alike.
  const parent = new Map();
  const find = (k) => (parent.has(k) && parent.get(k) !== k ? find(parent.get(k)) : k);
  const weight = new Map();
  const byNumber = new Map();
  for (const [name, e] of reads) {
    const key = keyOf(name);
    weight.set(key, (weight.get(key) ?? 0) + e.count);
    for (const number of e.numbers) {
      if (!byNumber.has(number)) byNumber.set(number, new Set());
      byNumber.get(number).add(key);
    }
  }
  for (const keys of byNumber.values()) {
    const list = [...keys];
    for (let i = 0; i < list.length; i += 1) {
      for (let j = i + 1; j < list.length; j += 1) {
        if (!alike(list[i], list[j])) continue;
        const a = find(list[i]);
        const b = find(list[j]);
        if (a === b) continue;
        const [keep, drop] = weight.get(a) > weight.get(b) || (weight.get(a) === weight.get(b) && a < b) ? [a, b] : [b, a];
        parent.set(drop, keep);
        parent.set(keep, keep);
      }
    }
  }
  for (const key of parent.keys()) {
    const root = find(key);
    if (root !== key) links[key] = root;
  }
  for (const [from, to] of Object.entries(links)) links[from] = find(to);

  return Object.fromEntries(Object.entries(links).sort(([a], [b]) => a.localeCompare(b)));
}

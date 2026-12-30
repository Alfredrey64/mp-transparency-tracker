import { donorKey, bestSpelling } from "./donorIdentity";

// One line for each giver and MP, however many entries the register holds between them and however the giver's name was spelt, largest first.
export function donorPairs(entries) {
  const pairs = new Map();
  for (const e of entries) {
    const key = `${donorKey(e.donor) || e.donor}|${e.mpName}`;
    const p = pairs.get(key) ?? { key, spellings: [], mpName: e.mpName, partyColor: e.partyColor, total: 0, count: 0, last: null };
    p.spellings.push(e.donor);
    p.total += e.amount;
    p.count += 1;
    if (e.date && (!p.last || e.date > p.last)) p.last = e.date;
    pairs.set(key, p);
  }
  return [...pairs.values()].map(({ spellings, ...p }) => ({ ...p, donor: bestSpelling(spellings) })).sort((a, b) => b.total - a.total);
}

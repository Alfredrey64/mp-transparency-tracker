// Turns what the company register says (data/companyRegister.json) into the chain shown for one publisher: the company, who holds it, who holds them, and so on up.

const same = (name) => name.toLowerCase().replace(/&/g, "and").replace(/\blimited\b/g, "ltd").replace(/[^a-z0-9]/g, "");

// The register prints company names in capitals.
const KEEP = { uk: "UK", "u.k.": "U.K.", gb: "GB", "n.i.": "N.I.", "a.m.": "A.M.", dmg: "DMG", llp: "LLP", fic: "FIC", plc: "plc", nationcymru: "NationCymru", and: "and", of: "of" };
export const tidyName = (name) => name.replace(/[^\s()]+/g, (word) => KEEP[word.toLowerCase()] ?? (word === word.toUpperCase() || /^(Uk|Plc|Llp|Dmg|Fic)$/.test(word) ? word[0] + word.slice(1).toLowerCase() : word));

const HOLDS = { 75: "75% or more", 50: "more than half", 25: "a quarter to a half" };

// What one entry's control amounts to, in words.
export function howHeld({ shares, votes, board, influence }) {
  const parts = [];
  if (shares && shares === votes) parts.push(`${HOLDS[shares]} of the shares and votes`);
  else {
    if (shares) parts.push(`${HOLDS[shares]} of the shares`);
    if (votes) parts.push(`${HOLDS[votes]} of the votes`);
  }
  if (board) parts.push("can appoint or remove directors");
  if (influence) parts.push("significant influence or control");
  return parts.join(", ");
}

// The companies from the publisher upwards, nearest first, each once.
export function chainFrom(companies, start) {
  const byName = new Map(Object.entries(companies).map(([number, c]) => [same(c.name), number]));
  const seen = new Set();
  const queue = [start];
  const chain = [];
  while (queue.length) {
    const number = queue.shift();
    const company = companies[number];
    if (!company || seen.has(number)) continue;
    seen.add(number);
    const controllers = company.controllers.map((c) => {
      const next = c.number && companies[c.number] ? c.number : byName.get(same(c.name));
      if (next) queue.push(next);
      return { name: tidyName(c.name), how: howHeld(c), company: Boolean(next), number: next };
    });
    chain.push({ number, name: tidyName(company.name), controllers });
  }
  // joined: the card above names this company, so a line can honestly run between them
  chain.forEach((c, i) => { c.joined = i > 0 && chain[i - 1].controllers.some((x) => x.number === c.number); });
  return chain;
}

// For the weekly check: the publishers whose chain of controllers is no longer the one the page's owners were checked against. A sale shows up here first.
export function controlChanges(publishers, companies, reviewed) {
  return Object.entries(publishers).flatMap(([key, number]) => {
    const now = [...new Set(chainFrom(companies, number).flatMap((c) => c.controllers.map((x) => x.name)))];
    const before = reviewed[key] ?? [];
    const known = new Set(before.map(same));
    const named = new Set(now.map(same));
    const came = now.filter((n) => !known.has(same(n)));
    const went = before.filter((n) => !named.has(same(n)));
    if (!came.length && !went.length) return [];
    const said = [came.length ? `now names ${came.join(", ")}` : "", went.length ? `no longer names ${went.join(", ")}` : ""].filter(Boolean).join(" and ");
    return [{ name: `${key}: who controls the publisher`, problem: `the company register ${said}, so check the owner in src/data/outletOwners.js, then update REVIEWED in src/data/outletCompanies.js` }];
  });
}

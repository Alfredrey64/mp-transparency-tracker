// Which Companies House record, if any, belongs to a company named on a register of interests. No fetching here (fetch-holding-companies.js).
//
// A wrong company is worse than none, so a name is only looked up when the register gives its legal ending, the record's name must be the same, and there must be
// only one company it could be.
import { companyKey } from "../../frontend/src/lib/holdingsView.js";

const ENDING = /\b(limited|ltd|plc|llp)\b\.?/i;
const kindOf = (name) => { const found = ENDING.exec(name)?.[1].toLowerCase(); return found === "ltd" ? "limited" : found ?? null; };
const plain = (name) => String(name).toLowerCase().replace(/&/g, " and ").replace(/\([^)]*\)/g, " ").replace(/\bltd\b/g, "limited").replace(/[^a-z0-9]+/g, " ").replace(/^the /, "").trim();

// The name to search for, or null when the register's wording is not a company's legal name.
export function searchName(written) {
  const name = String(written ?? "").replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim().replace(/[.,;]+$/, "");
  if (name.length > 90 || !/\b(limited|ltd|plc|llp)$/i.test(name)) return null;
  // a description of what is held, not a name: "shares in ...", "100 per cent of ..."
  if (/per ?cent|%|\bshares?\b|\bownership\b|\binterest in\b|\bdirector\b/i.test(name)) return null;
  return name;
}

// The one search result that is this company, or null. `declared` is the earliest date the holding was declared: a company set up well after that cannot be it.
export function sameCompany(name, items, declared = "") {
  const wanted = plain(name);
  const latest = declared ? Date.parse(declared) + 90 * 86400000 : Infinity;
  const same = (items ?? []).filter((item) => plain(item.title) === wanted && kindOf(item.title) === kindOf(name) && !(Date.parse(item.date_of_creation) > latest));
  const trading = same.filter((item) => item.company_status === "active");
  if (trading.length === 1) return trading[0];
  return trading.length === 0 && same.length === 1 ? same[0] : null;
}

// One entry for each company key that can be searched: { key, name, declared }.
export function companiesHeld(file) {
  const at = Object.fromEntries(file.holdingColumns.map((c, i) => [c, i]));
  const found = new Map();
  for (const row of file.holdings) {
    const name = searchName(row[at.company]);
    if (!name) continue;
    const key = companyKey(row[at.company]);
    const declared = row[at.on] || "";
    const was = found.get(key);
    if (!was) found.set(key, { key, name, declared });
    else if (declared && (!was.declared || declared < was.declared)) was.declared = declared;
  }
  return [...found.values()];
}

const AGAIN = 60 * 86400000;

// Those never looked up first, then those last read longest ago, up to `most`.
export function dueCompanies(held, saved, today, most) {
  const fresh = held.filter((c) => !saved[c.key]);
  const stale = held.filter((c) => saved[c.key] && Date.parse(today) - Date.parse(saved[c.key].seen) > AGAIN)
    .sort((a, b) => saved[a.key].seen.localeCompare(saved[b.key].seen));
  return [...fresh, ...stale].slice(0, most);
}

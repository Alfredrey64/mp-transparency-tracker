// shareholdings.js
//
// Turns the two official registers into one list of "who declares holding what" for the Shares and investments page (frontend/src/data/shareholdings.json).
//
//   Commons: the Register of Members' Financial Interests, category 7 "Shareholdings", from interests-api.parliament.uk. Each entry has its own fields (the company's
//            name and what it does, the threshold that made it registrable, and an end date once the holding has gone).
//   Lords:   the Register of Lords' Interests, category 2 "Shareholdings etc.", from the Members API (/Members/{id}/RegisteredInterests). Each entry is one line of text,
//            "Company (what it does)", with "(interest ceased 24 November 2026)" added when a holding has ended. The register's own sub-letter says why it is registrable.
//
// Neither register gives a value or a percentage (the Lords Guide says so in as many words), so none is shown here. The two Houses also have different thresholds, so a
// count for one is not comparable with a count for the other; the page says so next to every comparison.
//
// This file has no network and no file access, so it can be tested.

import { companyKey } from "./frontend/src/lib/holdingsView.js";

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

// "24 November 2026" -> "2026-11-24" (null for anything that is not a date).
export function isoFromLong(text) {
  const m = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(String(text ?? "").trim());
  const month = m ? MONTHS.indexOf(m[2].toLowerCase()) : -1;
  if (!m || month < 0) return null;
  const day = Number(m[1]);
  if (day < 1 || day > 31) return null;
  return `${m[3]}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

// "... (interest ceased 28 February 2026)" -> { text: "...", ended: "2026-02-28" }. A note whose date cannot be read gives ended "unknown", so the entry is still treated as over.
export function splitCeased(raw) {
  let text = String(raw ?? "").replace(/\s+/g, " ").trim();
  let ended = null;
  const ceased = /\s*\((?:interest\s+)?ceased(?:\s+on)?\s+([^)]*)\)\s*$/i.exec(text);
  if (ceased) {
    ended = isoFromLong(ceased[1]) ?? "unknown";
    text = text.slice(0, ceased.index).trim();
  } else {
    const whole = ceasedBeforeNotes(text);
    if (whole) ({ text, ended } = whole);
  }
  return { text, ended };
}

// "Partner, A LLP (law firm) (interest ceased 31 December 2025) (the member personally provided ...)": the whole entry has ended, with a note about it after the date. Only when the line
// names one thing (no list before the date, nothing but bracketed notes after it): a client or side role that ended inside a continuing entry is left as current.
function ceasedBeforeNotes(text) {
  const m = /\s*\(interest\s+ceased(?:\s+on)?\s+([^()]*)\)/i.exec(text);
  if (!m) return null;
  const before = text.slice(0, m.index);
  const after = text.slice(m.index + m[0].length).trim();
  const depth = (s) => [...s].reduce((d, c) => d + (c === "(" ? 1 : c === ")" ? -1 : 0), 0);
  if (!after || depth(before) !== 0 || /[;:]|\bclients?\b/i.test(before)) return null;
  let open = 0;
  for (const c of after) {
    if (c === "(") open += 1;
    else if (c === ")") open -= 1;
    else if (open === 0 && !/[\s.]/.test(c)) return null;
  }
  return open === 0 ? { text: `${before} ${after}`.trim(), ended: isoFromLong(m[1]) ?? "unknown" } : null;
}

// One Lords line: "Havisham Associates Limited (formerly Huntswood Associates Limited) (holding company) (interest ceased 28 February 2026)".
// The last bracket that is not the "ceased" note is taken as the description of the business; everything before it is the name. A line with no brackets is only a name.
export function parseLordsLine(raw) {
  const { text, ended } = splitCeased(raw);
  let name = text;
  let description = null;
  if (text.endsWith(")")) {
    let depth = 0;
    for (let i = text.length - 1; i >= 0; i--) {
      if (text[i] === ")") depth += 1;
      else if (text[i] === "(") {
        depth -= 1;
        if (depth === 0) {
          const before = text.slice(0, i).trim();
          if (before) { name = before; description = text.slice(i + 1, -1).trim() || null; }
          break;
        }
      }
    }
  }
  return { name: name.replace(/[,;:]+$/, "").trim(), description, ended };
}

// What the Lords register's four sub-letters mean (Guide to the Code of Conduct, paragraph on Category 2). Any other letter is kept but explained as "other".
export const LORDS_KINDS = {
  a: "A shareholding that gives a controlling interest",
  b: "A shareholding worth more than £100,000, not controlling",
  c: "A private equity investment worth more than £100,000, or more than 10% of the fund",
  d: "A corporate debt security (such as a company bond) worth more than £100,000",
};

export const lordsKind = (categoryName) => /\(([a-d])\)\s*$/i.exec(String(categoryName ?? ""))?.[1]?.toLowerCase() ?? null;
export const isLordsShareCategory = (categoryName) => /^Category 2:\s*Shareholdings/i.test(String(categoryName ?? ""));

// The Commons register's two thresholds, kept as short codes ("15" and "70") so the file stays small.
export function commonsKind(threshold) {
  const t = String(threshold ?? "");
  if (/15\s*%/.test(t)) return "15";
  if (/£\s*70,000/.test(t)) return "70";
  return null;
}
export const COMMONS_KINDS = {
  15: "Over 15% of the company's issued share capital",
  70: "Other shareholdings worth more than £70,000",
};

// The page groups holdings by company with the same rule (it lives with the page's other reading code).
export { companyKey };

const field = (item, name) => item?.fields?.find((f) => f.name === name)?.value ?? null;
const clean = (s) => (typeof s === "string" && s.trim() ? s.replace(/\s+/g, " ").trim() : null);

// A Commons item from the Interests API -> { person, holding }. Entries with no company name are dropped (the register always gives one).
export function commonsHolding(item) {
  const name = clean(field(item, "OrganisationName"));
  if (!name || !item?.member?.id) return null;
  return {
    person: { id: item.member.id, name: item.member.nameDisplayAs, house: "C", party: item.member.party ?? null, place: item.member.memberFrom ?? null },
    holding: { name, description: clean(field(item, "OrganisationDescription")), kind: commonsKind(field(item, "ShareholdingThreshold")), ended: clean(field(item, "EndDate")), on: item.registrationDate ?? null, jointly: clean(field(item, "HeldOnBehalfOf")) ? true : false },
  };
}

// One peer's RegisteredInterests answer -> that peer's share-category lines. Deleted entries are ignored; a line that is only "Nil" is not a holding.
export function lordsHoldings(registered) {
  const out = [];
  for (const category of registered ?? []) {
    if (!isLordsShareCategory(category.name)) continue;
    const kind = lordsKind(category.name);
    for (const entry of category.interests ?? []) {
      if (entry.deletedWhen) continue;
      const { name, description, ended } = parseLordsLine(entry.interest);
      if (!name || /^nil\b/i.test(name)) continue;
      out.push({ name, description, kind, ended, on: String(entry.lastAmendedWhen ?? entry.createdWhen ?? "").slice(0, 10) || null });
    }
  }
  return out;
}

// The saved file. people: one row per person who declares at least one holding; holdings: one row per holding, as arrays to keep it small:
// [person index, company, what it does, kind, end date or null, date the entry was made or last changed, held jointly with a partner (Commons only)].
// members: how many MPs and peers there are now, so the page can say "98 of 650".
export function buildFile({ commons, lords, fetchedAt, members = {} }) {
  const people = [];
  const holdings = [];
  const index = new Map();
  const add = (person, h) => {
    const key = `${person.house}${person.id}`;
    if (!index.has(key)) { index.set(key, people.length); people.push([person.name, person.house, person.party ?? "", person.place ?? "", person.id]); }
    holdings.push([index.get(key), h.name, h.description ?? "", h.kind ?? "", h.ended ?? "", h.on ?? "", h.jointly ? 1 : 0]);
  };
  for (const { person, holding } of commons) add(person, holding);
  for (const { person, items } of lords) for (const h of items) add(person, h);
  const sorted = holdings.sort((a, b) => a[1].localeCompare(b[1], "en", { sensitivity: "base" }) || a[0] - b[0]);
  return { fetchedAt, members: { C: members.C ?? null, L: members.L ?? null }, peopleColumns: ["name", "house", "party", "place", "id"], holdingColumns: ["person", "company", "description", "kind", "ended", "on", "jointly"], people, holdings: sorted };
}

// Counts the page and the pipeline check both quote.
export function summarise(file) {
  const current = file.holdings.filter((h) => !h[4]);
  const peopleNow = (house) => new Set(current.filter((h) => file.people[h[0]][1] === house).map((h) => h[0])).size;
  return {
    entries: file.holdings.length,
    current: current.length,
    commonsMembers: peopleNow("C"),
    lordsMembers: peopleNow("L"),
    companies: new Set(current.map((h) => companyKey(h[1]))).size,
  };
}

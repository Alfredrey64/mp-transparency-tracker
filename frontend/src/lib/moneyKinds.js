// What each part of the register of MPs' interests is, and what may be added to what. Pay is never called a donation, a rate of
// pay ("£5,000 a month") is never added to one-off sums, and money both registers record is counted once.
//
// No imports, so the daily scripts use exactly the same rules as the pages. Pages pass in data/registerFacts.json through
// lib/registerRows.js.

// Parliament's categories, as the register names them. The daily check fails if it ever publishes one that is not here.
export const CATEGORY_KINDS = {
  "Donations and other support (including loans) for activities as an MP": "donation",
  "Gifts, benefits and hospitality from UK sources": "gift",
  "Gifts and benefits from sources outside the UK": "gift",
  "Visits outside the UK": "visit",
  "Employment and earnings - Ad hoc payments": "pay",
  "Employment and earnings - Ongoing paid employment": "regularPay",
  "Employment and earnings": "job",
  "Land and property (within or outside the UK)": "holding",
  Shareholdings: "holding",
  "Family members employed": "family",
  "Family members engaged in third-party lobbying": "family",
  Miscellaneous: "other",
};

export const kindOf = (category) => CATEGORY_KINDS[category] ?? "other";

// Money or help somebody gave: what the site means by "donations, gifts and visits".
export const FUNDING_KINDS = ["donation", "gift", "visit"];
// What goes into a total: that, and one-off payments for work.
export const TOTAL_KINDS = [...FUNDING_KINDS, "pay"];

// For asking the database for funding only.
export const FUNDING_CATEGORIES = Object.keys(CATEGORY_KINDS).filter((name) => FUNDING_KINDS.includes(CATEGORY_KINDS[name]));

export const KIND_LABELS = { donation: "Donations and support", gift: "Gifts and hospitality", visit: "Visits abroad", pay: "One-off pay for work", regularPay: "Regular pay" };

const amountOf = (row) => Number(row?.value_amount) || 0;

export const isFunding = (row) => amountOf(row) > 0 && FUNDING_KINDS.includes(kindOf(row.category));
export const inTotals = (row) => amountOf(row) > 0 && TOTAL_KINDS.includes(kindOf(row.category));
export const isRegularPay = (row) => amountOf(row) > 0 && kindOf(row.category) === "regularPay";

export const totalOf = (rows) => (rows ?? []).filter(inTotals).reduce((sum, row) => sum + amountOf(row), 0);

// [{ kind, label, total, count }] for the kinds that have money, biggest first.
export function totalsByKind(rows) {
  const found = new Map();
  for (const row of (rows ?? []).filter(inTotals)) {
    const kind = kindOf(row.category);
    const entry = found.get(kind) ?? { kind, label: KIND_LABELS[kind], total: 0, count: 0 };
    entry.total += amountOf(row);
    entry.count += 1;
    found.set(kind, entry);
  }
  return [...found.values()].sort((a, b) => b.total - a.total);
}

// The register's number for the entry a saved row came from.
export const entryIdOf = (row) => Number(/\/Interests\/(\d+)/.exec(row?.source_url ?? "")?.[1]) || null;

// A visit paid for by two people is saved as two rows, but it is one entry. For counting entries, never for adding money.
export function oneRowPerEntry(rows) {
  const seen = new Set();
  return (rows ?? []).filter((row) => {
    const id = entryIdOf(row);
    if (id === null) return true;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

// An MP's entries ready to use: the same one saved twice is counted once (some were, by an early version of the collector),
// and one the register has since corrected or withdrawn is left out.
export function currentRows(rows, facts) {
  const withdrawn = new Set(facts?.withdrawn);
  const seen = new Set();
  return (rows ?? []).filter((row) => {
    if (!row.source_url) return true;
    if (seen.has(row.source_url) || withdrawn.has(entryIdOf(row))) return false;
    seen.add(row.source_url);
    return true;
  });
}

const PER = { M: "a month", Q: "every three months", Y: "a year" };

// " a month" for a regular payment, "" for anything paid once.
export function rateWords(row, facts) {
  if (kindOf(row?.category) !== "regularPay") return "";
  return ` ${PER[facts?.per?.[entryIdOf(row)]] ?? "each time (a regular payment)"}`;
}

// What the register says about an entry that changes how its amount should be read.
export function entryCaveats(row, facts) {
  const id = entryIdOf(row);
  const out = [];
  if (facts?.expected?.includes(id)) out.push("expected, not yet received");
  if (facts?.donated?.includes(id)) out.push("passed on to someone else, not kept");
  if (facts?.viaParty?.includes(id)) out.push("received by the party on the MP's behalf");
  return out;
}

const FAMILIES = [
  [/conservative/i, "conservative"],
  [/labour|co-?operative party/i, "labour"],
  [/liberal democrat/i, "libdem"],
  [/green/i, "green"],
  [/reform/i, "reform"],
  [/scottish national|\bsnp\b/i, "snp"],
  [/plaid/i, "plaid"],
  [/democratic unionist|\bdup\b/i, "dup"],
  [/alliance/i, "alliance"],
  [/ulster unionist/i, "uup"],
  [/social democratic and labour|\bsdlp\b/i, "sdlp"],
];
// The two registers name parties differently ("Labour (Co-op)" and "Co-operative Party"). null for no party.
export function partyFamily(name) {
  if (/social democratic and labour|\bsdlp\b/i.test(name ?? "")) return "sdlp";
  return FAMILIES.find(([test]) => test.test(name ?? ""))?.[1] ?? null;
}

const DAY = 86400000;

// An MP must register a gift their local party received, and the party must report the same gift to the Electoral Commission.
// Returns the Set of MP rows that are already in the party's records: same donor, same sum, same party, dates close together,
// each record used once. Only entries the register itself marks as received by a party are matched.
export function alreadyInPartyRecords(mpRows, partyRows, { facts, sameDonor, partyOf }) {
  const pairs = [];
  mpRows.forEach((mine) => {
    if (kindOf(mine.category) !== "donation" || !facts?.viaParty?.includes(entryIdOf(mine))) return;
    const family = partyFamily(partyOf(mine));
    const registered = Date.parse(mine.date_registered);
    if (!family || Number.isNaN(registered)) return;
    for (const theirs of partyRows) {
      if (Math.abs(Number(theirs.value) - amountOf(mine)) > 0.5 || partyFamily(theirs.party_name) !== family) continue;
      const accepted = Date.parse(theirs.accepted_date);
      const days = (registered - accepted) / DAY;
      // The register is written within 28 days of acceptance; allow for late entries.
      if (Number.isNaN(accepted) || days < -30 || days > 90) continue;
      if (!sameDonor(mine.donor_name, theirs.donor_name)) continue;
      pairs.push({ mine, theirs, gap: Math.abs(days) });
    }
  });
  const used = new Set();
  const found = new Set();
  for (const { mine, theirs } of pairs.sort((a, b) => a.gap - b.gap)) {
    if (found.has(mine) || used.has(theirs)) continue;
    found.add(mine);
    used.add(theirs);
  }
  return found;
}

// Money from the public purse (Short Money, policy development grants) is not a donation from a donor.
export const isPublicMoney = (row) => row?.donation_type === "Public Funds" || row?.donor_status === "Public Fund";

// Parties report every three months, so "the last twelve months" is the twelve months up to the latest donation on record.
export function latestTwelveMonths(rows) {
  const day = (row) => String(row.accepted_date ?? "").slice(0, 10);
  const to = (rows ?? []).reduce((latest, row) => (day(row) > latest ? day(row) : latest), "");
  if (!to) return { rows: [], to: null };
  const [year, rest] = [Number(to.slice(0, 4)), to.slice(4)];
  const from = `${year - 1}${rest}`;
  return { rows: rows.filter((row) => day(row) > from), to };
}

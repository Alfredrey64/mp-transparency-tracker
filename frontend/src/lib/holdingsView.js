// How the Shares and investments page reads data/shareholdings.json (built by fetch-shareholdings.js from the Commons and Lords registers): the saved rows turned back into
// objects, grouped by company or by person, and filtered by the controls. The company key is also used when the file is built, so both agree on what counts as one company.

// The key two spellings of one company share, for "who else holds this one". Lower case, no punctuation, no company ending, "&" read as "and".
const ENDINGS = /\b(plc|ltd|limited|llp|lp|inc|incorporated|corp|corporation|co|company|com|sa|se|ag|nv|bv|gmbh|holdings?|group|the)\b/g;
// One comparer, made once: asking a name to compare itself with options builds a new one every time, thousands of times in a sort.
const NAMES = new Intl.Collator("en", { sensitivity: "base" });

export function companyKey(name) {
  return String(name ?? "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(ENDINGS, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// What each register's sub-letter or threshold means, short enough for a line under a name.
export const KIND_SHORT = {
  a: "Controlling interest",
  b: "Worth over £100,000",
  c: "Private equity investment",
  d: "Company bond or debt",
  15: "Over 15% of the company",
  70: "Worth over £70,000",
};

export function expand(file) {
  const people = file.people.map(([name, house, party, place, id], i) => ({ i, name, house, party, place, id }));
  const rows = file.holdings.map(([p, company, description, kind, ended, on, jointly]) => ({ p, company, description, kind, ended, on, jointly: !!jointly, key: companyKey(company) }));
  return { people, rows };
}

const commonest = (values) => {
  const count = new Map();
  for (const v of values) if (v) count.set(v, (count.get(v) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length || a[0].localeCompare(b[0]))[0]?.[0] ?? "";
};

// The rows a set of controls lets through. house: "all" | "C" | "L"; party: "all" or a party name; ended: whether to include holdings that have ended.
export function visibleRows({ rows, people }, { house = "all", party = "all", ended = false } = {}) {
  return rows.filter((r) => {
    const person = people[r.p];
    return (house === "all" || person.house === house) && (party === "all" || person.party === party) && (ended || !r.ended);
  });
}

// One entry for each company, with everyone who declares it, most holders first.
export function byCompany(rows, people, query = "") {
  const groups = new Map();
  for (const r of rows) {
    const g = groups.get(r.key) ?? { key: r.key, rows: [] };
    g.rows.push(r);
    groups.set(r.key, g);
  }
  const needle = query.trim().toLowerCase();
  const out = [];
  for (const g of groups.values()) {
    const name = commonest(g.rows.map((r) => r.company));
    const description = commonest(g.rows.map((r) => r.description));
    if (needle && !`${name} ${description} ${g.rows.map((r) => r.company).join(" ")}`.toLowerCase().includes(needle)) continue;
    const holders = [...new Set(g.rows.map((r) => r.p))];
    out.push({ key: g.key, name, description, rows: g.rows, holders: holders.length, mps: holders.filter((i) => people[i].house === "C").length, peers: holders.filter((i) => people[i].house === "L").length });
  }
  return out.sort((a, b) => b.holders - a.holders || NAMES.compare(a.name, b.name));
}

// One entry for each person, with their holdings, most holdings first.
export function byPerson(rows, people, query = "") {
  const groups = new Map();
  for (const r of rows) groups.set(r.p, [...(groups.get(r.p) ?? []), r]);
  const needle = query.trim().toLowerCase();
  const out = [];
  for (const [p, list] of groups) {
    if (needle && !people[p].name.toLowerCase().includes(needle)) continue;
    out.push({ person: people[p], rows: list.sort((a, b) => NAMES.compare(a.company, b.company)) });
  }
  return out.sort((a, b) => b.rows.length - a.rows.length || NAMES.compare(a.person.name, b.person.name));
}

// The parties that have at least one holder in a House, for the party filter.
export function partiesIn({ rows, people }, house) {
  const set = new Set();
  for (const r of rows) {
    const p = people[r.p];
    if ((house === "all" || p.house === house) && p.party) set.add(p.party);
  }
  return [...set].sort((a, b) => a.localeCompare(b));
}

// The companies most widely declared among current holdings, for the bars at the top of the page.
export function mostHeld({ rows, people }, n = 10) {
  return byCompany(rows.filter((r) => !r.ended), people).slice(0, n);
}

// Counts for the figures at the top: members with a current holding in each House, and entries.
export function totals({ rows, people }) {
  const now = rows.filter((r) => !r.ended);
  const members = (house) => new Set(now.filter((r) => people[r.p].house === house).map((r) => r.p)).size;
  return { mps: members("C"), peers: members("L"), current: now.length, ended: rows.length - now.length, companies: new Set(now.map((r) => r.key)).size };
}

// How the current holdings split by the reason each had to be declared, one count per kind, for a House.
export function kindCounts({ rows, people }, house) {
  const out = new Map();
  for (const r of rows) {
    if (r.ended || people[r.p].house !== house) continue;
    const k = r.kind || "other";
    out.set(k, (out.get(k) ?? 0) + 1);
  }
  return out;
}

// How many members declare 1, 2, 3 to 5, ... holdings (current ones only), by House. Buckets are { label, from, to } and each count is the number of members.
export const SPREAD_BUCKETS = [
  { label: "1", from: 1, to: 1 }, { label: "2", from: 2, to: 2 }, { label: "3 to 5", from: 3, to: 5 }, { label: "6 to 10", from: 6, to: 10 }, { label: "11 to 25", from: 11, to: 25 }, { label: "More than 25", from: 26, to: Infinity },
];
export function spread({ rows, people }) {
  const per = new Map();
  for (const r of rows) if (!r.ended) per.set(r.p, (per.get(r.p) ?? 0) + 1);
  const buckets = SPREAD_BUCKETS.map((b) => ({ ...b, C: 0, L: 0 }));
  let longest = 0;
  for (const [p, n] of per) {
    longest = Math.max(longest, n);
    const b = buckets.find((x) => n >= x.from && n <= x.to);
    b[people[p].house] += 1;
  }
  return { buckets, longest, members: per.size };
}

// The members with the most current holdings, for the cards under the "how many each" columns: [{ person, count }], most first, ties by name.
export function biggestPortfolios({ rows, people }, n = 6) {
  const per = new Map();
  for (const r of rows) if (!r.ended) per.set(r.p, (per.get(r.p) ?? 0) + 1);
  return [...per.entries()]
    .map(([p, count]) => ({ person: people[p], count, rows: rows.filter((r) => r.p === p && !r.ended) }))
    .sort((a, b) => b.count - a.count || NAMES.compare(a.person.name, b.person.name))
    .slice(0, n);
}

// A colour for a company's badge, the same every time for the same company.
export function badgeHue(key) {
  let h = 0;
  for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

// A short title for a holding. Most entries are a company name, but some members wrote a whole sentence in the name box (a managed portfolio, a company and what it does). Those get a
// plain short title, and `full` carries the member's own words so the page can show them in full: { title, full } with full null when the name is already short.
export function displayName(name) {
  const text = String(name ?? "").replace(/\s+/g, " ").trim();
  if (text.length <= 70) return { title: text, full: null };
  const before = text.split(/\s*[(;:]/)[0].trim();
  if (before.length >= 3 && before.length <= 60 && before.length < text.length) return { title: before, full: text };
  if (/portfolio|managed (by|on behalf)|discretionary/i.test(text)) return { title: "Managed investment portfolio", full: text };
  if (/contracts? for differences|\bCFDs?\b/i.test(text)) return { title: "Contracts for differences", full: text };
  const cut = text.slice(0, 56).replace(/\s+\S*$/, "");
  return { title: `${cut}\u2026`, full: text };
}

// The holdings one member currently declares: [{ company, description, key }] for the person with Parliament's id in that House ("C" or "L"), none that the register marks as ended.
export function holdingsOf({ rows, people }, house, parliamentId) {
  const at = people.findIndex((p) => p.house === house && Number(p.id) === Number(parliamentId));
  if (at < 0) return [];
  return rows.filter((r) => r.p === at && !r.ended).map((r) => ({ company: r.company, description: r.description, key: r.key }));
}

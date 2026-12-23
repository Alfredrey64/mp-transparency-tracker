// Who gave to which party: the donations of the latest twelve months, added up by the kind of donor (as the register records it) and the party that received them.
// Public money is not from a donor, so it is left out. No drawing here.
import { DONOR_TYPES, typeOfStatus } from "./donorTypes";
import { donorKey, bestSpelling } from "./donorIdentity";
import { addFact } from "./donorFacts";
import { isPublicMoney } from "./moneyKinds";

export const OTHER_PARTIES = "Other parties";
const MOST = 6; // parties drawn on their own
const SMALLEST = 0.015; // and only those with at least this share of everything

export function partyFlow(rows) {
  const given = [];
  const spellings = new Map();
  for (const row of rows ?? []) {
    const value = Number(row.value) || 0;
    const key = donorKey(String(row.donor_name ?? "").trim());
    if (!key || value <= 0 || isPublicMoney(row)) continue;
    if (!spellings.has(key)) spellings.set(key, []);
    spellings.get(key).push(row.donor_name.trim());
    given.push({ key, value, party: row.party_name, type: typeOfStatus(row.donor_status) ?? "other", row });
  }
  const sum = (list) => list.reduce((n, g) => n + g.value, 0);
  const total = sum(given);
  const byParty = new Map();
  for (const g of given) byParty.set(g.party, (byParty.get(g.party) ?? 0) + g.value);
  const named = [...byParty].sort((a, b) => b[1] - a[1]).filter(([, v], i) => i < MOST && v >= total * SMALLEST).map(([name]) => name);
  const partyOf = (g) => (named.includes(g.party) ? g.party : OTHER_PARTIES);

  // one side of the picture: each name with its total, biggest first
  const side = (keyOf, order) => order.map((key) => ({ key, total: sum(given.filter((g) => keyOf(g) === key)) })).filter((n) => n.total > 0);
  const parties = side(partyOf, [...named, OTHER_PARTIES]);
  const types = side((g) => g.type, Object.keys(DONOR_TYPES)).sort((a, b) => b.total - a.total).map((t) => ({ ...t, label: DONOR_TYPES[t.key] }));
  const links = types.flatMap((t) => parties.map((p) => ({ type: t.key, party: p.key, total: sum(given.filter((g) => g.type === t.key && partyOf(g) === p.key)) }))).filter((l) => l.total > 0);

  // the biggest donors behind any part of the picture, and how many there are
  const donors = ({ type, party }) => {
    const by = new Map();
    for (const g of given) {
      if ((type && g.type !== type) || (party && partyOf(g) !== party)) continue;
      const d = by.get(g.key) ?? { key: g.key, total: 0, parties: new Set() };
      d.total += g.value;
      d.parties.add(g.party);
      by.set(g.key, d);
    }
    const all = [...by.values()].sort((a, b) => b.total - a.total);
    return { count: all.length, top: all.slice(0, 5).map((d) => ({ key: d.key, name: bestSpelling(spellings.get(d.key)), total: d.total, parties: [...d.parties] })) };
  };

  // everything the register says one donor gave in the year, to every party
  const donor = (key) => {
    const own = given.filter((g) => g.key === key);
    if (!own.length) return null;
    const by = new Map();
    for (const g of own) by.set(g.party, (by.get(g.party) ?? 0) + g.value);
    // where this donor stands among the others of its kind
    const type = own[0].type;
    const peers = new Map();
    for (const g of given) if (g.type === type) peers.set(g.key, (peers.get(g.key) ?? 0) + g.value);
    const mine = peers.get(key) ?? 0;
    return {
      type,
      rank: [...peers.values()].filter((v) => v > mine).length + 1,
      ofKind: peers.size,
      shareOfKind: mine / (types.find((t) => t.key === type)?.total || mine),
      name: bestSpelling(spellings.get(key)),
      total: sum(own),
      status: own.find((g) => g.row.donor_status)?.row.donor_status ?? null,
      parties: [...by].sort((a, b) => b[1] - a[1]),
      facts: own.reduce((f, g) => addFact(f, g.row), null),
    };
  };
  return { total, types, parties, links, donors, donor };
}

// Where each ribbon starts and ends, in pixels: nodes stacked down each side, and each node shared out among its ribbons in the order of the other side.
export function flowNodes(flow, { solid, slot, gap }) {
  const perUnit = solid / (flow.total || 1);
  const stack = (list) => {
    let y = 0;
    const nodes = list.map((n) => {
      const h = Math.max(2, n.total * perUnit);
      const room = Math.max(h, slot);
      const node = { ...n, y: y + (room - h) / 2, h };
      y += room + gap;
      return node;
    });
    return { nodes, height: y - gap };
  };
  const left = stack(flow.types), right = stack(flow.parties);
  const height = Math.ceil(Math.max(left.height, right.height));
  const centre = (side) => side.nodes.map((n) => ({ ...n, y: n.y + (height - side.height) / 2 }));
  const types = centre(left), parties = centre(right);
  const at = new Map([...types, ...parties].map((n) => [n.key, n.y]));
  const ribbons = flow.links.map((l) => {
    const h = l.total * perUnit;
    const y0 = at.get(l.type), y1 = at.get(l.party);
    at.set(l.type, y0 + h);
    at.set(l.party, y1 + h);
    return { ...l, y0, y1, h: Math.max(0.8, h) };
  });
  return { height, types, parties, ribbons };
}

const nth = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
const KIND_WORDS = { individual: "individual people", company: "companies", union: "trade unions", association: "clubs and associations" };

// Sentences about one donor that the register's own figures support: how big it is among its kind, how it gives, and whether it backs one party. `donor` is what
// partyFlow().donor returns; `partyName` turns a register's party name into the one the page uses.
export function standsOut(donor, partyName, money) {
  const kind = KIND_WORDS[donor.type] ?? "donors of its kind";
  const out = [];
  if (donor.rank <= 20 && donor.ofKind > 1) out.push(`${donor.rank === 1 ? "The largest" : `The ${nth(donor.rank)} largest`} of ${donor.ofKind.toLocaleString("en-GB")} ${kind} that gave in these 12 months.`);
  if (donor.shareOfKind >= 0.02) out.push(`Its gifts are ${Math.round(donor.shareOfKind * 100)}% of all the money from ${kind}.`);
  const n = donor.facts.count;
  out.push(n > 1 ? `It gave ${n} times, about ${money(donor.total / n)} a time on average.` : "It gave once in these 12 months.");
  out.push(donor.parties.length === 1
    ? `All of it went to ${partyName(donor.parties[0][0])}.`
    : `It gave to ${donor.parties.length} parties: ${donor.parties.map(([p]) => partyName(p)).join(", ")}.`);
  return out;
}

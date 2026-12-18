// Small helpers for the Trips abroad view of the Ministers' meetings page.

import { longDate } from "./meetingsView";
import { shortMoney } from "./shortMoney";

export const KINDS = [
  { key: "chartered", label: "RAF or chartered flight", plain: "A flight the government arranges for itself, such as an RAF plane or a charter" },
  { key: "scheduled", label: "Ordinary flight", plain: "A seat on a scheduled or commercial flight" },
  { key: "rail", label: "Train", plain: "Eurostar or another train" },
  { key: "other", label: "Another way, or not said", plain: "Another way of travelling, or the return does not say" },
];
export const kindLabel = (key) => KINDS.find((k) => k.key === key)?.label ?? KINDS[3].label;

// The saved file's rows ([source number, minister, start, end, destination, purpose, transport, kind, officials, spouse, cost]) as trips, newest first.
export function tripsFrom(file) {
  return file.trips
    .map(([s, minister, start, end, where, why, how, kind, officials, spouse, cost], id) => ({
      id, minister, start, end, where, why, how, kind, officials, spouse: spouse === 1, cost, department: file.sources[s].name, url: file.sources[s].url,
    }))
    .sort((a, b) => b.start.localeCompare(a.start) || b.cost - a.cost);
}

// [[name, { trips, cost }]] with the most expensive first, ties by name.
export function costTally(items, pick) {
  const sums = new Map();
  for (const it of items) {
    const key = pick(it);
    const cur = sums.get(key) ?? { trips: 0, cost: 0 };
    sums.set(key, { trips: cur.trips + 1, cost: cur.cost + it.cost });
  }
  return [...sums.entries()].sort((a, b) => b[1].cost - a[1].cost || String(a[0]).localeCompare(String(b[0])));
}

export const poundsExact = (n) => `£${Math.round(n).toLocaleString("en-GB")}`;
export { shortMoney };

// "Between 1 July 2025 and 30 June 2026", from the quarters the file holds.
export function span(file) {
  const quarters = file.sources.map((s) => s.quarter);
  const from = quarters.reduce((a, q) => (q.from < a ? q.from : a), quarters[0].from);
  const to = quarters.reduce((a, q) => (q.to > a ? q.to : a), quarters[0].to);
  return { from, to, text: `${longDate(from)} to ${longDate(to)}` };
}

// "4 to 6 March", "29 January to 1 February 2026", "12 May": the dates of a trip.
export function tripDates(start, end) {
  const d = (iso) => new Date(iso);
  const part = (iso, o) => d(iso).toLocaleDateString("en-GB", { timeZone: "UTC", ...o });
  if (!end || end === start) return `${part(start, { day: "numeric", month: "long" })} ${part(start, { year: "numeric" })}`;
  const sameMonth = start.slice(0, 7) === end.slice(0, 7);
  return sameMonth
    ? `${part(start, { day: "numeric" })} to ${part(end, { day: "numeric", month: "long", year: "numeric" })}`
    : `${part(start, { day: "numeric", month: "long" })} to ${part(end, { day: "numeric", month: "long", year: "numeric" })}`;
}

// ---- Whose trips, who went with them, and what the return means in plain words ----

const HONORIFIC = /^((rt\.? hon\.?|right hon\.?|dr\.?|sir|dame|mr\.?|mrs\.?|ms\.?|miss|prof\.?|professor)\s+)+/i;
// A name as the returns write it and as Parliament writes it come out the same: no "MP", no Sir/Dr/Dame, and a peer's "of Stoke-on-Trent" taken off ("Baroness Anderson of Stoke-On-Trent" is "baroness anderson").
export function nameKey(name) {
  let n = String(name ?? "").replace(/\s+MP$/i, "").trim().replace(HONORIFIC, "");
  if (/^(lord|baroness|lady)\b/i.test(n)) n = n.replace(/\s+of\s+.*$/i, "");
  return n.replace(/\s+/g, " ").toLowerCase();
}

// The trips one person made, newest first. `nameOf` is the name as the site holds it.
export const tripsOf = (trips, nameOf) => {
  const key = nameKey(nameOf);
  return key ? trips.filter((t) => nameKey(t.minister) === key) : [];
};

const endOf = (t) => t.end || t.start;
const placeTokens = (where) => new Set(String(where).toLowerCase().split(/[;,]/).map((s) => s.trim()).filter(Boolean));
// The same destination: at least half the stops are shared, so "New York; USA" and "New York, USA" agree but a three-country tour and a one-city visit do not.
export function samePlace(a, b) {
  const x = placeTokens(a);
  const y = placeTokens(b);
  if (!x.size || !y.size) return false;
  const shared = [...x].filter((t) => y.has(t)).length;
  return shared / (x.size + y.size - shared) >= 0.5;
}

// The other ministers whose returns give the same place on dates that overlap, one entry each, as { minister, department, trip }. The returns do not say who travelled together, so this is what can be
// said: they reported being in the same place at the same time.
export function fellowTravellers(trip, all) {
  const seen = new Set([nameKey(trip.minister)]);
  const out = [];
  for (const o of all) {
    const k = nameKey(o.minister);
    if (seen.has(k) || o.start > endOf(trip) || trip.start > endOf(o) || !samePlace(trip.where, o.where)) continue;
    seen.add(k);
    out.push({ minister: o.minister, department: o.department, trip: o });
  }
  return out;
}

// Short forms that turn up in the reasons the returns give, and what they stand for.
const TERMS = {
  UNGA: "the United Nations General Assembly", UN: "the United Nations", EU: "the European Union", NATO: "the western military alliance", OECD: "the Organisation for Economic Co-operation and Development, a group of mostly wealthy countries",
  IMF: "the International Monetary Fund", WTO: "the World Trade Organization", MC14: "the World Trade Organization's 14th ministerial conference", UNESCO: "the United Nations' education, science and culture body",
  ASEAN: "the Association of Southeast Asian Nations", OSCE: "the Organization for Security and Co-operation in Europe", WEF: "the World Economic Forum", CHOGM: "the Commonwealth Heads of Government Meeting",
  COP30: "the 30th United Nations climate change conference", COP: "the United Nations climate change conference", ECHR: "the European Convention on Human Rights", FCDO: "the Foreign, Commonwealth and Development Office",
  DSIT: "the Department for Science, Innovation and Technology", DBT: "the Department for Business and Trade", UKEF: "UK Export Finance, the government's export credit agency",
  CPTPP: "the Comprehensive and Progressive Agreement for Trans-Pacific Partnership, a trade deal around the Pacific", GCC: "the Gulf Cooperation Council", FTA: "a free trade agreement",
  MOU: "a memorandum of understanding, a written agreement between governments", CCUS: "carbon capture, usage and storage", SMR: "small modular reactors, a kind of nuclear power plant",
  HMG: "His Majesty's Government", PM: "the Prime Minister", PIF: "the Pacific Islands Forum", IISS: "the International Institute for Strategic Studies, a think tank", CSW: "the United Nations Commission on the Status of Women",
  UNECE: "the United Nations Economic Commission for Europe", GFFA: "the Global Forum for Food and Agriculture", AI: "artificial intelligence", UAE: "the United Arab Emirates", APAC: "the Asia-Pacific region",
};

// The short forms in a reason, each once, as [[short form, meaning]] in the order they appear.
export function termsIn(text) {
  const out = [];
  for (const m of String(text ?? "").matchAll(/\b[A-Z][A-Z0-9]{1,5}\b/g)) {
    const t = m[0];
    if (!TERMS[t] || out.some(([k]) => k === t)) continue;
    if (t === "PM" && /\d\s?$/.test(text.slice(Math.max(0, m.index - 2), m.index))) continue; // "3 PM" is a time
    out.push([t, TERMS[t]]);
  }
  return out;
}

// How they got there, from the transport the return wrote, in a sentence. The wording of a return varies ("RAF flight", "G-GBNI", "Eurostar, taxi", "Scheduled Flight; Train"), so it is read for the
// kinds of transport it names.
export function howPlain(trip) {
  const how = String(trip.how ?? "").toLowerCase();
  const parts = [];
  if (/g-gbni|\braf\b|charter|non[- ]?scheduled|\bpm's\b/.test(how) || trip.kind === "chartered") parts.push("an aircraft the government arranged for itself (an RAF plane or a charter) rather than a seat on an airline");
  if (/\bscheduled flights?\b|commercial|^flight\b|\bplane\b|, flight\b|\bflight$/.test(how.replace(/non[- ]?scheduled/g, "")) && !parts.length) parts.push("an ordinary airline flight");
  else if (/\bscheduled\b/.test(how.replace(/non[- ]?scheduled/g, "")) && parts.length) parts.push("an ordinary airline flight");
  if (/train|eurostar|rail/.test(how)) parts.push("the train");
  if (/\bcar\b|taxi/.test(how)) parts.push("a car or taxi for part of the way");
  if (!parts.length) return trip.kind === "rail" ? "They went by train." : trip.kind === "scheduled" ? "They went on an ordinary airline flight." : "The return does not say how they travelled.";
  const joined = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
  return `They went by ${joined}.`;
}

// What the best-known events named in a reason are, in a sentence each, in the order they appear (at most three). Only well-known, long-running events and kinds of meeting are covered, and only when the
// reason names them.
const EVENTS = [
  [/general assembly|\bUNGA\b/i, "The United Nations General Assembly is the UN's main yearly gathering, held in New York each September, where leaders and ministers from nearly every country meet and speak."],
  [/\bCOP\d{0,2}\b/, "COP is the United Nations' yearly climate conference, where countries negotiate how to cut the gases that are warming the planet."],
  [/\bCHOGM\b|commonwealth heads/i, "The Commonwealth Heads of Government Meeting brings together the leaders of the Commonwealth countries."],
  [/\bNATO\b/, "NATO is the military alliance of countries in Europe and North America, including the UK, that have promised to defend one another."],
  [/\bG7\b/, "The G7 is a group of seven large, wealthy democracies (Canada, France, Germany, Italy, Japan, the UK and the US) that meet to agree a common approach on the economy and security."],
  [/\bG20\b/, "The G20 is a group of the world's largest economies that meets to coordinate on the global economy."],
  [/munich security/i, "The Munich Security Conference is a yearly gathering where governments and foreign-policy and defence figures discuss international security."],
  [/davos|world economic forum|\bWEF\b/i, "The World Economic Forum's yearly meeting at Davos in Switzerland brings political and business leaders together."],
  [/council of europe/i, "The Council of Europe is a human-rights organisation of European countries. It is separate from the European Union."],
  [/coalition of the willing/i, "The Coalition of the Willing is a group of countries, co-led by the UK and France, working to support Ukraine and to plan for its security."],
  [/ukraine recovery/i, "The Ukraine Recovery Conference is about helping to rebuild Ukraine."],
  [/\bIMF\b|world bank/i, "The International Monetary Fund and the World Bank hold regular meetings where finance ministers discuss the world economy and lending to poorer countries."],
  [/\bWTO\b|world trade organi[sz]ation/i, "The World Trade Organization sets and polices the rules of trade between countries."],
  [/\bOECD\b/, "The OECD is a club of mostly wealthy countries that shares research and agrees standards on economic policy."],
  [/bilateral/i, "A bilateral meeting is one between the UK and a single other country."],
];
export function eventNotes(text) {
  const t = String(text ?? "");
  return EVENTS.map(([re, note]) => [t.search(re), note]).filter(([at]) => at >= 0).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, note]) => note);
}

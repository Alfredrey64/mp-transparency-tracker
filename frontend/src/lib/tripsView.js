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

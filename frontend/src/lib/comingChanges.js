// Puts the dated changes in order and splits them by today's date, adding the ones that other data already holds.
import { TOPICS } from "../data/comingChanges";

const iso = (today) => today.toISOString().slice(0, 10);
const money = (n) => `£${n.toFixed(2)}`;

// Each April's minimum wage, from the official table the Pay page already holds.
export function wageChanges(payWork) {
  const rows = payWork?.minimumWage?.rows ?? [];
  const href = payWork?.minimumWage?.url ?? "https://www.gov.uk/national-minimum-wage-rates";
  return rows.slice(0, -1).flatMap((row, i) => {
    const before = rows[i + 1];
    const now = row.bands.find((b) => b.band === "21 and over");
    const was = before?.bands.find((b) => b.band === "21 and over");
    if (!now || !was || !row.from) return [];
    const rest = row.bands.filter((b) => b !== now).map((b) => `${b.band.toLowerCase()} ${money(b.rate)}`).join(", ");
    return [{ id: `wage-${row.from}`, date: `${row.from}-01`, topic: "pay", title: "Minimum wage goes up", line: `The rate for people aged 21 and over. Other rates: ${rest}.`, who: "Workers on the minimum wage", from: money(was.rate), to: money(now.rate), unit: "an hour", measure: "Hourly rate, 21 and over", source: ["GOV.UK", href] }];
  });
}

export function pollingChange(day) {
  if (!day) return [];
  const councils = day.councils ? `${day.councils} councils vote` : "Elections are held";
  const bodies = day.nations.filter((n) => n.parliament).map((n) => n.parliament.body);
  return [{ id: `vote-${day.date}`, date: day.date, topic: "voting", title: "Polling day", line: `${councils}${bodies.length ? `, and so does the ${bodies.join(" and the ")}` : ""}. Register in good time.`, who: "Voters where there is an election", href: "#/electionDay" }];
}

export function splitChanges(all, today = new Date(), keepDays = 150) {
  const now = iso(today);
  const oldest = iso(new Date(today.getTime() - keepDays * 86400000));
  const sorted = all.filter((c) => TOPICS[c.topic]).sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
  return { coming: sorted.filter((c) => c.date > now), done: sorted.filter((c) => c.date <= now && c.date >= oldest).reverse() };
}

// The days shown being flicked off a calendar on the way to a date: today first, then up to six between.
export function pagesTo(date, today = new Date()) {
  const from = Date.parse(`${iso(today)}T12:00:00Z`);
  const days = daysTo(date, today);
  const count = Math.max(0, Math.min(7, days));
  return Array.from({ length: count }, (_, i) => new Date(from + Math.floor((days * i) / count) * 86400000).toISOString().slice(0, 10));
}

export function daysTo(date, today = new Date()) {
  return Math.round((Date.parse(`${date}T12:00:00Z`) - Date.parse(`${iso(today)}T12:00:00Z`)) / 86400000);
}

export function inWords(days) {
  if (days <= 0) return "today";
  if (days === 1) return "tomorrow";
  if (days < 21) return `in ${days} days`;
  if (days < 60) return `in ${Math.round(days / 7)} weeks`;
  return `in ${Math.round(days / 30.4)} months`;
}

export function byMonth(changes) {
  const months = new Map();
  for (const c of changes) {
    const key = c.date.slice(0, 7);
    if (!months.has(key)) months.set(key, []);
    months.get(key).push(c);
  }
  return [...months].map(([key, items]) => ({ key, items }));
}

// Chooses the few things to show for Parliament's latest week on the front page. Pure, so it can be tested without a network.
import { voteSize } from "./voteLines";
import { explainDivision } from "./divisionExplainer";
import { dayOf } from "./thisWeek";
import { stillListed } from "./billStatus";
export { latestWeek, mondayOf } from "./weekVotes";

const iso = (d) => d.toISOString().slice(0, 10);

const WEIGHT = { main: 0, detail: 1, procedure: 2 };

// Whole bills and motions before single changes, the closer result first, and no more than one vote on any one bill.
export function pickVotes(divisions, n = 3) {
  const margin = (d) => Math.abs(d.aye - d.no) / Math.max(1, d.aye + d.no);
  const ranked = [...(divisions ?? [])].sort((a, b) => WEIGHT[voteSize(a.title)] - WEIGHT[voteSize(b.title)] || margin(a) - margin(b));
  const seen = new Set();
  const out = [];
  for (const d of ranked) {
    const about = explainDivision(d.title)?.billName ?? d.title;
    if (seen.has(about)) continue;
    seen.add(about);
    out.push(d);
    if (out.length === n) break;
  }
  return out;
}

const STAGE = [/royal assent/i, /3rd reading|third reading/i, /consideration of|ping/i, /report/i, /committee/i, /2nd reading|second reading/i];
const reach = (bill) => (bill.is_act ? -1 : (STAGE.findIndex((s) => s.test(bill.current_stage ?? "")) + 1 || STAGE.length + 1) - 1);

// The bills that got furthest among those that moved since a day.
export function pickBills(rows, since, n = 3) {
  return stillListed(rows ?? []).filter((b) => b.short_title && dayOf(b.last_updated) >= since)
    .sort((a, b) => reach(a) - reach(b) || String(b.last_updated).localeCompare(String(a.last_updated))).slice(0, n);
}

const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
export function weekHeading(week, today = iso(new Date())) {
  if (!week?.to) return { title: "This week in Parliament", sub: "The latest decisions, one line each" };
  const age = (Date.parse(`${today}T12:00:00Z`) - Date.parse(`${week.to}T12:00:00Z`)) / 86400e3;
  const day = (d) => DAY.format(new Date(`${d}T12:00:00Z`));
  const dates = week.from === week.to || day(week.from) === day(week.to) ? day(week.to) : `${day(week.from).replace(/ \w+$/, week.from.slice(0, 7) === week.to.slice(0, 7) ? "" : "$&")} to ${day(week.to)}`;
  return age <= 7 ? { title: "This week in Parliament", sub: dates } : { title: "Parliament’s last voting week", sub: `${dates}. MPs have not voted since` };
}

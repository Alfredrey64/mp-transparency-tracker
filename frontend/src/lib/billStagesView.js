import STAGES from "../data/billStages.json";
import AMENDMENTS from "../data/billAmendments.json";
import { billEnd } from "./billStatus";

export function stagesFor(bill) {
  return STAGES[String(bill.bill_id)] ?? null;
}

// Which stage is "now": the last listed stage that matches where the bill is. A bill that has become law or fallen has finished its journey, so nothing is marked as current.
export function currentIndex(stages, bill) {
  if (billEnd(bill)) return stages.length;
  let at = -1;
  stages.forEach((s, i) => { if (s.stage === bill.current_stage && s.house === bill.current_house) at = i; });
  return at;
}


// The glossary term for a stage as Parliament names it: its numbered readings are spelled out ("2nd reading" is the glossary's Second Reading), and any other stage is looked
// up under its own name (Committee stage, Report stage, Royal Assent, Programme motion and so on). A stage the glossary has nothing on is left as plain text by GlossaryTerm.
export function stageTerm(stage) {
  const s = String(stage ?? "").trim();
  if (/^1st reading/i.test(s)) return "First Reading";
  if (/^2nd reading/i.test(s)) return "Second Reading";
  if (/^3rd reading/i.test(s)) return "Third Reading";
  return s;
}

const DAY = 86400000;
const dayCount = (a, b) => Math.round((new Date(`${b}T12:00:00Z`) - new Date(`${a}T12:00:00Z`)) / DAY);

// How long a bill has been going, from the days Parliament lists: when its first sitting day was, how many days ago that is, the latest day it has sat and the next one scheduled.
// Parliament lists days that have not happened yet alongside those that have, so a day after `today` only ever counts as scheduled. Everything here is a count of days between two
// listed dates; nothing says how long a bill "should" take, as this site has no way to know that. A bill that has become law or fallen is counted to its last sitting day rather
// than to today, and has nothing scheduled. `today` is a "YYYY-MM-DD" day. A bill that has not sat yet has no start, days or latest day.
export function paceOf(stages, bill, today) {
  const dated = [];
  for (const s of stages ?? []) for (const d of s.dates ?? []) dated.push({ date: d, stage: s.stage, house: s.house });
  dated.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const sat = dated.filter((d) => d.date <= today);
  const finished = Boolean(billEnd(bill));
  const next = finished ? null : (dated.find((d) => d.date > today) ?? null);
  const first = sat[0];
  const last = sat.at(-1);
  if (!first) return next ? { start: null, last: null, days: null, sinceLast: null, next, finished } : null;
  const end = finished ? last.date : today;
  return { start: first.date, last, days: dayCount(first.date, end), sinceLast: dayCount(last.date, today), next, finished };
}

// The amendment counts for one stage of a bill (data/billAmendments.json, built by fetch-bill-amendments.js), found by the same three facts the file is keyed on: House, stage name and
// first sitting day. Null when the stage had none recorded, or is not one that takes amendments.
export function amendmentsFor(bill, stage) {
  return AMENDMENTS[String(bill.bill_id)]?.[`${stage.house}|${stage.stage}|${stage.dates?.[0] ?? ""}`] ?? null;
}

// The groups shown in the line under a stage, in the order a reader meets them, each with a plain label. A group with none in it is left out.
export const AMENDMENT_PARTS = [
  ["agreed", "agreed"],
  ["rejected", "voted down"],
  ["withdrawn", "withdrawn"],
  ["notDecided", "not moved, called or chosen for debate"],
  ["pending", "with no decision recorded"],
  ["other", "other outcomes"],
];
export function amendmentParts(a) {
  return AMENDMENT_PARTS.filter(([k]) => a[k] > 0).map(([k, label]) => ({ key: k, n: a[k], label }));
}

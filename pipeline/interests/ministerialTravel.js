// ministerialTravel.js
//
// Reads the overseas-trip tables in the same quarterly returns as the ministers' meetings (see ministerialMeetings.js): who went where, why, how, how many officials
// went too, and what it cost. Every department uses one template (Minister, Start Date, End Date, Destination, Purpose of Trip, Mode(s) of Transport, Number of
// officials, Accompanied by spouse, the two subtotals, Total Cost). Pure functions, no network, so they can be tested. fetch-ministerial-meetings.js does the fetching.

import { ministerName, parseDate } from "./ministerialMeetings.js";

const tidy = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

// Officials and special advisers' trips are published beside the ministers'; they are not ministers' trips.
const NOT_MINISTERS = /senior official|officials['’]|special adviser|permanent secretar|civil servant|board member|non-executive|chief executive|director general/i;

// The files that may hold trips. A department sometimes swaps the titles of its travel and meetings files, so a file called either is opened and its columns decide.
export function wantedTravelAttachment({ title = "", content_type: type = "", filename = "" }) {
  if (!/travel|meeting/i.test(title) || NOT_MINISTERS.test(title)) return null;
  if (/csv/i.test(type) || /\.csv$/i.test(filename)) return "csv";
  if (/spreadsheetml/i.test(type) || /\.xlsx$/i.test(filename)) return "xlsx";
  return null;
}

// "£1,140.00", "7,871.99", 1437.75, "N/A", "Nil Return": a sum of money in pounds, or null.
export function money(cell) {
  if (typeof cell === "number") return Number.isFinite(cell) && cell >= 0 ? cell : null;
  const s = tidy(cell).replace(/[£,\s]/g, "");
  return /^\d+(\.\d+)?$/.test(s) ? Number(s) : null;
}

function columns(row) {
  const cells = row.map((c) => tidy(c).toLowerCase());
  const at = (re) => cells.findIndex((c) => re.test(c));
  const found = {
    minister: at(/^minister/), start: at(/start date|^date/), end: at(/end date/), where: at(/destination/), why: at(/purpose/), how: at(/mode/),
    officials: at(/number of officials/), spouse: at(/spouse|partner/), travel: at(/subtotal of all travel/), extra: at(/subtotal of associated/), total: at(/total cost/),
  };
  return found.minister >= 0 && found.start >= 0 && found.where >= 0 && found.why >= 0 && (found.total >= 0 || found.travel >= 0) ? found : null;
}

// The transport a trip used, as a short plain-English kind: "RAF or chartered" for the flights a department arranges for itself (the Prime Minister's and
// Ministry of Defence trips, mostly), "scheduled" for an ordinary ticket, "rail" for trains, and "other" for what is not clear.
export function transportKind(mode) {
  const s = String(mode ?? "").toLowerCase();
  if (/non[- ]?scheduled|charter|\braf\b|royal air force|voyager|g-[a-z]{4}|private (jet|plane|aircraft|flight)|military|government (plane|aircraft)/.test(s)) return "chartered";
  if (/scheduled|commercial|\bflight|\bplane|\bair\b/.test(s)) return "scheduled";
  if (/train|eurostar|rail/.test(s)) return "rail";
  return "other";
}

// `grid` is a file's rows of cells. Returns { rows: [[minister, start, end, destination, purpose, transport as written, kind of transport, officials, spouse, cost]], rejected: n }, or null when it
// is not a trips table at all. A return covers one quarter, so a start date outside it is a typing mistake and the row is left out, as is one with no readable cost.
export function readTravel(grid, period) {
  const head = grid.findIndex((row, i) => i < 8 && columns(row));
  if (head < 0) return null;
  const at = columns(grid[head]);
  const rows = [];
  const seen = new Set();
  let rejected = 0;
  for (const cells of grid.slice(head + 1)) {
    const minister = tidy(cells[at.minister]);
    const where = tidy(cells[at.where]);
    const why = tidy(cells[at.why]);
    if (![minister, where, why].some(Boolean)) continue;
    const nil = /^(n\/?a|nil( return)?)$/i;
    if (nil.test(where) || nil.test(minister) || /nil return/i.test(tidy(cells[at.start])) || (!where && !why)) continue;
    const start = parseDate(cells[at.start]);
    const end = at.end >= 0 ? parseDate(cells[at.end]) : null;
    const travel = at.travel >= 0 ? money(cells[at.travel]) : null;
    const extra = at.extra >= 0 ? money(cells[at.extra]) : null;
    const total = (at.total >= 0 ? money(cells[at.total]) : null) ?? (travel != null ? travel + (extra ?? 0) : null);
    if (!minister || !where || !start || start < period.from || start > period.to || total == null) {
      rejected++;
      continue;
    }
    const officials = at.officials >= 0 ? money(cells[at.officials]) : null;
    const spouse = at.spouse >= 0 && /^yes/i.test(tidy(cells[at.spouse])) ? 1 : 0;
    const how = at.how >= 0 ? tidy(cells[at.how]) : "";
    const row = [ministerName(minister), start, end && end >= start ? end : start, where, why, how, transportKind(how), officials, spouse, Math.round(total)];
    const key = row.join("|");
    if (!seen.has(key)) rows.push(row);
    seen.add(key);
  }
  return { rows, rejected };
}

// A file is only trusted if nearly all of it could be read.
export const readTripsWell = ({ rows, rejected }) => rows.length > 0 && rejected <= Math.max(3, (rows.length + rejected) * 0.1);

const QUARTERS_KEPT = 4;

// Puts today's reading together with what is saved. A source is one department's one quarter: { name, quarter: {key,label,from,to}, url, rows }. Today's reading
// replaces a saved source unless it is much smaller (losing most of a quarter's trips means something went wrong); sources not read today are kept. Only the
// four newest quarters that hold any trips are kept, so the page covers a rolling year.
export function mergeTravel(saved, fresh) {
  const out = new Map(saved.map((s) => [`${s.name}|${s.quarter.key}`, s]));
  const notes = [];
  for (const s of fresh) {
    const id = `${s.name}|${s.quarter.key}`;
    const old = out.get(id);
    if (old && s.rows.length < old.rows.length * 0.6) {
      notes.push(`${s.name}: today's reading of ${s.quarter.label} has ${s.rows.length} trips against ${old.rows.length} saved, so the saved set was kept`);
      continue;
    }
    out.set(id, s);
  }
  const newest = Math.max(0, ...[...out.values()].filter((s) => s.rows.length).map((s) => s.quarter.key));
  const sources = [...out.values()].filter((s) => s.rows.length && newest - s.quarter.key < QUARTERS_KEPT).sort((a, b) => a.name.localeCompare(b.name) || b.quarter.key - a.quarter.key);
  return { sources, notes };
}

// The saved file: one line per trip, so a day's changes are readable.
export function toTravelFile({ generated, sources }) {
  const heads = sources.map((s) => ({ name: s.name, quarter: s.quarter, url: s.url }));
  const lines = sources.flatMap((s, i) => s.rows.map((r) => JSON.stringify([i, ...r])));
  return `{"generated":${JSON.stringify(generated)},\n"sources":${JSON.stringify(heads)},\n"trips":[\n${lines.join(",\n")}\n]}\n`;
}

export const fromTravelFile = (file) => file.sources.map((s, i) => ({ ...s, rows: file.trips.filter((t) => t[0] === i).map((t) => t.slice(1)) }));

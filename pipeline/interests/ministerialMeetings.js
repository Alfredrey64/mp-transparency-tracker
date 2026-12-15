// ministerialMeetings.js
//
// Reads the quarterly returns of ministers' meetings that each government department publishes on GOV.UK. They all use one layout (Minister, Date, Name of
// individual or organisation, Purpose of meeting). Pure functions, no network, so they can be tested. fetch-ministerial-meetings.js does the fetching.

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const pad = (n) => String(n).padStart(2, "0");

// "April to June 2026", "1 April to 30 June 2026" and "April 2026 to June 2026" are all the second quarter of 2026. `key` sorts them; `back(n)` is n quarters before.
export function quarterOf(title) {
  const m = /(January|April|July|October)(?:\s+\d{4})?\s*(?:to|-|–)\s*(?:\d{1,2}\s+)?(March|June|September|December)\s+(\d{4})/i.exec(String(title ?? ""));
  if (!m) return null;
  const q = MONTHS.indexOf(m[1].toLowerCase()) / 3;
  if (MONTHS.indexOf(m[2].toLowerCase()) !== q * 3 + 2) return null;
  return quarter(Number(m[3]), q);
}

export function quarter(year, q) {
  const first = q * 3;
  const last = new Date(Date.UTC(year, first + 3, 0)).getUTCDate();
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  return { key: year * 4 + q, label: `${cap(MONTHS[first])} to ${cap(MONTHS[first + 2])} ${year}`, from: `${year}-${pad(first + 1)}-01`, to: `${year}-${pad(first + 3)}-${pad(last)}` };
}

// Departments publish officials' and special advisers' meetings alongside ministers'. Those are not ministers' meetings.
const NOT_MINISTERS = /senior official|officials['’]|special adviser|permanent secretar|civil servant|board member|non-executive|chief executive|director general/i;

// The Ministry of Defence keeps a whole year on one page ("January to December 2026"), with one file per quarter, each named for its quarter.
export function yearOf(title) {
  const m = /January\s+(?:to|-|–)\s+December\s+(\d{4})/i.exec(String(title ?? ""));
  return m ? Number(m[1]) : null;
}

// The Attorney General's Office puts several quarters on one page ("October 2025 to June 2026"), each file named for its quarter ("Q2_2026"). Returns the
// first and last quarter numbers, or null for a title that does not span more than one.
export function spanOf(title) {
  const m = /(January|April|July|October)\s+(\d{4})\s*(?:to|-|–)\s*(March|June|September|December)\s+(\d{4})/i.exec(String(title ?? ""));
  if (!m) return null;
  const first = Number(m[2]) * 4 + MONTHS.indexOf(m[1].toLowerCase()) / 3;
  const last = Number(m[4]) * 4 + (MONTHS.indexOf(m[3].toLowerCase()) - 2) / 3;
  return last > first ? { first, last } : null;
}

// A quarter named in a file's own name, such as "Annex_1_-_Q2_2026_Ministers_Overseas_Travel__Meetings.xlsx" (calendar quarters only).
export function quarterOfName(name) {
  const m = /(?:^|[^A-Za-z0-9])Q([1-4])[\s_.-]*(\d{4})(?!\d|\s*[-/]\s*\d)/i.exec(decodeURIComponent(String(name ?? "")).split("/").pop());
  return m ? quarter(Number(m[2]), Number(m[1]) - 1) : null;
}

export const wantedPublication = (title) =>
  Boolean(quarterOf(title) || yearOf(title) || spanOf(title)) && (/meeting|ministerial|ministers/i.test(title) || (spanOf(title) && /transparency data/i.test(title))) && !NOT_MINISTERS.test(title);

// How new a publication is, as a quarter number: a year's page counts as that year's last quarter, a span as its last.
export const publicationKey = (title) => quarterOf(title)?.key ?? spanOf(title)?.last ?? (yearOf(title) != null ? yearOf(title) * 4 + 3 : null);

// The files a publication holds, grouped by the quarter they cover: all of them for an ordinary quarterly page, one group per quarter for a year's page or a
// span of quarters (files that name no quarter, in their title or file name, are left out, as their dates could not be checked).
export function filesByQuarter(title, files) {
  const whole = quarterOf(title);
  if (whole) return [{ period: whole, files }];
  if (yearOf(title) == null && !spanOf(title)) return [];
  const groups = new Map();
  for (const file of files) {
    const period = quarterOf(file.a?.title) ?? quarterOfName(file.a?.filename ?? file.a?.url);
    if (period) groups.set(period.key, { period, files: [...(groups.get(period.key)?.files ?? []), file] });
  }
  return [...groups.values()];
}

export function wantedAttachment({ title = "", content_type: type = "", filename = "" }) {
  if (!/meeting/i.test(title) || NOT_MINISTERS.test(title)) return null;
  if (/csv/i.test(type) || /\.csv$/i.test(filename)) return "csv";
  if (/spreadsheetml/i.test(type) || /\.xlsx$/i.test(filename)) return "xlsx";
  return null;
}

// Returns are a mix of UTF-8 and Windows encoding.
export function decodeCsv(bytes) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

export function parseDate(cell) {
  if (typeof cell === "number") {
    // A spreadsheet's own day number, counted from 30 December 1899.
    return cell > 40000 && cell < 60000 ? new Date(Date.UTC(1899, 11, 30) + Math.floor(cell) * 86400000).toISOString().slice(0, 10) : null;
  }
  const s = String(cell ?? "").trim();
  let y, m, d;
  let hit;
  if ((hit = /^(\d{4})-(\d{2})-(\d{2})/.exec(s))) [, y, m, d] = hit.map(Number);
  else if ((hit = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/.exec(s))) [, d, m, y] = hit.map(Number);
  else if ((hit = /^(\d{1,2})[\s-]([A-Za-z]{3,9})[\s-](\d{2}|\d{4})$/.exec(s))) {
    [d, y] = [Number(hit[1]), Number(hit[3])];
    m = MONTHS.findIndex((name) => name.startsWith(hit[2].toLowerCase())) + 1;
  } else if (/^\d{5}(\.\d+)?$/.test(s)) return parseDate(Number(s));
  else return null;
  if (y < 100) y += 2000;
  const date = new Date(Date.UTC(y, m - 1, d));
  return m >= 1 && date.getUTCMonth() === m - 1 && date.getUTCDate() === d ? date.toISOString().slice(0, 10) : null;
}

const tidy = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

// Spellings in the departments' files that would split one minister's meetings in two, each checked against the List of Ministers' Interests.
const SPELLED = {
  "Kanishka Nayaran": "Kanishka Narayan", "Lord Leong": "Sonny Leong", "Minister Patrick": "Matthew Patrick",
  "Dr Zubir Ahmed": "Zubir Ahmed", "Sir Chris Bryant": "Chris Bryant", "Lord Timpson": "James Timpson", "Frederick Ponsosnby": "Frederick Ponsonby",
};

// Without honours, or the role some departments add in brackets ("(CST)").
export function ministerName(s) {
  const name = tidy(s).replace(/\s*\([^)]*\)$/, "").replace(/^(The )?(Rt|Right) Hon(ourable)?\.? /i, "").replace(/(,? (MP|KC|KCB|OBE|CBE|MBE|PC|QC|FRS))+$/g, "");
  return SPELLED[name] ?? name;
}

function columns(row) {
  const cells = row.map((c) => tidy(c).toLowerCase());
  const at = (re) => cells.findIndex((c) => re.test(c));
  const found = { minister: at(/^minister/), date: at(/date/), who: at(/name of|organisation|individual/), why: at(/purpose/) };
  return Object.values(found).every((i) => i >= 0) ? found : null;
}

// `grid` is a file's rows of cells. Returns { rows: [[minister, date, who, why]], rejected: n }, or null when it is not a meetings table at all.
// A return covers one quarter, so a date outside it is a typing mistake and the row is left out.
export function readMeetings(grid, period) {
  const head = grid.findIndex((row, i) => i < 8 && columns(row));
  if (head < 0) return null;
  const at = columns(grid[head]);
  const rows = [];
  const seen = new Set();
  let rejected = 0;
  for (const cells of grid.slice(head + 1)) {
    const [minister, when, who, why] = [cells[at.minister], cells[at.date], cells[at.who], cells[at.why]];
    if (![minister, who, why].some((c) => tidy(c))) continue;
    if (/\bnil return\b|^n\/?a$/i.test(tidy(who)) || /\bnil return\b/i.test(tidy(minister) + tidy(when))) continue;
    const date = parseDate(when);
    if (!tidy(minister) || !tidy(who) || !date || date < period.from || date > period.to) {
      rejected++;
      continue;
    }
    const row = [ministerName(minister), date, tidy(who), tidy(why)];
    const key = row.join("|");
    if (!seen.has(key)) rows.push(row);
    seen.add(key);
  }
  return { rows, rejected };
}

// A file is only trusted if nearly all of it could be read.
export const readWell = ({ rows, rejected }) => rows.length > 0 && rejected <= Math.max(3, (rows.length + rejected) * 0.1);

// Puts today's reading together with what is saved. `fresh` and `saved.departments` are [{ name, quarter: {key,label,from,to}, url, rows }].
// A department keeps what was saved unless today's set is for a newer quarter, or is the same quarter and not much smaller (a department that corrects
// a return may remove a few lines; losing most of them means something went wrong). One that has published nothing for over a year is dropped.
export function mergeDepartments(saved, fresh) {
  const out = new Map(saved.map((d) => [d.name, d]));
  const notes = [];
  for (const d of fresh) {
    const old = out.get(d.name);
    if (old && d.quarter.key < old.quarter.key) continue;
    if (old && d.quarter.key === old.quarter.key && d.rows.length < old.rows.length * 0.6) {
      notes.push(`${d.name}: today's reading of ${d.quarter.label} has ${d.rows.length} meetings against ${old.rows.length} saved, so the saved set was kept`);
      continue;
    }
    out.set(d.name, d);
  }
  const newest = Math.max(0, ...[...out.values()].map((d) => d.quarter.key));
  const departments = [...out.values()].filter((d) => newest - d.quarter.key <= 4).sort((a, b) => a.name.localeCompare(b.name));
  return { departments, notes };
}

// The saved file: one line per meeting, so a day's changes are readable.
export function toFile({ generated, departments }) {
  const heads = departments.map((d) => ({ name: d.name, quarter: d.quarter, url: d.url }));
  const lines = departments.flatMap((d, i) => d.rows.map((r) => JSON.stringify([i, ...r])));
  return `{"generated":${JSON.stringify(generated)},\n"departments":${JSON.stringify(heads)},\n"meetings":[\n${lines.join(",\n")}\n]}\n`;
}

export const fromFile = (file) => file.departments.map((d, i) => ({ ...d, rows: file.meetings.filter((m) => m[0] === i).map((m) => m.slice(1)) }));

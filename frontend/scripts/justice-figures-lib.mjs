// Reads the Ministry of Justice and Home Office tables behind the Courts, police and prisons page. Pure functions over a sheet's rows, so they are tested without the network.
// Columns are found by their headings, never by position: the editions move them about, and a moved column must stop the build rather than put the wrong number on the page.

export const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const MONTH_NAME = MONTHS.map((m) => m[0].toUpperCase() + m.slice(1));

// A heading without its footnote markers, unit and line breaks: "Total officers\n(FTE)\n[note 3]" reads "total officers".
export const heading = (v) => String(v ?? "").replace(/\[[^\]]*\]/g, " ").replace(/\(fte\)/gi, " ").replace(/\s+/g, " ").trim().toLowerCase();

const whole = (v, what) => {
  if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(`${what}: expected a number, found ${JSON.stringify(v)}`);
  return Math.round(v);
};

// The row holding the column names, and where each wanted column is in it.
export function columns(rows, wanted, what) {
  for (let i = 0; i < rows.length; i += 1) {
    const cells = Array.from(rows[i] ?? [], heading);
    const at = Object.fromEntries(Object.entries(wanted).map(([k, names]) => [k, cells.findIndex((c) => names.includes(c))]));
    if (Object.values(at).every((n) => n >= 0)) return { row: i, at };
  }
  throw new Error(`${what}: the column headings were not found`);
}

// The quarterly rows (not the yearly totals) of a court table, oldest first.
function quarters(rows, wanted, what) {
  const { row, at } = columns(rows, { year: ["year"], quarter: ["quarter"], ...wanted }, what);
  const out = [];
  for (const r of rows.slice(row + 1)) {
    const q = /^Q([1-4])$/.exec(String(r?.[at.quarter] ?? "").trim());
    if (!q) continue;
    const item = { year: whole(r[at.year], what), q: Number(q[1]) };
    for (const k of Object.keys(wanted)) item[k] = whole(r[at[k]], `${what}, ${item.year} Q${item.q}, ${k}`);
    out.push(item);
  }
  if (out.length < 8) throw new Error(`${what}: only ${out.length} quarters found`);
  return out.sort((a, b) => a.year - b.year || a.q - b.q);
}

export const readCases = (rows, what) => quarters(rows, { receipts: ["all cases: receipts"], disposals: ["all cases: disposals"], open: ["all cases: open"] }, what);
export const readOpenByAge = (rows) => quarters(rows, { one: ["1 year to under 2 years"], two: ["2 years or more"] }, "Crown Court open cases by age").map((r) => ({ year: r.year, q: r.q, open: r.one + r.two }));

// The newest quarter beside the same quarter a year before, and whether the newest is the highest in the table.
export function lastAndYearBefore(series, key, what) {
  const last = series[series.length - 1];
  const before = series.find((r) => r.year === last.year - 1 && r.q === last.q);
  if (!before) throw new Error(`${what}: no figure for the same quarter a year before`);
  return { year: last.year, q: last.q, value: last[key], before: before[key], peak: series.every((r) => r[key] <= last[key]) };
}

const QUARTER_WORDS = ["January to March", "April to June", "July to September", "October to December"];
const QUARTER_END = [[31, 3], [30, 6], [30, 9], [31, 12]];
export const quarterName = (year, q) => `${QUARTER_WORDS[q - 1]} ${year}`;
export const quarterEndWords = (year, q) => `end of ${MONTH_NAME[QUARTER_END[q - 1][1] - 1]} ${year}`;

// A date as the tables write it ("31 March 2026", "30 Sept 2026", "31 March 2025 [note 10]", "2026-03-31"), or null.
export function readDate(v) {
  const s = String(v ?? "").replace(/\[[^\]]*\]/g, "").trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (iso) return { d: Number(iso[3]), m: Number(iso[2]), y: Number(iso[1]) };
  const words = /^(\d{1,2}) ([A-Za-z]+) (\d{4})$/.exec(s);
  if (!words) return null;
  const m = MONTHS.findIndex((n) => n.startsWith(words[2].toLowerCase().slice(0, 3)));
  return m < 0 ? null : { d: Number(words[1]), m: m + 1, y: Number(words[3]) };
}
export const dateWords = ({ d, m, y }) => `${d} ${MONTH_NAME[m - 1]} ${y}`;
const order = ({ d, m, y }) => y * 10000 + m * 100 + d;

const everyone = (r, at) => heading(r?.[at.sex]) === "male and female" && heading(r?.[at.type]) === "all custody types" && (at.age === undefined || heading(r?.[at.age]) === "all ages");

// The prison population table: one column for each month end. The newest, and the same day a year before.
export function readPrisonPopulation(rows) {
  const what = "Prison population";
  const { row, at } = columns(rows, { sex: ["sex"], age: ["age group"], type: ["custody type group"] }, what);
  const dates = Array.from(rows[row], readDate).map((date, i) => (date ? { date, i } : null)).filter(Boolean).sort((a, b) => order(a.date) - order(b.date));
  const total = rows.slice(row + 1).find((r) => everyone(r, at));
  if (!total || !dates.length) throw new Error(`${what}: the total row or the dates were not found`);
  const last = dates[dates.length - 1];
  const before = dates.find((x) => x.date.y === last.date.y - 1 && x.date.m === last.date.m);
  if (!before) throw new Error(`${what}: no column for the same month a year before`);
  return { date: last.date, value: whole(total[last.i], what), before: whole(total[before.i], what), beforeDate: before.date };
}

// First receptions: one column for each quarter ("Apr to June 2026").
export function readReceptions(rows) {
  const what = "Prison first receptions";
  const { row, at } = columns(rows, { sex: ["sex"], type: ["custody type group"] }, what);
  const quarterCols = Array.from(rows[row], (v, i) => {
    const m = /^([A-Za-z]+) to [A-Za-z]+ (\d{4})$/.exec(String(v ?? "").trim());
    const start = m ? MONTHS.findIndex((n) => n.startsWith(m[1].toLowerCase().slice(0, 3))) : -1;
    return start < 0 ? null : { year: Number(m[2]), q: Math.floor(start / 3) + 1, i };
  }).filter(Boolean).sort((a, b) => a.year - b.year || a.q - b.q);
  const total = rows.slice(row + 1).find((r) => everyone(r, at));
  if (!total || !quarterCols.length) throw new Error(`${what}: the total row or the quarters were not found`);
  const last = quarterCols[quarterCols.length - 1];
  const before = quarterCols.find((x) => x.year === last.year - 1 && x.q === last.q);
  if (!before) throw new Error(`${what}: no column for the same quarter a year before`);
  return { year: last.year, q: last.q, value: whole(total[last.i], what), before: whole(total[before.i], what) };
}

// The police workforce over time. The March release lists the whole workforce; the September one lists its three parts, which add up to it.
export function readWorkforce(book) {
  for (const rows of Object.values(book)) {
    if (/headcount/i.test(String(rows?.[0]?.[0] ?? ""))) continue;
    let found;
    try { found = columns(rows, { asAt: ["as at"], officers: ["total officers"], total: ["total police workforce"] }, "Police"); }
    catch {
      try { found = columns(rows, { asAt: ["as at"], officers: ["police officers"], staff: ["police staff and designated officers"], pcso: ["police community support officers"] }, "Police"); }
      catch { continue; }
    }
    const { row, at } = found;
    const series = [];
    for (const r of rows.slice(row + 1)) {
      const date = readDate(r?.[at.asAt]);
      if (!date || typeof r[at.officers] !== "number") continue;
      const workforce = at.total !== undefined ? r[at.total] : r[at.officers] + r[at.staff] + r[at.pcso];
      series.push({ date, officers: whole(r[at.officers], "Police officers"), workforce: whole(workforce, "Police workforce") });
    }
    if (series.length >= 15) return series.sort((a, b) => order(a.date) - order(b.date));
  }
  throw new Error("The police workforce time series was not found");
}

export function policeFigures(series) {
  const last = series[series.length - 1];
  const before = series.find((r) => r.date.y === last.date.y - 1 && r.date.m === last.date.m);
  if (!before) throw new Error("Police: no figure for the same date a year before");
  const peak = series.reduce((a, b) => (b.officers > a.officers ? b : a));
  return { date: last.date, officers: last.officers, workforce: last.workforce, workforceBefore: before.workforce, peak: peak.officers, peakDate: peak.date };
}

// The England and Wales total in a neighbourhood policing table (NHP1 is the March 2025 baseline, NHP3 the newest count).
export function readNeighbourhood(rows, what) {
  const { row, at } = columns(rows, { area: ["police force area"], total: ["total", "total (including those in training)"] }, what);
  const r = rows.slice(row + 1).find((x) => heading(x?.[at.area]) === "england and wales");
  if (!r) throw new Error(`${what}: no England and Wales row`);
  return whole(r[at.total], what);
}

// What a figure has to be to be believed: a sensible size, and not wildly different from the last edition. Returns the complaints (none means publish).
export const LIMITS = {
  "courts.crown": [40000, 200000, 0.3], "courts.mags": [150000, 900000, 0.3], "courts.crownLong": [5000, 90000, 0.4],
  "prisons.population": [60000, 130000, 0.15], "prisons.receptions": [5000, 40000, 0.45],
  "police.officers": [100000, 200000, 0.1], "police.workforce": [150000, 350000, 0.1], "police.neighbourhood": [10000, 50000, 0.5],
};
export function complaints(data, saved) {
  const out = [];
  for (const [path, [low, high, step]] of Object.entries(LIMITS)) {
    const [part, key] = path.split(".");
    const now = data[part]?.[key], was = saved?.[part]?.[key];
    if (!(now >= low && now <= high)) out.push(`${path} is ${now}, outside ${low} to ${high}`);
    else if (was && Math.abs(now - was) / was > step) out.push(`${path} moved from ${was} to ${now}, more than ${step * 100}% in one edition`);
  }
  for (const part of ["courts", "prisons", "police"]) {
    if (saved?.[part]?.order && data[part]?.order < saved[part].order) out.push(`${part}: the edition found is older than the one already on the site`);
  }
  return out;
}

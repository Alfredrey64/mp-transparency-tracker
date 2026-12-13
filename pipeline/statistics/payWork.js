// payWork.js
//
// Reads the two official sources behind the Pay and insecure work page (frontend/src/data/payWork.json):
//
//   The minimum wage: the rates tables on GOV.UK's "National Minimum Wage and National Living Wage rates" page (current rates, the next year's when it has been announced, and the
//   history back to April 2019). The age band the top rate applies to has changed (25 and over, then 23 and over, then 21 and over), so the rate for the oldest band is kept with
//   the band's own name.
//
//   Zero-hours contracts: the ONS workbook EMP17 (Labour Force Survey), tables 1 (the total), 2 (by age) and 6 (by industry). The workbook's column headings say "thousands" but
//   the figures are numbers of people (1,252,071, not 1,252): this is checked rather than trusted, by working out how many people in work the figures imply.
//
// Both readers throw when what they find does not look right, so a changed layout stops the update instead of publishing wrong figures; the old file stays.
// It has no network and no file access, so it can be tested.

const clean = (s) => String(s ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

// "£12.71" -> 12.71, "£8" -> 8, "£10 " -> 10.
export function pounds(text) {
  const m = /£\s*([\d,]+(?:\.\d+)?)/.exec(String(text ?? ""));
  return m ? Number(m[1].replace(/,/g, "")) : null;
}

// "April 2026" -> "2026-04"; "April 2025 to March 2026" -> "2025-04" (the month a rate starts).
export function rateStart(label) {
  const m = /^April\s+(\d{4})/i.exec(String(label ?? "").trim());
  return m ? `${m[1]}-04` : null;
}

// Every rates table on the page, as rows newest first: { label, from: "2026-04", bands: [{ band: "21 and over", rate: 12.71 }] }.
export function parseRates(html) {
  const rows = [];
  for (const table of String(html ?? "").matchAll(/<table[\s\S]*?<\/table>/gi)) {
    const lines = [...table[0].matchAll(/<tr[\s\S]*?<\/tr>/gi)].map((tr) => [...tr[0].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => clean(c[1])));
    const head = lines[0]?.slice(1) ?? [];
    for (const cells of lines.slice(1)) {
      const from = rateStart(cells[0]);
      if (!from) continue;
      const bands = head.map((band, i) => ({ band, rate: pounds(cells[i + 1]) })).filter((b) => b.band && b.rate !== null);
      if (bands.length) rows.push({ label: cells[0], from, bands });
    }
  }
  rows.sort((a, b) => b.from.localeCompare(a.from));
  if (rows.length < 8) throw new Error(`Only ${rows.length} minimum wage rows could be read; the page's layout may have changed.`);
  for (const r of rows) for (const b of r.bands) if (!(b.rate >= 3 && b.rate <= 30)) throw new Error(`The rate ${b.rate} for ${b.band} in ${r.label} does not look like an hourly rate.`);
  for (let i = 1; i < rows.length; i++) {
    if (rows[i - 1].bands[0].rate < rows[i].bands[0].rate) throw new Error(`The top rate fell between ${rows[i].label} and ${rows[i - 1].label}, which the page's tables should not show.`);
  }
  return rows;
}

const PERIOD = /^(Jan-Mar|Apr-Jun|Jul-Sep|Oct-Dec) (\d{4})$/;
const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

// The rows of a table that are quarters, with the row's cells.
function quarters(sheet) {
  return (sheet ?? []).map((cells) => (cells && PERIOD.test(String(cells[0] ?? "").trim()) ? { period: String(cells[0]).trim(), cells } : null)).filter(Boolean);
}

// The group heading above each pair of columns: { name, col } for every heading in the row (the figure is in col, the share or rate in col + 1).
function groups(sheet, rowIndex) {
  return (sheet?.[rowIndex] ?? []).map((v, col) => (col > 0 && typeof v === "string" && v.trim() ? { name: v.trim(), col } : null)).filter(Boolean);
}

// "J-M Information, finance, professional" -> "Information, finance, professional"; "R,S,T+H Transport, arts, other services" -> "Transport, arts, other services".
export const industryName = (s) => String(s).replace(/^[A-Z](?:[-,+][A-Z])*\s+/, "").replace(/\s+/g, " ").trim();

// "emp17nov2026.xlsx" -> "November 2026".
export function editionOf(fileName) {
  const months = { jan: "January", feb: "February", mar: "March", apr: "April", may: "May", jun: "June", jul: "July", aug: "August", sep: "September", oct: "October", nov: "November", dec: "December" };
  const m = /(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(\d{4})/i.exec(String(fileName ?? ""));
  return m ? `${months[m[1].toLowerCase()]} ${m[2]}` : null;
}

export function parseZeroHours(workbook, fileName) {
  const t1 = quarters(workbook?.["1"]);
  if (t1.length < 20) throw new Error("Table 1 of the zero-hours workbook has too few quarters.");
  const last = t1.at(-1);
  // The headings say "thousands" but the figures are people; if ONS ever corrects that, the figures would be under 20,000, and are scaled up.
  const scale = num(last.cells[1]) !== null && last.cells[1] < 20000 ? 1000 : 1;
  const people = (v) => (num(v) === null ? null : Math.round(v * scale));
  const pct = (v) => (num(v) === null ? null : Math.round(v * 100) / 100);
  const row = (cells, c) => ({ people: people(cells[c]), pct: pct(cells[c + 1]) });

  const trend = t1.filter((q) => /\d{4}$/.test(q.period) && Number(q.period.slice(-4)) >= 2013).map((q) => ({ period: q.period, ...row(q.cells, 1) })).filter((q) => q.people !== null && q.pct !== null);
  const latest = { period: last.period, ...row(last.cells, 1) };
  if (latest.people === null || latest.pct === null) throw new Error("The latest quarter of Table 1 has no figure.");
  const base = (latest.people / latest.pct) * 100;
  if (!(base > 25e6 && base < 40e6)) throw new Error(`The zero-hours figures imply ${Math.round(base)} people in work, which is not plausible, so the units may have changed.`);

  const t2 = quarters(workbook?.["2"]);
  const t2Last = t2.at(-1);
  if (!t2Last || t2Last.period !== latest.period) throw new Error(`Table 2 ends at ${t2Last?.period ?? "nothing"}, not at ${latest.period}.`);
  const age = groups(workbook["2"], 2).filter((g) => !/^all ages/i.test(g.name)).map((g) => ({ name: g.name, ...row(t2Last.cells, g.col) })).filter((g) => g.people !== null && g.pct !== null);
  if (age.length < 4) throw new Error("Table 2 has fewer than four age groups.");
  const ageSum = age.reduce((n, g) => n + g.people, 0);
  if (Math.abs(ageSum - latest.people) > latest.people * 0.03) throw new Error(`The age groups add up to ${ageSum}, not ${latest.people}.`);

  const t6 = quarters(workbook?.["6"]);
  const t6Last = t6.at(-1);
  if (!t6Last || t6Last.period !== latest.period) throw new Error(`Table 6 ends at ${t6Last?.period ?? "nothing"}, not at ${latest.period}.`);
  const industry = groups(workbook["6"], 2).filter((g) => !/^total/i.test(g.name)).map((g) => { const r = row(t6Last.cells, g.col); return { name: industryName(g.name), people: r.people, share: r.pct }; }).filter((g) => g.people !== null && g.share !== null);
  if (industry.length < 6) throw new Error("Table 6 has fewer than six industries.");
  const industrySum = industry.reduce((n, g) => n + g.people, 0);
  if (Math.abs(industrySum - latest.people) > latest.people * 0.03) throw new Error(`The industries add up to ${industrySum}, not ${latest.people}.`);
  industry.sort((a, b) => b.people - a.people);

  return { edition: editionOf(fileName), file: fileName ?? null, latest, trend, age, industry };
}

// What the percentage means differs by table: in the total and age tables it is the share of that group's workers on zero-hours contracts ("pct"); in the industry table
// it is the industry's share of all zero-hours workers ("share"), because the workbook does not give the rate within each industry.

// The saved file.
export function buildFile({ rates, zeroHours, ratesPage, zeroHoursPage, fetchedAt }) {
  return { fetchedAt, minimumWage: { rows: rates, url: ratesPage.url, updated: ratesPage.updated }, zeroHours: { ...zeroHours, url: zeroHoursPage.url } };
}

// mpCosts.js
//
// What MPs spent in a financial year against their budgets, from IPSA's "Total spend" files (theipsa.org.uk/mp-staffing-business-costs/annual-publications): one row per MP who held a
// seat during the year, with what they spent on staffing, the constituency office, work accommodation, travel and subsistence, other costs and (after a general election) winding up.
// The file is IPSA's own and is rebuilt here each week, so a new year appears when IPSA publishes it. Pure functions, no network, so they can be tested.

import { parseCsv } from "../constituencies/councils.js";

// "£281,864.44" -> 281864.44; "N/A" or blank -> 0.
export const pounds = (v) => {
  const n = Number(String(v ?? "").replace(/[£,\s]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

const COLUMNS = {
  staffing: /^Staffing spend$/i,
  office: /^Office spend$/i,
  accommodation: /^Accommodation spend$/i,
  travel: /^Travel and subsistence/i,
  other: /^Other costs/i,
  windingUp: /^Winding-up spend$/i,
};

const median = (values) => {
  const v = [...values].sort((a, b) => a - b);
  if (!v.length) return null;
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
};

const round = (v) => Math.round(v);

// "25_26" -> "2025-26".
export const yearLabel = (code) => {
  const m = /^(\d{2})_(\d{2})$/.exec(code);
  return m ? `20${m[1]}-${m[2]}` : code;
};

// The year codes a publications page links to, newest first: "/api/download?type=totalSpend&amp;year=25_26" -> ["25_26", ...].
export function yearCodes(html) {
  const found = new Set();
  for (const m of String(html ?? "").matchAll(/type=totalSpend(?:&amp;|&)year=(\d{2}_\d{2})/g)) found.add(m[1]);
  return [...found].sort().reverse();
}

// One year's file -> totals and the middle MP's total, or null when it is not IPSA's table.
export function summariseYear(csvText, code) {
  const rows = parseCsv(csvText);
  const head = (rows[0] ?? []).map((h) => String(h).replace(/[﻿]/g, "").trim());
  const col = Object.fromEntries(Object.entries(COLUMNS).map(([k, re]) => [k, head.findIndex((h) => re.test(h))]));
  if (Object.values(col).some((i) => i < 0)) return null;
  const body = rows.slice(1).filter((r) => r.length >= head.length - 1 && String(r[0]).trim());
  if (body.length < 100) return null;
  const totals = Object.fromEntries(Object.keys(COLUMNS).map((k) => [k, 0]));
  const perMp = [];
  for (const r of body) {
    let sum = 0;
    for (const k of Object.keys(COLUMNS)) {
      const v = pounds(r[col[k]]);
      totals[k] += v;
      sum += v;
    }
    perMp.push(sum);
  }
  const total = Object.values(totals).reduce((a, b) => a + b, 0);
  return { year: yearLabel(code), code, mps: body.length, ...Object.fromEntries(Object.entries(totals).map(([k, v]) => [k, round(v)])), total: round(total), medianPerMp: round(median(perMp)) };
}

import { describe, it, expect } from "vitest";
import { pounds, rateStart, parseRates, parseZeroHours, industryName, editionOf, buildFile } from "./payWork.js";

const table = (head, rows) =>
  `<table><thead><tr><td></td>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows
    .map(([label, ...cells]) => `<tr><th scope="row">${label}</th>${cells.map((c) => `<td>${c}</td>`).join("")}</tr>`)
    .join("")}</tbody></table>`;

const ratesHtml = [
  table(["21 and over", "18 to 20"], [["April 2026", "£12.71", "£10.85"], ["April 2027", "£13.21", "£11.27"]]),
  table(["21 and over", "18 to 20"], [["April 2025 to March 2026", "£12.21", "£10 "], ["April 2024 to March 2025", "£11.44", "£8.60"]]),
  table(["23 and over", "18 to 20"], [["April 2023 to March 2024", "£10.42", "£7.49"], ["April 2022 to March 2023", "£9.50", "£6.83"], ["April 2021 to March 2022", "£8.91", "£6.56"]]),
  table(["25 and over", "18 to 20"], [["April 2020 to March 2021", "£8.72", "£6.45"], ["April 2019 to March 2020", "£8.21", "£6.15"]]),
].join("<h3>x</h3>");

describe("minimum wage rates", () => {
  it("reads pounds and start months", () => {
    expect(pounds("£12.71")).toBe(12.71);
    expect(pounds("£8")).toBe(8);
    expect(pounds("£10 ")).toBe(10);
    expect(pounds("n/a")).toBeNull();
    expect(rateStart("April 2025 to March 2026")).toBe("2025-04");
    expect(rateStart("Rates")).toBeNull();
  });

  it("reads every table, newest first, keeping each row's own age band names", () => {
    const rows = parseRates(ratesHtml);
    expect(rows.map((r) => r.from)).toEqual(["2027-04", "2026-04", "2025-04", "2024-04", "2023-04", "2022-04", "2021-04", "2020-04", "2019-04"]);
    expect(rows[0].bands[0]).toEqual({ band: "21 and over", rate: 13.21 });
    expect(rows[4].bands[0]).toEqual({ band: "23 and over", rate: 10.42 });
    expect(rows.at(-1).bands[0]).toEqual({ band: "25 and over", rate: 8.21 });
  });

  it("refuses a page that no longer has the tables, or rates that make no sense", () => {
    expect(() => parseRates("<p>nothing</p>")).toThrow(/layout may have changed/);
    expect(() => parseRates(ratesHtml.replace("£13.21", "£1321"))).toThrow(/does not look like an hourly rate/);
    expect(() => parseRates(ratesHtml.replace("£12.21", "£14.50"))).toThrow(/top rate fell/);
  });
});

// A small workbook with the same shape as ONS's EMP17 (columns: label, figure, percentage, ...).
function workbook({ scale = 1, breakAges = false } = {}) {
  const periods = [];
  for (let y = 2012; y <= 2026; y++) for (const q of ["Jan-Mar", "Apr-Jun", "Jul-Sep", "Oct-Dec"]) periods.push(`${q} ${y}`);
  const last = periods.indexOf("Jul-Sep 2026");
  const used = periods.slice(0, last + 1);
  const total = (i) => (1_000_000 + i * 2000) * scale;
  const pctOf = (n) => Math.round((n / scale / 32_000_000) * 10000) / 100;
  const t1 = [["Table 1"], [], [null, null, "UK"], [null, "In employment (thousands)", "Percentage"], ...used.map((p, i) => [p, total(i), pctOf(total(i))])];
  const ageSplit = (n) => [0.4, 0.15, 0.17, 0.18, 0.1].map((f) => n * f);
  const t2 = [["Table 2"], [], [null, "All ages (16+)", null, null, "16-24", null, null, "25-34", null, null, "35-49", null, null, "50-64", null, null, "65+"], [null, "figure", "pct"],
    ...used.map((p, i) => {
      const n = total(i);
      const parts = ageSplit(n);
      return [p, n, 3.1, null, parts[0], 13, null, parts[1], 2, null, parts[2], 2, null, parts[3], 2, null, parts[4] * (breakAges ? 0.5 : 1), 5];
    })];
  const indSplit = (n) => [0.05, 0.03, 0.1, 0.3, 0.05, 0.07, 0.02, 0.08, 0.15, 0.15].map((f) => n * f);
  const names = ["A-E Production, including agriculture", "F Construction", "G Wholesale and retail", "I Accommodation and food ", "J-M Information, finance, professional", "N Admin and support services", "O Public admin", "P Education", "Q Health and social work ", "R,S,T+H Transport, arts, other services"];
  const head = [null];
  for (const n of names) head.push(n, null, null);
  head.push("Total (1)");
  const t6 = [["Table 6"], [], head, [null, "figure", "share"],
    ...used.map((p, i) => {
      const n = total(i);
      const row = [p];
      for (const v of indSplit(n)) row.push(v, (v / n) * 100, null);
      row.push(n, 100);
      return row;
    })];
  return { 1: t1, 2: t2, 6: t6 };
}

describe("zero-hours workbook", () => {
  it("reads the latest quarter, the trend, the age groups and the industries", () => {
    const z = parseZeroHours(workbook(), "emp17nov2026.xlsx");
    expect(z.edition).toBe("November 2026");
    expect(z.latest.period).toBe("Jul-Sep 2026");
    expect(z.latest.people).toBeGreaterThan(1_000_000);
    expect(z.trend[0].period).toMatch(/2013$/);
    expect(z.age.map((a) => a.name)).toEqual(["16-24", "25-34", "35-49", "50-64", "65+"]);
    expect(z.industry[0].name).toBe("Accommodation and food");
    expect(z.industry.map((i) => i.name)).toContain("Transport, arts, other services");
    expect(z.industry.some((i) => /total/i.test(i.name))).toBe(false);
    expect(z.industry[0].share).toBeCloseTo(30, 0);
  });

  it("scales up figures if ONS ever really publishes thousands", () => {
    const z = parseZeroHours(workbook({ scale: 0.001 }), "emp17nov2026.xlsx");
    expect(z.latest.people).toBeGreaterThan(1_000_000);
  });

  it("refuses a workbook whose parts do not agree", () => {
    expect(() => parseZeroHours(workbook({ breakAges: true }), "x")).toThrow(/age groups add up/);
    const wb = workbook();
    wb["2"] = wb["2"].slice(0, -1);
    expect(() => parseZeroHours(wb, "x")).toThrow(/Table 2 ends at/);
    expect(() => parseZeroHours({}, "x")).toThrow(/too few quarters/);
  });
});

describe("small helpers", () => {
  it("tidies industry names and edition labels", () => {
    expect(industryName("J-M Information, finance, professional")).toBe("Information, finance, professional");
    expect(industryName("R,S,T+H Transport, arts, other services")).toBe("Transport, arts, other services");
    expect(industryName("Q Health and social work ")).toBe("Health and social work");
    expect(editionOf("emp17nov2026.xlsx")).toBe("November 2026");
    expect(editionOf("emp17.xlsx")).toBeNull();
  });

  it("puts the file together", () => {
    const f = buildFile({ rates: [1], zeroHours: { a: 1 }, ratesPage: { url: "u", updated: "d" }, zeroHoursPage: { url: "z" }, fetchedAt: "t" });
    expect(f).toEqual({ fetchedAt: "t", minimumWage: { rows: [1], url: "u", updated: "d" }, zeroHours: { a: 1, url: "z" } });
  });
});

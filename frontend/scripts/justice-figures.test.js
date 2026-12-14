// @vitest-environment node
import { describe, expect, it } from "vitest";
import { readCases, readOpenByAge, lastAndYearBefore, readDate, readPrisonPopulation, readReceptions, readWorkforce, policeFigures, readNeighbourhood, complaints } from "./justice-figures-lib.mjs";
import { editionOrder } from "./build-justice-figures.mjs";
import { courtsWords, prisonWords, policeWords, checkedOn, JUSTICE } from "../src/data/justiceFigures.js";

// Small copies of the shapes the real tables have.
const caseRows = [["Table C1"], ["Year", "Quarter", "All cases: Receipts", "All cases: disposals", "All cases: open"],
  [2024, "All", 1, 1, 99999], ...[2025, 2026].flatMap((y) => [1, 2, 3, 4].map((q) => [y, `Q${q}`, 30000, 29000, 70000 + (y - 2025) * 4000 + q * 1000]))];

describe("court tables", () => {
  it("reads the quarters, not the yearly totals, and compares with the same quarter a year before", () => {
    const series = readCases(caseRows, "Crown");
    expect(series).toHaveLength(8);
    expect(lastAndYearBefore(series, "open", "Crown")).toMatchObject({ year: 2026, q: 4, value: 78000, before: 74000, peak: true });
  });
  it("adds the two columns of cases open a year or more", () => {
    const rows = [["Year", "Quarter", "1 year to under 2 years", "2 years or more"], ...[2025, 2026].flatMap((y) => [1, 2, 3, 4].map((q) => [y, `Q${q}`, 100 * q, 7]))];
    expect(readOpenByAge(rows).at(-1).open).toBe(407);
  });
  it("stops, rather than reading the wrong column, when a heading changes or a figure is missing", () => {
    expect(() => readCases(caseRows.map((r, i) => (i === 1 ? ["Year", "Quarter", "Receipts", "Disposals", "Open"] : r)), "Crown")).toThrow(/headings/);
    expect(() => readCases([...caseRows, [2027, "Q1", 1, 1, "[x]"]], "Crown")).toThrow(/expected a number/);
  });
});

describe("prison and police tables", () => {
  it("reads the newest month and the same month a year before", () => {
    const rows = [["Sex", "Age group", "Custody type group", "30 Sept 2025", "30 June 2026", "30 Sept 2026", "Percentage change"],
      ["Male and female", "All ages", "All custody types", 87465, 85858, 87712, 0.003], ["Male", "All ages", "All custody types", 1, 2, 3, 0]];
    expect(readPrisonPopulation(rows)).toMatchObject({ value: 87712, before: 87465, date: { d: 30, m: 9, y: 2026 } });
  });
  it("reads first receptions by quarter", () => {
    const rows = [["Sex", "Custody type group", "Apr to June 2025", "Jan to Mar 2026", "Apr to June 2026", "Percentage change between Apr to June 2025 and Apr to June 2026"], ["Male and female", "All custody types", 18912, 17945, 15353, -0.19]];
    expect(readReceptions(rows)).toEqual({ year: 2026, q: 2, value: 15353, before: 18912 });
  });
  const dates = Array.from({ length: 16 }, (_, i) => `31 March ${2011 + i}`);
  it("reads the March release, with its own total, and the September one, where the parts are added up", () => {
    const march = { H3: [["Table H3"], ["As at", "Total police workforce \n(FTE)\n[note 1]", "Total officers\n(FTE)"], ...dates.map((d, i) => [d, 200000 + i, i === 13 ? 150000 : 140000 + i])] };
    expect(policeFigures(readWorkforce(march))).toMatchObject({ officers: 140015, peak: 150000, peakDate: { y: 2024 }, workforce: 200015, workforceBefore: 200014 });
    const sept = { T10: [["Table 10 (headcount)"], ["As at", "Police Officers", "Police Staff and Designated Officers", "Police Community Support Officers"]],
      T4: [["Table 4: (FTE)"], ["As at", "Police Officers", "Police Staff and Designated Officers", "Police Community Support Officers"], ...dates.map((d) => [d.replace("31 March", "30 September"), 100, 20, 3])] };
    expect(readWorkforce(sept).at(-1).workforce).toBe(123);
  });
  it("takes the England and Wales total for neighbourhood policing", () => {
    const rows = [["PFA code [Note 6]", "Police Force Area", "Police officers", "PCSOs", "Total\n(FTE)"], ["E1", "England", 1, 2, 3], ["K04", "England and Wales", 1, 2, 17174.9]];
    expect(readNeighbourhood(rows, "Baseline")).toBe(17175);
  });
  it("reads every way the tables write a date", () => {
    for (const s of ["31 March 2025 [note 10]", "2025-03-31", "31 Mar 2025"]) expect(readDate(s)).toEqual({ d: 31, m: 3, y: 2025 });
    expect(readDate("Contents")).toBeNull();
  });
});

describe("choosing and checking an edition", () => {
  it("orders editions by the period they cover and ignores other documents", () => {
    expect(editionOrder.courts("Criminal court statistics quarterly: July to September 2026")).toBeGreaterThan(editionOrder.courts("Criminal court statistics quarterly: April to June 2026"));
    expect(editionOrder.police("Police workforce, England and Wales: 31 March 2026")).toBe(202603);
    expect(editionOrder.police("Neighbourhood Policing Programme, as at 28 February 2026")).toBeNull();
  });
  const good = { courts: { order: 202609, crown: 83055, mags: 385502, crownLong: 24334 }, prisons: { order: 202606, population: 87712, receptions: 15353 }, police: { order: 202603, officers: 145886, workforce: 234441, neighbourhood: 20989 } };
  it("publishes figures that make sense, and refuses ones that do not", () => {
    expect(complaints(good, good)).toEqual([]);
    expect(complaints({ ...good, courts: { ...good.courts, crown: 830 } }, good)[0]).toMatch(/courts.crown/);
    expect(complaints({ ...good, prisons: { ...good.prisons, population: 110000 } }, good)[0]).toMatch(/more than 15%/);
    expect(complaints({ ...good, police: { ...good.police, order: 202509 } }, good)).toEqual(["police: the edition found is older than the one already on the site"]);
  });
});

describe("the words that go with the figures", () => {
  const courts = { period: "July to September 2026", asAt: "end of September 2026", beforeAsAt: "end of September 2025", crown: 83055, crownBefore: 79919, crownPeak: true, mags: 385502, magsBefore: 359709, magsPeak: true, crownLong: 24334, crownLongBefore: 20564, crownLongPeak: true, crownInExceedsOut: true, magsInExceedsOut: true };
  it("calls it a record only while it is one", () => {
    expect(courtsWords(courts)).toMatchObject({ title: "Courts: a record queue", longNote: "A series peak, 18% higher than a year earlier.", cardNote: "Open in the Crown Court at the end of September 2026, the highest on record, up 4% on a year earlier." });
    const falling = courtsWords({ ...courts, crown: 70000, mags: 300000, crownPeak: false, magsPeak: false, crownLong: 18000, crownLongPeak: false, crownInExceedsOut: false, magsInExceedsOut: false });
    expect(falling.title).not.toMatch(/record/);
    expect(falling.cardNote).not.toMatch(/record|up /);
    expect(falling.duoNote).not.toMatch(/highest/);
    expect(falling.queueLabel).toMatch(/^Change/);
    expect(falling.longNote).toBe("12% lower than a year earlier.");
    expect(falling.flow).toBeNull();
    expect(falling.lede).not.toMatch(/rising/);
  });
  it("says higher, lower or about the same for the prisons, as the numbers do", () => {
    const p = { asAt: "30 September 2026", beforeAsAt: "30 September 2025", population: 87712, populationBefore: 87465, receptions: 15353, receptionsBefore: 18912, receptionsPeriod: "April to June 2026" };
    expect(prisonWords(p)).toMatchObject({ lede: "The count of prisoners at the end of September 2026 was about the same as a year before.", change: "about the same as a year earlier", receptionsNote: "A 19% fall on the same period in 2025." });
    expect(prisonWords({ ...p, population: 85000 }).note).toBe("In England and Wales. Down 3% on the same date in 2025.");
    expect(prisonWords({ ...p, population: 90000 }).lede).toMatch(/higher than/);
  });
  it("does not call officer numbers slightly below a peak they are at or far under", () => {
    const po = { officers: 145886, peak: 147745, workforce: 234441, workforceBefore: 235773, neighbourhood: 20989, neighbourhoodBefore: 17175, baselineAsAt: "March 2025" };
    expect(policeWords(po).workforceNote).toMatch(/Down 0\.6% on the year/);
    expect(policeWords(po).note).toMatch(/1\.3% below the peak.*grown 22\.2%/);
    expect(policeWords({ ...po, officers: 147745 }).lede).toMatch(/at its highest/);
    expect(policeWords({ ...po, officers: 130000 }).lede).toMatch(/is below its peak/);
  });
  it("dates the page by the later of the wording check and the figures read", () => {
    expect(checkedOn("14 December 2026", "2026-12-14")).toBe("14 December 2026");
    expect(checkedOn("14 December 2026", "2027-01-28")).toBe("28 January 2027");
    expect(checkedOn("14 December 2026", "2026-11-01")).toBe("14 December 2026");
  });
  it("has every figure and source the page shows in the saved file", () => {
    for (const part of [JUSTICE.courts, JUSTICE.prisons, JUSTICE.police]) expect(part.source.url).toMatch(/^https:\/\/www\.gov\.uk\/government\/statistics\//);
    for (const n of [JUSTICE.courts.crown, JUSTICE.courts.mags, JUSTICE.courts.crownLong, JUSTICE.prisons.population, JUSTICE.prisons.receptions, JUSTICE.police.officers, JUSTICE.police.neighbourhood]) expect(Number.isInteger(n)).toBe(true);
  });
});

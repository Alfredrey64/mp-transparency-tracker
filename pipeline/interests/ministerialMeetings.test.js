import { describe, it, expect } from "vitest";
import { decodeCsv, fromFile, mergeDepartments, ministerName, parseDate, quarter, quarterOf, readMeetings, readWell, toFile, wantedAttachment, wantedPublication, yearOf, publicationKey, filesByQuarter, spanOf, quarterOfName } from "./ministerialMeetings.js";

const Q2 = quarter(2026, 1);
const HEAD = ["Minister", "Date", "Name of Individual or Organisation", "Purpose of Meeting"];

describe("quarterOf", () => {
  it("reads the ways departments write a quarter", () => {
    for (const title of ["DBT meetings, April to June 2026", "DCMS ministerial meetings, 1 April to 30 June 2026", "MOJ's ministerial meetings, April 2026 to June 2026"]) expect(quarterOf(title)).toEqual(Q2);
    expect(Q2).toMatchObject({ label: "April to June 2026", from: "2026-04-01", to: "2026-06-30" });
    expect(quarterOf("WO meetings April to September 2026")).toBeNull();
    expect(quarterOf("Meetings 2026")).toBeNull();
  });
});

describe("what counts as a ministers' return", () => {
  it("leaves out officials and special advisers", () => {
    expect(wantedPublication("UKEF ministers' meetings and overseas travel: July to September 2026")).toBe(true);
    expect(wantedPublication("UKEF senior officials' travel, hospitality and Permanent Secretary meetings: July to September 2026")).toBe(false);
    expect(wantedPublication("HMRC officials' meetings with tobacco stakeholders, April to June 2026")).toBe(false);
    expect(wantedPublication("UKEF special advisers' gifts, hospitality and meetings: July to September 2026")).toBe(false);
  });
  it("takes meetings files that can be read, not travel files", () => {
    expect(wantedAttachment({ title: "DBT ministerial meetings", content_type: "text/csv" })).toBe("csv");
    expect(wantedAttachment({ title: "HMT ministerial meetings", content_type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })).toBe("xlsx");
    expect(wantedAttachment({ title: "DBT ministerial travel", content_type: "text/csv" })).toBeNull();
    expect(wantedAttachment({ title: "DBT ministerial meetings", content_type: "application/pdf" })).toBeNull();
  });
});

describe("parseDate", () => {
  it("reads the ways dates are typed, and spreadsheet day numbers", () => {
    for (const d of ["2026-04-13", "13/04/2026", "13/4/26", "13-Apr-26", "13 April 2026", 46125]) expect(parseDate(d), String(d)).toBe("2026-04-13");
    for (const d of ["31/02/2026", "April 2026", "", "TBC", 12]) expect(parseDate(d), String(d)).toBeNull();
  });
});

describe("readMeetings", () => {
  it("finds the header below a title, tidies names and skips blank and nil lines", () => {
    const read = readMeetings([
      ["Ministers' meetings, April to June 2026"],
      HEAD,
      ["Rt Hon Ann Smith MP", "13/04/2026", "Acme  Ltd", "To discuss\nwidgets"],
      ["Rt Hon Ann Smith MP", "13/04/2026", "Acme Ltd", "To discuss widgets"],
      ["", "", "", ""],
      ["Bo Jones", "", "Nil return", ""],
    ], Q2);
    expect(read).toEqual({ rows: [["Ann Smith", "2026-04-13", "Acme Ltd", "To discuss widgets"]], rejected: 0 });
  });

  it("counts a line it cannot place, including a date outside the quarter", () => {
    const read = readMeetings([HEAD, ["Ann Smith", "13/04/2025", "Acme", "x"], ["", "13/04/2026", "Acme", "x"]], Q2);
    expect(read).toEqual({ rows: [], rejected: 2 });
    expect(readWell(read)).toBe(false);
  });

  it("is not fooled by a travel table filed as meetings", () => {
    expect(readMeetings([["Minister", "Start Date", "End Date", "Destination", "Purpose of Trip"]], Q2)).toBeNull();
  });

  it("reads both encodings departments use", () => {
    expect(decodeCsv(Buffer.from("Ministers’", "utf8"))).toBe("Ministers’");
    expect(decodeCsv(Buffer.from([0x4d, 0x92, 0x73]))).toBe("M’s");
    expect(ministerName("The Right Honourable Sir A Smith KCB KC MP")).toBe("Sir A Smith");
    expect(ministerName("Lucy Rigby (CST)")).toBe("Lucy Rigby");
    expect(ministerName("Kanishka Nayaran")).toBe("Kanishka Narayan");
  });
});

describe("mergeDepartments", () => {
  const dept = (name, q, n) => ({ name, quarter: q, url: "u", rows: Array.from({ length: n }, (_, i) => ["M", "2026-04-01", `Org ${i}`, "p"]) });
  const names = (r) => r.departments.map((d) => `${d.name} ${d.quarter.label} ${d.rows.length}`);

  it("takes a newer quarter, and keeps what it has when today's reading is missing or older", () => {
    const out = mergeDepartments([dept("A", quarter(2026, 0), 50), dept("B", Q2, 20), dept("C", Q2, 5)], [dept("A", Q2, 10), dept("B", quarter(2026, 0), 40)]);
    expect(names(out)).toEqual(["A April to June 2026 10", "B April to June 2026 20", "C April to June 2026 5"]);
  });

  it("keeps the saved set when the same quarter has shrunk a lot, and says so", () => {
    const out = mergeDepartments([dept("A", Q2, 100)], [dept("A", Q2, 30)]);
    expect(names(out)).toEqual(["A April to June 2026 100"]);
    expect(out.notes[0]).toContain("30 meetings against 100");
    expect(mergeDepartments([dept("A", Q2, 100)], [dept("A", Q2, 95)]).departments[0].rows).toHaveLength(95);
  });

  it("drops a department that has published nothing for over a year", () => {
    expect(names(mergeDepartments([dept("Gone", quarter(2025, 0), 5)], [dept("A", Q2, 1)]))).toEqual(["A April to June 2026 1"]);
  });

  it("survives being saved and read back", () => {
    const departments = [dept("A", Q2, 2), dept("B", Q2, 1)];
    expect(fromFile(JSON.parse(toFile({ generated: "2026-12-15", departments })))).toEqual(departments);
  });
});

describe("a year kept on one page", () => {
  it("is recognised by its title, and counts as that year's last quarter", () => {
    expect(yearOf("MOD: ministerial overseas travel and meetings, January to December 2026")).toBe(2026);
    expect(yearOf("DWP's ministerial meetings, January to March 2026")).toBeNull();
    expect(publicationKey("MOD: ministerial overseas travel and meetings, January to December 2026")).toBe(2026 * 4 + 3);
    expect(publicationKey("DfT ministerial external meetings, April to June 2026")).toBe(2026 * 4 + 1);
    expect(publicationKey("Something else")).toBeNull();
  });

  it("is wanted when it is about ministers, and not when it is about officials or special advisers", () => {
    expect(wantedPublication("MOD: ministerial overseas travel and meetings, January to December 2026")).toBe(true);
    expect(wantedPublication("MOD: senior officials' business expenses, hospitality and meetings, January to December 2026")).toBe(false);
    expect(wantedPublication("MOD: special advisers' gifts, hospitality and meetings, January to December 2026")).toBe(false);
  });

  it("is split into quarters by each file's own title, and an ordinary page is left whole", () => {
    const q1 = { a: { title: "MOD's ministerial meetings, January to March 2026" }, kind: "csv" };
    const q2 = { a: { title: "MOD's ministerial meetings, April to June 2026" }, kind: "csv" };
    const loose = { a: { title: "MOD's ministerial meetings" }, kind: "csv" };
    const split = filesByQuarter("MOD: ministerial overseas travel and meetings, January to December 2026", [q1, q2, loose]);
    expect(split.map((g) => [g.period.label, g.files.length])).toEqual([["January to March 2026", 1], ["April to June 2026", 1]]);
    expect(filesByQuarter("DfT ministerial external meetings, April to June 2026", [loose, q1]).map((g) => [g.period.label, g.files.length])).toEqual([["April to June 2026", 2]]);
    expect(filesByQuarter("Annual report 2026", [q1])).toEqual([]);
  });
});

describe("several quarters kept on one page", () => {
  const AGO = "Attorney General's Office: transparency data - October 2025 to June 2026";
  const file = { a: { title: "Ministers Overseas Travel Meetings transparency data", url: "https://assets.publishing.service.gov.uk/media/abc/Annex_1_-_Q2_2026_Ministers_Overseas_Travel__Meetings_Transparency.xlsx" }, kind: "xlsx" };

  it("is recognised as a span, and counts as its last quarter", () => {
    expect(spanOf(AGO)).toEqual({ first: 2025 * 4 + 3, last: 2026 * 4 + 1 });
    expect(spanOf("DfT ministerial external meetings, April to June 2026")).toBeNull();
    expect(spanOf("MOD: ministerial overseas travel and meetings, January to December 2026")).toBeNull();
    expect(publicationKey(AGO)).toBe(2026 * 4 + 1);
  });

  it("is wanted for a transparency return, and still not for officials or special advisers", () => {
    expect(wantedPublication(AGO)).toBe(true);
    expect(wantedPublication("Attorney General's Office: special advisers' transparency data - October 2025 to June 2026")).toBe(false);
    expect(wantedPublication("Workforce Management Information 2026-27: AGO, GLD, HMCPSI, CPS")).toBe(false);
  });

  it("reads the quarter a file names for itself", () => {
    expect(quarterOfName(file.a.url)?.label).toBe("April to June 2026");
    expect(quarterOfName("Q1 2026-27 return.xlsx")).toBeNull();
    expect(quarterOfName("Quarterly return.xlsx")).toBeNull();
  });

  it("is split by the quarter each file's name gives, leaving out files that name none", () => {
    const loose = { a: { title: "Ministers meetings", url: "https://x/y/return.xlsx" }, kind: "xlsx" };
    expect(filesByQuarter(AGO, [file, loose]).map((g) => [g.period.label, g.files.length])).toEqual([["April to June 2026", 1]]);
  });
});

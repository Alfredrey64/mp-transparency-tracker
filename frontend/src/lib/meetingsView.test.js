import { describe, it, expect } from "vitest";
import { monthLabel, dayParts, shortDepartment, splitAttendees, tally, meetingsFrom, mainQuarter, longDate } from "./meetingsView";

describe("meetingsView", () => {
  it("formats months and days from an ISO date", () => {
    expect(monthLabel("2026-01-08")).toBe("January 2026");
    expect(dayParts("2026-01-08")).toEqual({ day: "8", weekday: "Thu" });
  });

  it("shortens department names", () => {
    expect(shortDepartment("Department for Work and Pensions")).toBe("Work and Pensions");
    expect(shortDepartment("Department for Business and Trade")).toBe("Business and Trade");
    expect(shortDepartment("Ministry of Justice")).toBe("Justice");
    expect(shortDepartment("HM Treasury")).toBe("HM Treasury");
    expect(shortDepartment("Foreign, Commonwealth & Development Office")).toBe("Foreign Office");
  });

  it("keeps a short attendee list whole and folds a long one", () => {
    expect(splitAttendees("Tony Blair")).toEqual({ shown: ["Tony Blair"], rest: [], total: 1 });
    expect(splitAttendees("A, B, C, D").rest).toEqual([]);
    const long = splitAttendees("A, B, C, D, E, F");
    expect(long.shown).toEqual(["A", "B", "C"]);
    expect(long.rest).toEqual(["D", "E", "F"]);
    expect(long.total).toBe(6);
  });

  it("tallies most first", () => {
    expect(tally([{ m: "x" }, { m: "y" }, { m: "y" }], (i) => i.m)).toEqual([["y", 2], ["x", 1]]);
  });
});

describe("the collected file", () => {
  const q = (key, label) => ({ key, label });
  const departments = [{ name: "A", url: "a", quarter: q(2, "April to June 2026") }, { name: "B", url: "b", quarter: q(2, "April to June 2026") }, { name: "C", url: "c", quarter: q(1, "January to March 2026") }];

  it("becomes meetings, newest first, each with its department and return", () => {
    const out = meetingsFrom({ departments, meetings: [[2, "M", "2026-01-05", "X", "p"], [0, "N", "2026-05-01", "Y", "q"]] });
    expect(out.map((m) => [m.date, m.department, m.url])).toEqual([["2026-05-01", "A", "a"], ["2026-01-05", "C", "c"]]);
  });

  it("says which quarter most departments are at, and who is behind", () => {
    expect(mainQuarter(departments)).toEqual({ label: "April to June 2026", older: [departments[2]] });
    expect(mainQuarter([])).toBeNull();
    expect(longDate("2026-12-05")).toBe("5 December 2026");
  });
});

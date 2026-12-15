import { describe, it, expect } from "vitest";
import { quarter } from "./ministerialMeetings.js";
import { fromTravelFile, mergeTravel, money, readTravel, readTripsWell, toTravelFile, transportKind, wantedTravelAttachment } from "./ministerialTravel.js";

const Q2 = quarter(2026, 1);
const HEAD = ["Minister", "Start Date", "End Date", "Destination", "Purpose of Trip", "Mode(s) of Transport", "Number of officials who accompanied the minister if non-scheduled flight was taken", "Accompanied by spouse/ partner at public expense", "Subtotal of all travel costs", "Subtotal of associated costs", "Total Cost (£)"];

describe("money", () => {
  it("reads the ways a cost is typed", () => {
    expect(money("£1,140.00")).toBe(1140);
    expect(money("7,871.99")).toBe(7871.99);
    expect(money(9552.59)).toBe(9552.59);
    expect(money("N/A")).toBeNull();
    expect(money("Nil Return")).toBeNull();
    expect(money("")).toBeNull();
    expect(money(-5)).toBeNull();
  });
});

describe("which files may hold trips", () => {
  it("takes ministers' travel and meetings files, in either of the two formats, and not officials'", () => {
    expect(wantedTravelAttachment({ title: "Home Office's ministerial travel, April to June 2026", content_type: "text/csv" })).toBe("csv");
    expect(wantedTravelAttachment({ title: "DSIT ministerial meetings", filename: "x.xlsx" })).toBe("xlsx");
    expect(wantedTravelAttachment({ title: "Senior officials' travel", content_type: "text/csv" })).toBeNull();
    expect(wantedTravelAttachment({ title: "Ministerial gifts", content_type: "text/csv" })).toBeNull();
    expect(wantedTravelAttachment({ title: "Ministerial travel", content_type: "application/pdf" })).toBeNull();
  });
});

describe("readTravel", () => {
  it("reads a trip, tidies the name and cost, and skips blank and nil lines", () => {
    const grid = [
      ["Ministers' Quarterly Transparency Template"],
      HEAD,
      ["Sir Keir Starmer ", "2026-04-08", "2026-04-10", "Jeddah, Saudi Arabia", "Bilateral visits", "G-GBNI / RAF", "20", "No", "324117.52", "", "324117.52"],
      ["Chris Bryant", "11/05/2026", "13/05/2026", "Madrid, Spain", "To meet counterparts  ", "Scheduled Flight", "N/A", "No", "1437.75", "368.46", "£3,612.42"],
      ["James Murray", "Nil Return"],
      ["Rachel Reeves", 46127, 46130, "Washington, D.C", "IMF Spring Meetings", "Commercial Flight", "N/A", "N/A", 9552.59, "N/A", 9552.59],
      [null, null, null, null, null, null, null, null, null, null, null],
    ];
    const read = readTravel(grid, Q2);
    expect(read.rejected).toBe(0);
    expect(read.rows.map((r) => [r[0], r[1], r[3], r[7], r[9]])).toEqual([
      ["Sir Keir Starmer", "2026-04-08", "Jeddah, Saudi Arabia", 20, 324118],
      ["Chris Bryant", "2026-05-11", "Madrid, Spain", null, 3612],
      ["Rachel Reeves", "2026-04-15", "Washington, D.C", null, 9553],
    ]);
  });

  it("adds the two subtotals when the total is missing, and counts a line it cannot place", () => {
    const grid = [
      HEAD,
      ["A Minister", "2026-05-01", "2026-05-02", "Paris", "Talks", "Eurostar", "", "No", "£100", "£20", ""],
      ["A Minister", "2026-05-03", "2026-05-04", "Rome", "Talks", "Plane", "", "No", "N/A", "N/A", "N/A"],
      ["A Minister", "2026-01-03", "2026-01-04", "Oslo", "Talks", "Plane", "", "No", "5", "5", "10"],
    ];
    const read = readTravel(grid, Q2);
    expect(read.rows.map((r) => r[9])).toEqual([120]);
    expect(read.rejected).toBe(2);
    expect(readTripsWell(read)).toBe(true);
    expect(readTripsWell({ rows: [["x"]], rejected: 9 })).toBe(false);
  });

  it("flags a spouse at public expense, repairs an end date before the start, and drops a repeated line", () => {
    const line = ["A Minister", "2026-05-10", "2026-05-01", "Paris", "Talks", "Eurostar", "", "Yes", "1", "1", "2"];
    const read = readTravel([HEAD, line, line], Q2);
    expect(read.rows).toHaveLength(1);
    expect(read.rows[0][2]).toBe("2026-05-10");
    expect(read.rows[0][8]).toBe(1);
  });

  it("records the kind of transport beside what was written", () => {
    const read = readTravel([HEAD, ["A Minister", "2026-05-10", "2026-05-11", "Paris", "Talks", "Non Scheduled Flight", "3", "No", "9000", "", "9000"]], Q2);
    expect(read.rows[0].slice(5, 8)).toEqual(["Non Scheduled Flight", "chartered", 3]);
  });

  it("is not fooled by a meetings table", () => {
    expect(readTravel([["Minister", "Date", "Name of Individual or Organisation", "Purpose of Meeting"], ["A", "2026-05-01", "B", "C"]], Q2)).toBeNull();
  });
});

describe("transportKind", () => {
  it("sorts the way a trip was made", () => {
    expect(transportKind("Non Scheduled Flight")).toBe("chartered");
    expect(transportKind("G-GBNI / RAF")).toBe("chartered");
    expect(transportKind("RAF flight")).toBe("chartered");
    expect(transportKind("Scheduled flight, Car")).toBe("scheduled");
    expect(transportKind("Commercial Flight")).toBe("scheduled");
    expect(transportKind("Scheduled Flight + Private Car")).toBe("scheduled");
    expect(transportKind("Private jet")).toBe("chartered");
    expect(transportKind("Eurostar")).toBe("rail");
    expect(transportKind("Train, Car")).toBe("rail");
    expect(transportKind("")).toBe("other");
  });
});

describe("mergeTravel", () => {
  const src = (name, q, n) => ({ name, quarter: quarter(2026, q), url: `https://x/${name}`, rows: Array.from({ length: n }, (_, i) => [`M${i}`, "2026-05-01", "2026-05-02", "Paris", "Talks", "Train", "rail", null, 0, 100]) });

  it("takes today's reading, keeps sources not read today, and drops quarters past a rolling year", () => {
    const saved = [src("HMT", 0, 3), src("MOD", 1, 2), { ...src("OLD", 1, 1), quarter: quarter(2025, 0) }];
    const { sources } = mergeTravel(saved, [src("HMT", 0, 4), src("FCDO", 1, 5)]);
    expect(sources.map((s) => [s.name, s.rows.length])).toEqual([["FCDO", 5], ["HMT", 4], ["MOD", 2]]);
  });

  it("keeps the saved set when a quarter has shrunk a lot, and says so", () => {
    const { sources, notes } = mergeTravel([src("FCDO", 1, 10)], [src("FCDO", 1, 2)]);
    expect(sources[0].rows).toHaveLength(10);
    expect(notes).toHaveLength(1);
  });

  it("survives being saved and read back", () => {
    const { sources } = mergeTravel([], [src("HMT", 0, 2), src("FCDO", 1, 1)]);
    const text = toTravelFile({ generated: "2026-12-15", sources });
    const back = fromTravelFile(JSON.parse(text));
    expect(back.map((s) => [s.name, s.rows.length])).toEqual(sources.map((s) => [s.name, s.rows.length]));
    expect(back[0].rows[0]).toEqual(sources[0].rows[0]);
  });
});

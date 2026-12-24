import { describe, it, expect } from "vitest";
import { datedState, upTo } from "./dated";
import latest from "../data/latestBudget.json";

const at = (over) => datedState({ shown: "2026-10-28", ends: "2027-04-05", today: "2026-12-22", latest: { date: "2026-10-28" }, ...over });

describe("a picture drawn for one Budget", () => {
  it("stands while its Budget is the newest and its year is running", () => {
    expect(at({})).toEqual({ newer: null, ended: false });
  });
  it("steps aside once a newer Budget or forecast is published", () => {
    const next = { date: "2027-03-10", name: "Spring Forecast 2027" };
    expect(at({ latest: next }).newer).toBe(next);
  });
  it("says its year is over even if nothing newer has been found", () => {
    expect(at({ today: "2027-04-05" }).ended).toBe(false);
    expect(at({ today: "2027-04-06" }).ended).toBe(true);
  });
  it("copes with nothing having been found", () => {
    expect(at({ latest: null }).newer).toBeNull();
  });
  it("has a readable record of the newest Budget to compare with", () => {
    expect(latest.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(latest.url).toMatch(/^https:\/\/www\.gov\.uk\//);
    expect(latest.name).toBeTruthy();
  });
});

describe("wording about something still to come", () => {
  it("holds up to and including the day, then changes", () => {
    expect(upTo("2027-02-28", "is due", "was due", "2027-02-27")).toBe("is due");
    expect(upTo("2027-02-28", "is due", "was due", "2027-02-28")).toBe("is due");
    expect(upTo("2027-02-28", "is due", "was due", "2027-03-01")).toBe("was due");
  });
});

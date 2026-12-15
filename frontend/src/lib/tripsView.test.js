import { describe, it, expect } from "vitest";
import { costTally, kindLabel, span, tripDates, tripsFrom } from "./tripsView";

const file = {
  sources: [
    { name: "HM Treasury", quarter: { key: 1, label: "April to June 2026", from: "2026-04-01", to: "2026-06-30" }, url: "https://gov.uk/a" },
    { name: "Cabinet Office", quarter: { key: 0, label: "January to March 2026", from: "2026-01-01", to: "2026-03-31" }, url: "https://gov.uk/b" },
  ],
  trips: [
    [0, "Rachel Reeves", "2026-04-15", "2026-04-18", "Washington", "IMF", "Commercial Flight", "scheduled", null, 0, 9553],
    [1, "Sir Keir Starmer", "2026-01-27", "2026-02-01", "Beijing", "Visits", "Non Scheduled Flight", "chartered", 48, 0, 1077598],
    [0, "Rachel Reeves", "2026-05-02", "2026-05-02", "Paris", "G7", "Train", "rail", null, 0, 577],
  ],
};

describe("tripsFrom", () => {
  it("turns the saved rows into trips, newest first, with their department and return", () => {
    const trips = tripsFrom(file);
    expect(trips.map((t) => t.where)).toEqual(["Paris", "Washington", "Beijing"]);
    expect(trips[2]).toMatchObject({ department: "Cabinet Office", url: "https://gov.uk/b", officials: 48, spouse: false, cost: 1077598 });
  });
});

describe("costTally", () => {
  it("adds up trips and cost for each key, most expensive first", () => {
    const t = costTally(tripsFrom(file), (x) => x.minister);
    expect(t.map(([n, v]) => [n, v.trips, v.cost])).toEqual([["Sir Keir Starmer", 1, 1077598], ["Rachel Reeves", 2, 10130]]);
  });
});

describe("span and tripDates", () => {
  it("names the period the file covers", () => {
    expect(span(file).text).toBe("1 January 2026 to 30 June 2026");
  });
  it("writes a trip's dates the short way", () => {
    expect(tripDates("2026-04-15", "2026-04-18")).toBe("15 to 18 April 2026");
    expect(tripDates("2026-01-27", "2026-02-01")).toBe("27 January to 1 February 2026");
    expect(tripDates("2026-05-02", "2026-05-02")).toBe("2 May 2026");
  });
});

describe("kindLabel", () => {
  it("has a plain label for every kind and a fallback", () => {
    expect(kindLabel("chartered")).toBe("RAF or chartered flight");
    expect(kindLabel("nonsense")).toBe("Another way, or not said");
  });
});

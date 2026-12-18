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

import { nameKey, tripsOf, samePlace, fellowTravellers, termsIn, howPlain, eventNotes } from "./tripsView";

describe("whose trips, and what they mean", () => {
  it("reads a name the same however it is written", () => {
    expect(nameKey("Sir Keir Starmer")).toBe("keir starmer");
    expect(nameKey("Rt Hon Rachel Reeves MP")).toBe("rachel reeves");
    expect(nameKey("Baroness Anderson of Stoke-On-Trent")).toBe(nameKey("Baroness Anderson"));
    expect(nameKey("Lord Coaker")).toBe("lord coaker");
  });
  it("finds one person's trips only", () => {
    const trips = [{ minister: "Yvette Cooper" }, { minister: "Peter Kyle" }, { minister: "Yvette Cooper" }];
    expect(tripsOf(trips, "Yvette Cooper MP")).toHaveLength(2);
    expect(tripsOf(trips, "")).toEqual([]);
  });
  it("matches places written differently, and not a different place", () => {
    expect(samePlace("New York; USA", "New York, USA")).toBe(true);
    expect(samePlace("Paris; France", "Brussels; Belgium")).toBe(false);
    expect(samePlace("Dushanbe; Tajikistan, Bishkek; Kyrgyzstan", "Bishkek")).toBe(false);
  });
  it("lists the other ministers in the same place at the same time, once each", () => {
    const mk = (minister, start, end, where) => ({ minister, start, end, where, department: "D" });
    const a = mk("A", "2026-09-21", "2026-09-23", "New York; USA");
    const all = [a, mk("B", "2026-09-21", "2026-09-24", "New York, USA"), mk("B", "2026-09-22", "2026-09-22", "New York, USA"), mk("C", "2026-10-21", "2026-10-22", "New York, USA"), mk("D", "2026-09-22", "2026-09-22", "Paris")];
    expect(fellowTravellers(a, all).map((f) => f.minister)).toEqual(["B"]);
  });
  it("explains the short forms in a reason, once each", () => {
    expect(termsIn("To attend the UN General Assembly and NATO summit; UN talks").map(([k]) => k)).toEqual(["UN", "NATO"]);
    expect(termsIn("Meeting at 3 PM")).toEqual([]);
    expect(termsIn("A visit to Cairo")).toEqual([]);
  });
  it("says how they travelled in plain words", () => {
    expect(howPlain({ how: "G-GBNI", kind: "chartered" })).toMatch(/aircraft the government arranged/);
    expect(howPlain({ how: "Scheduled Flight, Car", kind: "scheduled" })).toBe("They went by an ordinary airline flight and a car or taxi for part of the way.");
    expect(howPlain({ how: "Eurostar", kind: "rail" })).toBe("They went by the train.");
    expect(howPlain({ how: "", kind: "other" })).toBe("The return does not say how they travelled.");
    expect(howPlain({ how: "Outward non-scheduled flight with PM, return scheduled flight", kind: "chartered" })).toMatch(/arranged for itself.* and an ordinary airline flight/);
  });
  it("explains well-known events named in a reason, in order, at most three", () => {
    expect(eventNotes("To attend the UN General Assembly")[0]).toMatch(/New York each September/);
    expect(eventNotes("NATO summit then G7 then bilateral talks, then COP30").map((n) => n.split(" ")[0])).toEqual(["NATO", "The", "A"]);
    expect(eventNotes("A visit to Cairo")).toEqual([]);
    expect(eventNotes(null)).toEqual([]);
  });
});

import { describe, it, expect } from "vitest";
import { firstThursdayOfMay, parliamentVotes, nextElectionDay, easterSunday, workingDaysBefore } from "./electionDay";
import { DEADLINES } from "../data/voteSteps";
import councils from "../data/councilsIndex.json";

const on = (date) => new Date(`${date}T12:00:00Z`);

describe("election dates", () => {
  it("finds the first Thursday in May", () => {
    expect(firstThursdayOfMay(2027)).toBe("2027-05-06");
    expect(firstThursdayOfMay(2030)).toBe("2030-05-02");
  });

  it("counts each devolved parliament on from its last election", () => {
    const dates = Object.fromEntries(parliamentVotes(on("2026-12-25")).map((p) => [p.key, p.date]));
    expect(dates).toEqual({ ni: "2027-05-06", scotland: "2031-05-01", wales: "2030-05-02" });
  });

  it("says nothing about a parliament whose date has passed without a result", () => {
    expect(parliamentVotes(on("2027-06-01")).some((p) => p.key === "ni")).toBe(false);
  });

  it("finds Easter", () => {
    expect(easterSunday(2027)).toBe("2027-03-28");
    expect(easterSunday(2030)).toBe("2030-04-21");
  });

  it("steps back over weekends and the May bank holiday", () => {
    expect(DEADLINES.map((d) => workingDaysBefore("2027-05-06", d.days))).toEqual(["2027-04-19", "2027-04-20", "2027-04-27"]);
  });

  it("steps back over Easter when it falls in the way", () => {
    // Good Friday and Easter Monday (19 and 22 April 2030) do not count.
    expect(workingDaysBefore("2030-05-02", 12)).toBe("2030-04-12");
  });
});

describe("the next election day in the saved council list", () => {
  const day = nextElectionDay(councils.index, on("2026-12-25"));
  const nation = (name) => day.nations.find((n) => n.name === name);

  it("is 6 May 2027, with councils in all four nations and the Northern Ireland Assembly", () => {
    expect(day.date).toBe("2027-05-06");
    for (const n of day.nations) expect(n.councils.length).toBeGreaterThan(0);
    expect(nation("Northern Ireland").parliament.body).toBe("Northern Ireland Assembly");
    expect(nation("Scotland").parliament).toBeNull();
  });

  it("adds up, and every council voting has someone recorded as running it", () => {
    expect(day.councils).toBe(day.nations.reduce((n, x) => n + x.councils.length, 0));
    expect(day.seats).toBe(day.nations.reduce((n, x) => n + x.seats, 0));
    for (const n of day.nations) expect(n.control.reduce((t, c) => t + c.count, 0)).toBe(n.councils.length);
  });

  it("never treats the end of a replaced council's term as an election", () => {
    for (const c of councils.index) for (const [date] of c.next) expect(date.endsWith("-03-31")).toBe(false);
    expect(councils.index.filter((c) => c.replaced).map((c) => c.name)).toContain("Surrey");
  });

  it("moves on to the next year once polling day has passed", () => {
    expect(nextElectionDay(councils.index, on("2027-05-07")).date.startsWith("2028-05")).toBe(true);
  });
});

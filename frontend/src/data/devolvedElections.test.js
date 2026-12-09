import { describe, it, expect } from "vitest";
import { NATIONS, PARTIES, electionSeats } from "./devolvedElections.js";

// The results are typed by hand, so a slip in one party's seat count must not reach the page: every election's seats have to add up to the chamber,
// every party has to be one the chart knows how to draw, and the elections have to run in date order, none within half a year of the last (Northern Ireland held a snap election in 2017).
describe("devolved election results", () => {
  for (const n of NATIONS) {
    describe(n.name, () => {
      it("adds each election's seats up to the size of the chamber", () => {
        for (const e of n.elections) expect(electionSeats(e), `${n.key} ${e.id}`).toBe(e.total ?? n.seats);
      });
      it("only names parties that are drawn on the chart and listed for the nation", () => {
        for (const e of n.elections) for (const id of Object.keys(e.seats)) {
          expect(PARTIES[id], `${n.key} ${e.id} ${id}`).toBeTruthy();
          expect(n.parties, `${n.key} ${e.id} ${id}`).toContain(id);
        }
      });
      it("runs in date order with each election's id matching its year", () => {
        const dates = n.elections.map((e) => e.date);
        expect([...dates].sort()).toEqual(dates);
        for (const e of n.elections) expect(e.date.slice(0, 4)).toBe(e.id);
        for (let i = 1; i < dates.length; i++) {
          const years = (Date.parse(dates[i]) - Date.parse(dates[i - 1])) / (365.25 * 86400000);
          expect(years, `${n.key} ${dates[i]}`).toBeGreaterThan(0.5);
        }
      });
      it("gives a believable turnout and says who led afterwards", () => {
        for (const e of n.elections) {
          expect(e.turnout, `${n.key} ${e.id}`).toBeGreaterThan(30);
          expect(e.turnout, `${n.key} ${e.id}`).toBeLessThan(75);
          expect(e.led.length, `${n.key} ${e.id}`).toBeGreaterThan(10);
        }
      });
    });
  }
});

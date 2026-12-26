import { describe, expect, it } from "vitest";
import data from "./electionLeaders.json";
import history from "./electionsHistory.json";

describe("electionLeaders.json", () => {
  it("names a Labour and a Conservative leader for every election the page shows", () => {
    for (const id of [...history.elections.map((e) => e.id), "2024"]) {
      expect(data.elections[id]?.l?.[0]?.name, id).toBeTruthy();
      expect(data.elections[id]?.c?.[0]?.name, id).toBeTruthy();
    }
  });

  it("names a leader, with a photo, for every party in the comparison of the last two elections", () => {
    for (const year of ["2019", "2024"]) for (const [party, people] of Object.entries(data.compared[year])) {
      expect(people.length, `${year} ${party}`).toBeGreaterThan(0);
      for (const p of people) expect(p.name && p.photo, `${year} ${party}`).toBeTruthy();
    }
  });

  it("only points portraits at the host the site's Content-Security-Policy allows, and only at free pictures", () => {
    for (const e of [...Object.values(data.elections), ...Object.values(data.compared)]) for (const p of Object.values(e).flat()) {
      if (p.photo) expect(p.photo, p.name).toMatch(/^https:\/\/thumb\.wikimedia\.org\/wikipedia\/commons\//);
    }
  });
});

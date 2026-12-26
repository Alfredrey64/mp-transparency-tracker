import { describe, expect, it } from "vitest";
import data from "./devolvedElectionLeaders.json";
import { NATIONS } from "./devolvedElections";

describe("devolvedElectionLeaders.json", () => {
  it("names a leader for every party that won seats, at every election the page shows", () => {
    for (const nation of NATIONS) for (const e of nation.elections) for (const party of Object.keys(e.seats)) {
      if (["ind", "oth", "iu"].includes(party)) continue;
      expect(data.elections[`${nation.key}/${e.id}`]?.[party]?.[0]?.name, `${nation.key} ${e.id} ${party}`).toBeTruthy();
    }
  });

  it("only points portraits at the host the site's Content-Security-Policy allows", () => {
    for (const e of Object.values(data.elections)) for (const p of Object.values(e).flat()) {
      if (p.photo) expect(p.photo, p.name).toMatch(/^https:\/\/thumb\.wikimedia\.org\/wikipedia\/commons\//);
    }
  });
});

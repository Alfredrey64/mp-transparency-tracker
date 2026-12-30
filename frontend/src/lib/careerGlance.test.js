import { describe, it, expect } from "vitest";
import { glanceStats } from "./careerGlance";
import { summarise } from "./careerTimeline";

const NOW = Date.parse("2026-11-02");
const detail = (more) => ({ h: [], s: [], p: [], g: [], o: [], x: [], c: [], l: [], lords: [], ...more });
const tiles = (d) => Object.fromEntries(glanceStats(summarise(d, NOW), d, NOW).map((t) => [t.key, t]));
const mp = detail({ h: [["2017-06-08", null]], s: [["Testford", "2017-06-08", null, 3]], p: [["Labour", "2017-06-08", null]] });

describe("glanceStats", () => {
  it("counts whole years completed, as the banner does, and says since when", () => {
    expect(tiles(mp).commons).toMatchObject({ value: "9", unit: "years", line: "Since June 2017" });
  });
  it("lists the seats won and the elections lost, newest first", () => {
    const t = tiles({ ...mp, l: [["Elsewhere", "2015-05-07"]] });
    expect(t.elections).toMatchObject({ value: "3", unit: "won", line: "1 lost" });
    expect(t.elections.items.map((i) => [i.title, i.mark])).toEqual([["Testford", "won"], ["Elsewhere", "lost"]]);
  });
  it("names the post held now, or else the latest, and marks none as empty", () => {
    expect(tiles(mp).gov).toMatchObject({ value: "0", empty: true, line: "None on record" });
    const past = ["Minister of State", "Home Office", "2024-07-05", "2025-09-05"];
    expect(tiles({ ...mp, g: [past] }).gov).toMatchObject({ value: "1", unit: "post", line: "Latest: Minister of State" });
    expect(tiles({ ...mp, g: [past, ["Secretary of State", "Defence", "2025-09-05", null]] }).gov).toMatchObject({ line: "Now: Secretary of State" });
  });
  it("counts committees sat on now apart from all of them", () => {
    const t = tiles({ ...mp, c: [["Treasury Committee", "2017-09-01", "2019-11-06", null], ["Justice Committee", "2025-01-01", null, "Chair"]] });
    expect(t.committees).toMatchObject({ value: "2", line: "Sitting on 1 now" });
    expect(t.committees.items[0].title).toBe("Justice Committee");
  });
  it("says whether the party has changed", () => {
    expect(tiles(mp).party).toMatchObject({ value: "Labour", line: "Same party throughout" });
    expect(tiles({ ...mp, p: [["Conservative", "2017-06-08", "2024-03-01"], ["Reform UK", "2024-03-01", null]] }).party).toMatchObject({ value: "Reform UK", line: "Changed once, counting spells as an independent" });
  });
  it("says when a spell ended, and when there was a break", () => {
    expect(tiles(detail({ h: [["1983-06-09", "1997-05-01"]] })).commons.line).toBe("June 1983 to May 1997");
    expect(tiles(detail({ h: [["2005-05-05", "2015-03-30"], ["2026-06-19", null]] })).commons.line).toBe("First from May 2005, with a break");
  });
  it("treats a seat written with and without a comma as one", () => {
    const t = tiles({ ...mp, s: [["Testford, North", "2017-06-08", "2024-05-30", 2], ["Testford North", "2024-07-04", null, 1]] });
    expect(t.elections.items.map((i) => [i.title, i.sub])).toEqual([["Testford North", "Elected 3 times"]]);
  });
});

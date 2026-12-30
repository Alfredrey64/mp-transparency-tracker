import { describe, it, expect } from "vitest";
import { careerStrips } from "./careerGlance";
import { summarise } from "./careerTimeline";

const NOW = Date.parse("2026-11-02");
const detail = (more) => ({ h: [], s: [], p: [], g: [], o: [], x: [], c: [], l: [], lords: [], ...more });
const strips = (d) => careerStrips(summarise(d, NOW), d, NOW);
const mp = detail({ h: [["2017-06-08", null]], s: [["Testford", "2017-06-08", null, 3]], p: [["Labour", "2017-06-08", null]] });

describe("careerStrips", () => {
  it("counts whole years completed, as the banner does, and says since when", () => {
    expect(strips(mp).commons).toMatchObject({ value: 9, head: "9 years in the Commons", line: "Since June 2017" });
  });
  it("gives one medal for each contest, in order", () => {
    const e = strips({ ...mp, l: [["Elsewhere", "2015-05-07"]] }).elections;
    expect(e.head).toBe("3 elections won, 1 lost");
    expect(e.medals.map((m) => m.won)).toEqual([false, true, true, true]);
    expect(e.items.map((i) => [i.title, i.mark])).toEqual([["Testford", "won"], ["Elsewhere", "lost"]]);
  });
  it("counts committees sat on now apart from all of them", () => {
    const t = strips({ ...mp, c: [["Treasury Committee", "2017-09-01", "2019-11-06", null], ["Justice Committee", "2025-01-01", null, "Chair"]] }).committees;
    expect(t).toMatchObject({ head: "Sits on 1 committee now", line: "2 in all" });
    expect(t.tags.map((x) => [x.name, x.current])).toEqual([["Justice Committee", true], ["Treasury Committee", false]]);
    expect(strips(mp).committees.head).toBe("No committee on record");
  });
  it("says whether the party has changed, and how long each spell was", () => {
    expect(strips(mp).party).toMatchObject({ head: "Labour throughout", line: "Same party throughout" });
    const p = strips({ ...mp, p: [["Conservative", "2017-06-08", "2024-03-01"], ["Reform UK", "2024-03-01", null]] }).party;
    expect(p).toMatchObject({ head: "Reform UK now", line: "Changed once, counting spells as an independent" });
    expect(p.segments.map((s) => [s.name, s.from, s.to])).toEqual([["Conservative", "2017", "2024"], ["Reform UK", "2024", "now"]]);
  });
  it("says when a spell ended, and when there was a break", () => {
    expect(strips(detail({ h: [["1983-06-09", "1997-05-01"]] })).commons.line).toBe("June 1983 to May 1997");
    expect(strips(detail({ h: [["2005-05-05", "2015-03-30"], ["2026-06-19", null]] })).commons.line).toBe("First from May 2005, with a break");
  });
  it("treats a seat written with and without a comma as one", () => {
    const e = strips({ ...mp, s: [["Testford, North", "2017-06-08", "2024-05-30", 2], ["Testford North", "2024-07-04", null, 1]] }).elections;
    expect(e.items.map((i) => [i.title, i.sub])).toEqual([["Testford North", "Elected 3 times"]]);
  });
});

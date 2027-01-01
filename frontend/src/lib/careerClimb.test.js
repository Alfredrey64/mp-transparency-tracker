import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { careerPath, climb, stepFor, STEPS, GENERAL_ELECTIONS, inPower } from "./careerClimb";

const at = (title, side) => { const i = stepFor(title, side); return i === null ? null : STEPS[i].key; };
const detail = (more) => ({ h: [], s: [], p: [], g: [], o: [], x: [], c: [], l: [], lords: [], ...more });

describe("stepFor", () => {
  it("puts government posts on their step", () => {
    expect(at("Prime Minister, First Lord of the Treasury and Minister for the Civil Service", "gov")).toBe("leader");
    expect(at("Secretary of State for Defence", "gov")).toBe("cabinet");
    expect(at("Parliamentary Secretary to the Treasury and Chief Whip", "gov")).toBe("cabinet");
    expect(at("Treasurer of HM Household (Deputy Chief Whip, House of Commons)", "gov")).toBe("whip");
    expect(at("Assistant Whip (HM Treasury)", "gov")).toBe("whip");
    expect(at("Minister of State (Home Office)", "gov")).toBe("state");
    expect(at("Parliamentary Under-Secretary of State (Department for Education)", "gov")).toBe("junior");
    expect(at("Parliamentary Secretary (Cabinet Office)", "gov")).toBe("junior");
  });
  it("does not take a junior title for a Cabinet one", () => {
    expect(at("Parliamentary Under-Secretary of State", "gov")).not.toBe("cabinet");
    expect(at("Shadow Minister (Defence)", "opp")).toBe("junior");
    expect(at("Liberal Democrat Spokesperson (Home Affairs)", "opp")).toBe("junior");
    expect(at("Shadow Secretary of State for Defence", "opp")).toBe("cabinet");
    expect(at("Leader of HM Official Opposition", "opp")).toBe("leader");
  });
  it("leaves posts that are not on the ladder off it", () => {
    expect(at("Deputy Speaker", "party")).toBe(null);
    expect(at("Vice-Chair, Conservative Party", "party")).toBe(null);
    expect(at("Special Envoy for Forestry", "gov")).toBe(null);
    expect(at("Leader of the Liberal Democrats", "party")).toBe("leader");
    expect(at("A title nobody has used yet", "gov")).toBe(null);
  });
  // new titles arrive with each reshuffle: nearly every one Parliament has recorded must find a step
  it("places nearly every government and opposition title on record", () => {
    const dir = new URL("../data/careerDetail/", import.meta.url);
    const titles = { gov: new Set(), opp: new Set() };
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
      for (const d of Object.values(JSON.parse(readFileSync(new URL(file, dir), "utf8")))) {
        for (const p of d?.g ?? []) titles.gov.add(p[0]);
        for (const p of d?.o ?? []) titles.opp.add(p[0]);
      }
    }
    for (const [side, set] of Object.entries(titles)) {
      const unplaced = [...set].filter((t) => stepFor(t, side) === null);
      expect(set.size).toBeGreaterThan(50);
      expect(unplaced.length, unplaced.join("; ")).toBeLessThan(set.size * 0.05);
    }
  });
});

describe("climb", () => {
  it("finds the highest step held and the post held now", () => {
    const c = climb(detail({ s: [["Testford", "2017-06-08", null, 2]], g: [["Secretary of State for Defence", "Defence", "2024-07-05", "2025-01-01"], ["Minister of State", "Home Office", "2025-01-01", null]] }));
    expect(STEPS[c.top].key).toBe("cabinet");
    expect(c.now.title).toBe("Minister of State");
    expect(c.steps[0].items[0].title).toBe("MP for Testford");
  });
  it("leaves a backbencher on the first step", () => {
    const c = climb(detail({ s: [["Testford", "2024-07-04", null, 1]] }));
    expect(c).toMatchObject({ top: 0, now: null, other: [] });
  });
});

describe("careerPath", () => {
  const NOW = Date.parse("2026-01-01");
  it("steps up for a post and back down when it ends, ignoring a reshuffle's few days", () => {
    const c = careerPath(detail({
      s: [["Testford", "2017-06-08", "2024-05-30", 2], ["Testford", "2024-07-04", null, 1]],
      h: [["2017-06-08", "2024-05-30"], ["2024-07-04", null]],
      o: [["Shadow Minister (Defence)", "Defence", "2018-01-10", "2019-01-10"], ["Shadow Minister (Home Office)", "Home Office", "2019-01-20", "2020-03-01"]],
    }), NOW);
    expect(c.spells.map((s) => s.rank)).toEqual([0, 2, 0]);
    expect(c.spells[1].side).toBe("opp");
    expect(c.spells[1].titles).toHaveLength(2);
    expect(c.chapters.map((x) => x.titles.join())).toEqual(["", "Shadow Minister (Defence)", "Shadow Minister (Home Office)", ""]);
    expect(c.chapters.every((x) => x.seat === "Testford")).toBe(true);
    expect(c.votes.map((v) => [new Date(v.at).getFullYear(), v.won])).toEqual([[2017, true], [2019, true], [2024, true]]);
  });
  it("does not drop to the backbenches for the weeks of a dissolution between two posts", () => {
    const c = careerPath(detail({
      s: [["Testford", "2017-06-08", "2024-05-30", 2], ["Newford", "2024-07-04", null, 1]],
      h: [["2017-06-08", "2024-05-30"], ["2024-07-04", null]],
      o: [["Shadow Minister (Defence)", "Defence", "2023-01-10", "2024-05-30"]],
      g: [["Parliamentary Under-Secretary of State", "Defence", "2024-07-09", null]],
    }), NOW);
    expect(c.spells.map((s) => [s.rank, s.side])).toEqual([[0, null], [2, "opp"], [2, "gov"]]);
    expect(c.chapters.map((x) => x.seat)).toEqual(["Testford", "Testford", "Newford"]);
    expect(new Date(c.chapters[2].from).toISOString().slice(0, 10)).toBe("2024-07-04");
  });
  it("leaves a break in service as a gap, and marks a by-election and a lost election", () => {
    const c = careerPath(detail({
      s: [["Testford", "2005-05-05", "2010-04-12", 1], ["Otherton", "2014-10-09", null, 4]],
      l: [["Testford", "2010-05-06"]],
    }), NOW);
    expect(c.spells.map((s) => s.rank)).toEqual([0, null, 0]);
    expect(c.votes.find((v) => !v.won)).toMatchObject({ seat: "Testford" });
    expect(c.votes.some((v) => v.won && v.seat === "Otherton" && new Date(v.at).getFullYear() === 2014)).toBe(true);
  });
  it("starts a new chapter when they change party, without moving the line", () => {
    const c = careerPath(detail({
      s: [["Testford", "2019-12-12", null, 1]],
      h: [["2019-12-12", null]],
      p: [["Conservative", "2019-12-12", "2024-02-24"], ["Independent", "2024-02-24", "2024-03-11"], ["Reform UK", "2024-03-11", null]],
    }), NOW);
    expect(c.chapters.map((x) => x.party)).toEqual(["Conservative", "Independent", "Reform UK"]);
    expect(c.spells).toHaveLength(1);
  });
  it("has nothing to draw for someone who never sat", () => {
    expect(careerPath(detail({}), NOW)).toBe(null);
  });
});

// The chart ticks each general election from a list in the code. After a new one, the refreshed career data has hundreds of seats beginning on a day the list lacks.
describe("the list of general elections", () => {
  it("has every day on which more than a hundred seats began", () => {
    const dir = new URL("../data/careerDetail/", import.meta.url);
    const starts = new Map();
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
      for (const d of Object.values(JSON.parse(readFileSync(new URL(file, dir), "utf8")))) {
        for (const [, start] of d?.s ?? []) starts.set(start, (starts.get(start) ?? 0) + 1);
      }
    }
    const big = [...starts].filter(([, n]) => n > 100).map(([day]) => day);
    expect(big.length).toBeGreaterThan(0);
    expect(big.filter((day) => !GENERAL_ELECTIONS.includes(day))).toEqual([]);
  });
});

describe("inPower", () => {
  it("names the party in office, with the coalition on its own and changes on polling day", () => {
    const day = (t) => new Date(t).toISOString().slice(0, 10);
    expect(inPower(Date.UTC(2005, 0, 1), Date.UTC(2026, 0, 1)).map((r) => [r.party, day(r.from)])).toEqual([
      ["Labour", "2005-01-01"], ["Coalition", "2010-05-06"], ["Conservative", "2015-05-07"], ["Labour", "2024-07-04"],
    ]);
  });
});

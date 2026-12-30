import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { climb, stepFor, STEPS } from "./careerClimb";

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

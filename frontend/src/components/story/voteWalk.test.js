import { describe, expect, it } from "vitest";
import { counted, PLAN, STAGES, stepAt, where } from "./voteWalk";

const at = (stage, t) => STAGES[stage].people.map((p) => ({ ...p, ...where(p.frames, t) }));
const inside = (p, r) => p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h;

describe("the vote, seen from above", () => {
  it("starts with most MPs elsewhere and ends with them all in the Chamber", () => {
    const mps = (t) => at("bells", t).filter((p) => p.side !== "t");
    expect(mps(0).filter((p) => !inside(p, PLAN.chamber)).length).toBeGreaterThan(30);
    expect(mps(STAGES.bells.end).every((p) => inside(p, PLAN.chamber))).toBe(true);
  });

  it("sends the government through the Aye lobby and the opposition through the No lobby", () => {
    const [aye, no] = PLAN.lobbies;
    for (const p of STAGES.lobbies.people.filter((q) => q.voter)) {
      const mine = p.side === "g" ? aye : no, other = p.side === "g" ? no : aye;
      let been = false;
      for (let t = 0; t <= STAGES.lobbies.end; t += 0.1) {
        const spot = where(p.frames, t);
        been ||= inside(spot, mine);
        expect(inside(spot, other), p.id).toBe(false);
      }
      expect(been, p.id).toBe(true);
    }
  });

  it("empties the Chamber and counts everyone out before the doors lock", () => {
    const locked = STAGES.lobbies.steps[2].at;
    expect(at("lobbies", locked).filter((p) => p.voter && inside(p, PLAN.chamber))).toHaveLength(0);
    expect(counted(0)).toEqual({ aye: 0, no: 0 });
    expect(counted(locked)).toEqual({ aye: 312, no: 240 });
  });

  it("leaves the late member outside the locked door", () => {
    const late = at("lobbies", STAGES.lobbies.end).find((p) => p.late);
    expect(inside(late, PLAN.chamber)).toBe(true);
    expect(late.y).toBe(PLAN.door);
  });

  it("goes through its steps in order", () => {
    for (const key of ["bells", "lobbies"]) {
      const seen = [];
      for (let t = 0; t <= STAGES[key].end; t += 0.5) if (seen.at(-1) !== stepAt(key, t)) seen.push(stepAt(key, t));
      expect(seen).toEqual(STAGES[key].steps.map((_, i) => i));
    }
  });
});

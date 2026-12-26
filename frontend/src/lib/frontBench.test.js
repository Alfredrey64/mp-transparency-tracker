import { describe, it, expect } from "vitest";
import { pairBenches, people, benchParty } from "./frontBench";
import saved from "../data/frontBench.json";

const post = (id, title, dept, who = id) => ({ id, title, departments: dept ? [{ id: dept }] : [], holders: [{ id: who, name: `P${who}`, party: "Red", colour: "#f00" }] });

describe("pairing the two front benches", () => {
  const government = [post(1, "Prime Minister and First Lord of the Treasury", 87), post(2, "Chancellor of the Exchequer", 1), post(3, "Chief Secretary to the Treasury", 1), post(4, "Foreign Secretary", 2), post(5, "Attorney General", 3), post(6, "Minister of State (Housing)", 4)];
  const opposition = [post(11, "Leader of HM Official Opposition", 107), post(12, "Shadow Chief Secretary to the Treasury", 1), post(13, "Shadow Chancellor of the Exchequer", 1), post(14, "Shadow Secretary of State for Foreign Affairs", 2), post(15, "Shadow Minister without Portfolio", 107), post(16, "Shadow Secretary of State for Housing", 4)];
  const out = pairBenches({ government, opposition });

  it("matches by title, then by department, and leaves junior posts unmatched", () => {
    expect(out.pairs.map((p) => [p.gov.id, p.opp.id])).toEqual([[1, 11], [2, 13], [3, 12], [4, 14]]);
    expect(out.governmentOnly.map((p) => p.id)).toEqual([5, 6]);
    expect(out.oppositionOnly.map((p) => p.id)).toEqual([15, 16]);
  });

  it("counts each person once and names the bench's party", () => {
    expect(people([post(1, "A", 1, 9), post(2, "B", 1, 9)])).toHaveLength(1);
    expect(benchParty(government).name).toBe("Red");
  });

  it("pairs nearly every department in the saved record", () => {
    const { pairs } = pairBenches(saved);
    expect(pairs.length).toBeGreaterThanOrEqual(15);
    expect(new Set(pairs.map((p) => p.opp.id)).size).toBe(pairs.length);
  });
});

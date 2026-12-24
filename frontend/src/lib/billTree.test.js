import { describe, it, expect } from "vitest";
import { along, billsIn, billStages, billTree, boughAt, BOUGHS, routeTo } from "./billTree";

const ALL = { total: 320, withdrawn: 13, defeated: 0, first: 8, second: 267, later: 13, otherHouse: 11, law: 8 };
const BALLOT = { total: 21, withdrawn: 0, defeated: 1, first: 0, second: 8, later: 2, otherHouse: 4, law: 6 };

describe("billTree", () => {
  it("counts the bills still going after each hurdle", () => {
    expect(billStages(ALL).map((s) => s.n)).toEqual([320, 32, 19, 8]);
  });

  it("gives every bill one leaf, on the bough for where it stopped", () => {
    for (const counts of [ALL, BALLOT]) {
      const tree = billTree(counts, 900);
      expect(tree.boughs.reduce((sum, b) => sum + b.leaves.length, 0)).toBe(counts.total);
      for (const b of tree.boughs) expect(b.leaves).toHaveLength(billsIn(counts, b.key));
    }
    expect(billTree(BALLOT, 900).boughs.map((b) => b.key)).toEqual(["gone", "second", "later", "otherHouse", "law"]);
  });

  it("grows a bough higher the further its bills got", () => {
    for (const width of [340, 900]) {
      const y = Object.fromEntries(billTree(ALL, width).boughs.map((b) => [b.key, b.cy]));
      expect(Math.min(y.gone, y.first)).toBeGreaterThan(y.second);
      expect(y.second).toBeGreaterThan(y.otherHouse);
      expect(y.later).toBeGreaterThan(y.otherHouse);
      expect(y.otherHouse).toBeGreaterThan(y.law);
    }
  });

  it("keeps the leaves and the counts inside the picture at every width", () => {
    for (const counts of [ALL, BALLOT]) for (const width of [300, 345, 640, 760, 1100]) {
      const tree = billTree(counts, width);
      for (const b of tree.boughs) {
        for (const l of b.leaves) {
          expect(l.x).toBeGreaterThan(0);
          expect(l.x).toBeLessThan(width);
          expect(l.y).toBeGreaterThan(0);
          expect(l.y).toBeLessThan(tree.ground);
        }
        if (!tree.narrow) {
          expect(b.label.x - 74).toBeGreaterThanOrEqual(-2);
          expect(b.label.x + 74).toBeLessThanOrEqual(width + 2);
        }
      }
    }
  });

  it("forks each bough into branches and twigs, and marks the gates on the trunk", () => {
    const tree = billTree(ALL, 900);
    for (const b of tree.boughs) {
      expect(b.limbs.filter((l) => l.kind === "branch")).toHaveLength(b.clumps.length);
      expect(b.clumps.reduce((sum, c) => sum + c.n, 0)).toBe(b.n);
    }
    expect(tree.gates.map((g) => g.n)).toEqual([320, 32, 19, 8]);
    const bare = billTree({ ...ALL, later: 0, otherHouse: 0, law: 0, second: 307 }, 900);
    expect(bare.gates.map((g) => g.n)).toEqual([320, 0, 0, 0]);
    expect(bare.trunk).toHaveLength(tree.trunk.length);
    expect(bare.bare.length).toBeGreaterThan(0);
  });

  it("leads a route from the ground to the bough, with no break in it", () => {
    const tree = billTree(ALL, 900);
    for (const key of BOUGHS) {
      const route = routeTo(tree, key);
      expect(route[0][0][1]).toBeCloseTo(tree.ground, 0);
      for (let i = 1; i < route.length; i += 1) {
        const [x, y] = along(route[i - 1], 1);
        expect(Math.hypot(route[i][0][0] - x, route[i][0][1] - y)).toBeLessThan(16);
      }
    }
  });

  it("finds the bough under a point, and none in empty sky", () => {
    const tree = billTree(ALL, 900);
    for (const b of tree.boughs) expect(boughAt(tree, b.cx, b.cy)).toBe(b.key);
    expect(boughAt(tree, 4, 4)).toBeNull();
  });
});

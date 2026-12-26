import { describe, it, expect } from "vitest";
import { simplifyShared } from "./mapTopology.js";

// two squares that share a wiggly middle border, one reading it up and the other down
const middle = [[2, 0], [2.151, 0.5], [2.3, 1], [2.151, 1.5], [2, 2]];
const left = [[0, 0], ...middle, [0, 2], [0, 0]];
const right = [[4, 0], [4, 2], ...[...middle].reverse(), [4, 0]];
const onBorder = (ring) => ring.filter(([x]) => x > 1 && x < 3).map(String);

describe("thinning outlines that share borders", () => {
  it("keeps the shared border identical from both sides", () => {
    const [[a], [b]] = simplifyShared([[left], [right]], 0.01);
    expect(new Set(onBorder(a))).toEqual(new Set(onBorder(b)));
    expect(onBorder(a)).not.toContain("2.151,0.5");
    expect(onBorder(a)).toContain("2.3,1");
  });

  it("gives an enclave and the hole round it the same outline", () => {
    const inner = [[1, 1], [2, 1], [2.001, 1.5], [2, 2], [1, 2], [1, 1]];
    const outer = [[0, 0], [3, 0], [3, 3], [0, 3], [0, 0]];
    const [[, hole], [filled]] = simplifyShared([[outer, [...inner].reverse()], [inner]], 0.01);
    expect(new Set(hole.map(String))).toEqual(new Set(filled.map(String)));
    expect(filled.at(0)).toEqual(filled.at(-1));
  });
});

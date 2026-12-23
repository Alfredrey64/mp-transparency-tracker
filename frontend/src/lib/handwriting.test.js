import { describe, expect, it } from "vitest";
import { INK, inkPath, penAt } from "./handwriting";

const end = (d) => d.split("L").at(-1).replace("M", "").split(" ").map(Number);

describe("the pencil on Laws made by ministers", () => {
  it("keeps its tip exactly where the ink ends while it writes", () => {
    for (const seconds of [0.05, 0.3, 0.59, 0.9, 1.7, 2.3]) {
      const at = penAt(seconds);
      const i = at.written.findIndex((w, k) => w < INK[k].length);
      if (i < 0 || at.written[i] === 0) continue;
      const [x, y] = end(inkPath(i, at.written[i]));
      expect(at.x).toBeCloseTo(x, 1);
      expect(at.y).toBeCloseTo(y, 1);
    }
  });
  it("has written all four lines before the step moves on", () => {
    expect(penAt(3).written).toEqual(INK.map((line) => line.length));
    expect(penAt(0).written).toEqual([0, 0, 0, 0]);
  });
});

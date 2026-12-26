import { describe, expect, it } from "vitest";
import { climb } from "./chamberMotion";
import { FLIGHT } from "./commonsScene";

describe("the climb to the Speaker's chair", () => {
  const top = FLIGHT.at(-1);
  const steps = FLIGHT.length - 1;

  it("starts on the floor, ends on the top stair and stands square on every stair on the way", () => {
    for (let k = 0; k <= steps; k += 1) {
      const at = climb(k / steps, FLIGHT);
      expect(at.x).toBeCloseTo(FLIGHT[k].x, 5);
      expect(at.y).toBeCloseTo(FLIGHT[k].y, 5);
      expect(at.legL).toBeCloseTo(0.45, 5);
      expect(at.legR).toBeCloseTo(0.45, 5);
    }
    expect(climb(2, FLIGHT).y).toBeCloseTo(top.y, 5);
  });

  it("goes up a step at a time, never back down, resting between steps", () => {
    let last = climb(0, FLIGHT).y;
    for (let i = 1; i <= 500; i += 1) {
      const { y } = climb(i / 500, FLIGHT);
      expect(y).toBeGreaterThanOrEqual(last - 1e-9);
      last = y;
    }
    // at the end of a step nothing is moving: a straight ramp would be
    expect(climb((1 - 0.01) / steps, FLIGHT).y).toBeCloseTo(FLIGHT[1].y, 5);
  });

  it("bends the leading leg as it is lifted on to the next stair", () => {
    expect(climb(0.25 / steps, FLIGHT).legR).toBeLessThan(0.3);
  });
});

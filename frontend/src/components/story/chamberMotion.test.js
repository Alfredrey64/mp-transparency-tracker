import { describe, expect, it } from "vitest";
import { aim, isMoving, linear, still, stride, valueAt, walk } from "./chamberMotion";

describe("moving things in the chamber", () => {
  it("waits, travels, then stays put", () => {
    const t = aim(still(0), 10, 1000, 200, 100, linear);
    expect(valueAt(t, 1050)).toBe(0);
    expect(valueAt(t, 1200)).toBe(5);
    expect(valueAt(t, 2000)).toBe(10);
    expect(isMoving(t, 1200)).toBe(true);
    expect(isMoving(t, 1300)).toBe(false);
  });
  it("is not restarted by being aimed at the same place again, and turns from where it is", () => {
    const t = aim(still(0), 10, 0, 100, 0, linear);
    expect(aim(t, 10, 50, 100, 0, linear)).toBe(t);
    expect(valueAt(aim(t, 0, 50, 100, 0, linear), 50)).toBe(5);
  });
  it("jumps straight there when there is no time to move", () => {
    expect(valueAt(aim(still(3), 8, 0), 0)).toBe(8);
  });
  it("walks at an even pace with a soft start and stop, never stopping, stepping back or jumping on the way", () => {
    const moved = [];
    for (let i = 1, last = 0; i <= 1000; i += 1) {
      const at = walk(i / 1000);
      moved.push(at - last);
      last = at;
    }
    expect(Math.min(...moved)).toBeGreaterThan(0);
    expect(Math.max(...moved)).toBeLessThan(0.0013);
    expect(moved.slice(200, 800).every((d) => Math.abs(d - moved[500]) < 1e-9)).toBe(true);
    expect(walk(1)).toBe(1);
  });
  it("starts and ends a walk with feet on the floor", () => {
    const t = { from: 0, to: 1, t0: 100, dur: 1500, ease: linear };
    expect(stride(t, 100)).toBe(0);
    expect(stride(t, 1600)).toBe(0);
    expect(stride(t, 1599)).toBeLessThan(0.02);
    expect(stride(t, 250)).toBeCloseTo(1);
  });
});

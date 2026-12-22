import { describe, expect, it } from "vitest";
import { aim, isMoving, linear, still, valueAt } from "./chamberMotion";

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
});

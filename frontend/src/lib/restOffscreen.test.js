import { describe, expect, it } from "vitest";
import { isAway } from "./restOffscreen";

const box = (top, left = 0) => ({ top, bottom: top + 100, left, right: left + 100 });

describe("resting animations out of view", () => {
  it("leaves alone anything on screen or about to be", () => {
    expect(isAway(box(0), 1280, 800)).toBe(false);
    expect(isAway(box(1000), 1280, 800)).toBe(false);
    expect(isAway(box(-350), 1280, 800)).toBe(false);
  });
  it("rests what is well above, below or to the side", () => {
    expect(isAway(box(1200), 1280, 800)).toBe(true);
    expect(isAway(box(-500), 1280, 800)).toBe(true);
    expect(isAway(box(0, 1700), 1280, 800)).toBe(true);
  });
});

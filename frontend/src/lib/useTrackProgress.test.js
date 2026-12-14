import { describe, expect, it } from "vitest";
import { progressThrough } from "./useTrackProgress";

// An element 1,000 tall on a screen 800 tall, filling between "its top is three quarters down" and "its bottom is just past half way".
describe("progress through an element", () => {
  const at = (top) => progressThrough({ top, height: 1000 }, 800, 0.75, 0.55);
  it("starts when the top reaches the starting line and finishes when the bottom reaches the finishing line", () => {
    expect(at(600)).toBe(0);
    expect(at(800 * 0.55 - 1000)).toBe(1);
    expect(at((600 + (800 * 0.55 - 1000)) / 2)).toBeCloseTo(0.5, 10);
  });
  it("stays between 0 and 1", () => {
    expect(at(2000)).toBe(0);
    expect(at(-5000)).toBe(1);
    expect(progressThrough({ top: 0, height: 0 }, 0, 0.75, 0.55)).toBe(0);
  });
});

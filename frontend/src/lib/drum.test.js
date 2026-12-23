import { describe, it, expect } from "vitest";
import { DRUM, makeBalls, settle, step } from "./drum";

const inDrum = (balls) => balls.filter((b) => !b.out).every((b) => Math.hypot(b.x, b.y) <= DRUM.wall - DRUM.ball + 0.6);
const lowest = (balls) => balls.reduce((sum, b) => sum + b.y, 0) / balls.length;

describe("the ballot drum", () => {
  it("lets the balls fall into a heap at the bottom, without sinking into each other", () => {
    const balls = settle(makeBalls(), 3);
    expect(inDrum(balls)).toBe(true);
    expect(lowest(balls)).toBeGreaterThan(18);
    for (let i = 0; i < balls.length; i += 1) {
      for (let j = i + 1; j < balls.length; j += 1) expect(Math.hypot(balls[i].x - balls[j].x, balls[i].y - balls[j].y)).toBeGreaterThan(DRUM.ball * 1.8);
    }
  });

  it("lifts them as it turns, and never lets one out through the wall", () => {
    const balls = settle(makeBalls());
    let highest = Infinity;
    let angle = 0;
    for (let i = 0; i < 240 * 8; i += 1) {
      angle += DRUM.turn / 240;
      step(balls, 1 / 240, DRUM.turn, angle);
      highest = Math.min(highest, ...balls.map((b) => b.y));
      expect(inDrum(balls)).toBe(true);
    }
    expect(highest).toBeLessThan(-8);
    expect(lowest(balls)).toBeGreaterThan(0);
  });
});

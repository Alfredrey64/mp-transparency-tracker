import { describe, it, expect } from "vitest";
import { lordsSeats } from "./lordsSeats";

describe("the seats of the House of Lords picture", () => {
  it("places every seat once, inside the drawing, left to right", () => {
    for (const n of [1, 26, 650, 809, 900]) {
      const { seats, size } = lordsSeats(n);
      expect(seats).toHaveLength(n);
      expect(new Set(seats.map((s) => `${s.x},${s.y}`)).size).toBe(n);
      expect(seats.every((s) => s.x >= 0 && s.x <= 1000 && s.y >= 0 && s.y <= 501)).toBe(true);
      expect(size).toBeGreaterThan(0);
    }
    const { seats } = lordsSeats(809);
    expect(seats[0].x).toBeLessThan(seats.at(-1).x);
  });
});

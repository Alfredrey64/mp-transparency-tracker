import { describe, it, expect } from "vitest";
import { orbitPoint, ORBIT } from "./orbit";

describe("the satellite's orbit", () => {
  it("is in front on the near half and larger there", () => {
    const near = orbitPoint(Math.PI / 2);
    const far = orbitPoint(-Math.PI / 2);
    expect(near.behind).toBe(false);
    expect(far.behind).toBe(true);
    expect(near.scale).toBeGreaterThan(far.scale);
  });

  it("is hidden only when the earth is in the way", () => {
    expect(orbitPoint(-Math.PI / 2).hidden).toBe(true);
    expect(orbitPoint(Math.PI / 2).hidden).toBe(false);
    expect(orbitPoint(Math.PI + 0.02).hidden).toBe(false);
  });

  it("stays inside the drawing", () => {
    for (let t = 0; t < 6.3; t += 0.1) {
      const p = orbitPoint(t);
      expect(p.x).toBeGreaterThan(8);
      expect(p.x).toBeLessThan(192);
      expect(p.y).toBeGreaterThan(8);
      expect(p.y).toBeLessThan(132);
    }
    expect(ORBIT.globe).toBeLessThan(ORBIT.rx);
  });
});

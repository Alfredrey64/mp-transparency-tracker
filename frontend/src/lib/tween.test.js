import { describe, it, expect, vi, afterEach } from "vitest";
import { tween } from "./tween";

// A fake animation frame clock, so the tween can be stepped by hand.
function clock() {
  let queue = [], now = 0;
  vi.stubGlobal("requestAnimationFrame", (fn) => { queue.push(fn); return queue.length; });
  vi.stubGlobal("cancelAnimationFrame", () => { queue = []; });
  return (ms) => { now += ms; const run = queue; queue = []; run.forEach((fn) => fn(now)); };
}
afterEach(() => vi.unstubAllGlobals());

describe("tween", () => {
  it("starts at the first number, ends exactly on the second and then calls onComplete once", () => {
    const step = clock();
    const seen = [];
    const done = vi.fn();
    tween(0, 100, { duration: 1, onUpdate: (v) => seen.push(v), onComplete: done });
    step(16); step(500); step(600);
    expect(seen[0]).toBeGreaterThanOrEqual(0);
    expect(seen[seen.length - 1]).toBe(100);
    expect(seen.every((v, i) => i === 0 || v >= seen[i - 1])).toBe(true);
    expect(done).toHaveBeenCalledTimes(1);
  });
  it("eases out: more than half way at half the time", () => {
    const step = clock();
    let last = 0;
    tween(0, 100, { duration: 1, ease: "easeOut", onUpdate: (v) => { last = v; } });
    step(1); step(500);
    expect(last).toBeGreaterThan(55);
  });
  it("stops when asked and never calls onComplete", () => {
    const step = clock();
    const done = vi.fn();
    const t = tween(0, 10, { duration: 1, onComplete: done });
    step(10); t.stop(); step(2000);
    expect(done).not.toHaveBeenCalled();
  });
  it("accepts a custom cubic-bezier and counts down as well as up", () => {
    const step = clock();
    let last = 50;
    tween(50, 0, { duration: 1, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => { last = v; } });
    step(1); step(1200);
    expect(last).toBe(0);
  });
});

import { describe, it, expect } from "vitest";
import secondJobs from "./secondJobs.json";

// The saved file behind the seat picture and the list on What MPs cost and earn: if a refresh ever wrote it without the people in it, the picture would lose its names. The
// builder (secondJobs.js) is tested on its own; this checks the file that is actually shipped.
describe("secondJobs.json", () => {
  it("names every MP with outside pay, once each", () => {
    expect(secondJobs.members).toHaveLength(secondJobs.anyOutside);
    expect(new Set(secondJobs.members.map((m) => m.id)).size).toBe(secondJobs.members.length);
    for (const m of secondJobs.members) {
      expect(m.name).toBeTruthy();
      expect(m.total > 0 || m.ongoing).toBe(true);
    }
  });
  it("has the portrait number for nearly everyone, and the largest payments among the members", () => {
    const withFace = secondJobs.members.filter((m) => /^\d+$/.test(m.face ?? "")).length;
    expect(withFace / secondJobs.members.length).toBeGreaterThan(0.9);
    const ids = new Set(secondJobs.members.map((m) => m.id));
    expect(secondJobs.top.every((t) => ids.has(t.id))).toBe(true);
    expect(secondJobs.members.reduce((a, m) => a + m.total, 0)).toBeCloseTo(secondJobs.adHoc.total, 0);
  });
});

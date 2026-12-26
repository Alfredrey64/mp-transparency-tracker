import { describe, expect, it } from "vitest";
import { CHANGES, TOPICS } from "./comingChanges";

// The list is typed by hand, so its shape is checked here and its facts against the source pages by the weekly content check (scripts/coming-changes-lib.mjs).
describe("the typed list of coming changes", () => {
  it("gives every entry a subject, a real date, plain words and an official source", () => {
    for (const c of CHANGES) {
      expect(TOPICS[c.topic], c.id).toBeDefined();
      expect(new Date(`${c.date}T12:00:00Z`).toISOString().slice(0, 10), c.id).toBe(c.date);
      for (const words of [c.title, c.line, c.who, c.source[0]]) expect(words.length, c.id).toBeGreaterThan(2);
      expect(c.source[1], c.id).toMatch(/^https:\/\/www\.(gov\.uk|ofgem\.gov\.uk)\//);
    }
    expect(new Set(CHANGES.map((c) => c.id)).size).toBe(CHANGES.length);
  });
});

import { describe, expect, it } from "vitest";
import * as data from "../../data/watchingExamples";
import { MOMENTS } from "../../data/watchingMoments";
import { anchor, scene } from "./commonsScene";
import { realSay, recordFor } from "./realWords";

describe("the real examples", () => {
  it("has one for every moment of the day, with its date and somewhere to read it", () => {
    for (const m of MOMENTS) {
      const r = recordFor(m.key, data);
      expect(r, m.key).toBeTruthy();
      expect(r.date, m.key).toMatch(/^20\d\d-\d\d-\d\d$/);
      expect(r.url, m.key).toMatch(/^https:\/\/(hansard|votes)\.parliament\.uk\//);
      expect(r.about.length, m.key).toBeGreaterThan(30);
    }
  });

  it("puts something on the picture at every moment drawn in the Chamber", () => {
    for (const m of MOMENTS.filter((x) => !["bells", "lobbies"].includes(x.key))) {
      const r = recordFor(m.key, data);
      const bubbles = m.beats.flatMap((_, i) => realSay(i, r));
      expect(bubbles.length > 0 || Boolean(r.tag), m.key).toBe(true);
    }
  });

  it("gives a list of bubbles for each stage, short enough to read, hung on someone who is in the picture", () => {
    for (const m of MOMENTS) {
      const r = recordFor(m.key, data);
      if (!r.say) continue;
      expect(r.say.length, m.key).toBe(m.beats.length);
      m.beats.forEach((_, beat) => {
        const s = scene(m.key, beat);
        for (const b of realSay(beat, r)) {
          expect(b.words || b.note, `${m.key} ${beat}`).toBeTruthy();
          expect((b.words ?? "").length, `${m.key} ${beat}`).toBeLessThanOrEqual(95);
          expect((b.note ?? "").length, `${m.key} ${beat}`).toBeLessThanOrEqual(60);
          if (b.as === "speaker" || b.as === "teller" || /^(gov|opp)side/.test(b.as)) continue;
          expect(s.actors[b.as], `${m.key} ${beat}: ${b.as} is not in the scene`).toBeTruthy();
          expect(anchor(b.as, s).every(Number.isFinite)).toBe(true);
        }
      });
    }
  });
});

import { describe, expect, it } from "vitest";
import { MOMENTS, PARTS } from "../../data/watchingMoments";
import { anchor, camera, placeOf, PRAYERS_AT, project, scene, SEATED_AT, SEATS, STAIRS, VIEW } from "./commonsScene";

describe("the picture of the Commons", () => {
  it("has a heading for every moment, and keeps the moments in the order of the day", () => {
    const order = MOMENTS.map((m) => PARTS.findIndex((p) => p.key === m.part));
    expect(order.every((n) => n >= 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(new Set(MOMENTS.map((m) => m.key)).size).toBe(MOMENTS.length);
  });

  it("hangs every speech bubble inside the picture, at every stage of every moment", () => {
    for (const m of MOMENTS) {
      m.beats.forEach((b, beat) => {
        const s = scene(m.key, beat);
        for (const [who] of b.say ?? []) {
          if (who === "speaker" || who === "teller" || /^(gov|opp)side/.test(who)) continue;
          expect(s.actors[who], `${m.key} ${beat}: ${who} is not in the scene`).toBeTruthy();
          const seat = SEATS.find((p) => p.id === s.actors[who]);
          expect(placeOf(seat, s).gone, `${m.key} ${beat}: ${who} has left the room`).toBeFalsy();
        }
        for (const [who] of b.say ?? []) {
          const [x, y] = anchor(who, s);
          expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(VIEW.w);
          expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(VIEW.h);
        }
      });
    }
  });

  it("puts the government on the Speaker's right, which is the left of the picture", () => {
    for (const p of SEATS) expect(project(p.x, p.y, p.z)[0] < 400).toBe(p.side === "g");
  });

  it("brings tellers to the Table for the result", () => {
    expect(scene("result", 0).tellers).toBe(0);
    expect(scene("result", 2).tellers).toBe(4);
  });

  const stages = () => Array.from({ length: SEATED_AT + 1 }, (_, beat) => scene("prayers", beat));

  it("keeps the procession out of the Table, and has the Serjeant lay the Mace on it before prayers", () => {
    for (const [beat, { walkers, mace }] of stages().entries()) {
      for (const p of [walkers.speaker, walkers.serjeant, walkers.chaplain]) expect(Math.abs(p.x) < 0.8 && p.z > 8.8 && p.z < 13.2, `beat ${beat}`).toBe(false);
      expect(mace).toBe(beat >= 2);
    }
    expect(PRAYERS_AT).toBeGreaterThan(2);
  });

  it("has every MP stand and face their bench for prayers, and only then", () => {
    stages().forEach((s, beat) => {
      expect(s.turned, `beat ${beat}`).toBe(beat === PRAYERS_AT);
      expect(s.up.size, `beat ${beat}`).toBe(beat === PRAYERS_AT ? SEATS.length : 0);
    });
  });

  it("never walks two of the procession into each other, or into the front bench", () => {
    for (const [beat, { walkers }] of stages().entries()) {
      const all = [walkers.speaker, walkers.serjeant, walkers.chaplain];
      for (let i = 0; i < all.length; i += 1) {
        for (let j = i + 1; j < all.length; j += 1) expect(Math.abs(all[i].x - all[j].x) > 0.5 || Math.abs(all[i].z - all[j].z) > 0.6, `beat ${beat}: ${i} and ${j}`).toBe(true);
        if (all[i].z < 13) expect(Math.abs(all[i].x) + 0.29, `beat ${beat}`).toBeLessThanOrEqual(2.15);
      }
    }
  });

  it("takes the Speaker up the stairs in one unbroken climb, with no floating from the floor to the chair", () => {
    const all = stages();
    const climbing = all.map((s, beat) => (s.walkers.climbing ? beat : null)).filter((beat) => beat !== null);
    expect(climbing).toHaveLength(1);
    const [at] = climbing;
    expect(all[at - 1].walkers.speaker.y).toBe(0);
    expect(all[at].walkers.speaker.y).toBe(STAIRS.at(-1).top);
    expect(all.at(-1).walkers.speaker.y).toBe(STAIRS.at(-1).top);
  });

  it("lets a backbencher speak from their own place, and sends only front-benchers to the despatch box", () => {
    for (const key of ["number", "urgent", "pmqs", "adjourn"]) {
      for (let beat = 0; beat < 4; beat += 1) for (const id of scene(key, beat).at.keys()) expect(SEATS.find((p) => p.id === id).tier, `${key} ${id}`).toBe(0);
    }
  });

  it("never lets the camera stray outside the picture, on a wide screen or a phone", () => {
    for (const frame of [{ x: 0, w: VIEW.w }, { x: 90, w: 620 }]) {
      for (const m of MOMENTS) {
        m.beats.forEach((_, beat) => {
          const c = camera(scene(m.key, beat).cam, frame);
          // the drawing's own edges, once moved, still cover the frame
          expect(frame.x * c.zoom + c.x).toBeLessThanOrEqual(frame.x + 0.01);
          expect((frame.x + frame.w) * c.zoom + c.x).toBeGreaterThanOrEqual(frame.x + frame.w - 0.01);
          expect(c.y).toBeLessThanOrEqual(0.01);
          expect(VIEW.h * c.zoom + c.y).toBeGreaterThanOrEqual(VIEW.h - 0.01);
        });
      }
    }
  });

  it("stands up only some MPs when they bob, never the whole House", () => {
    for (const beat of [1, 3]) {
      const n = scene("bobbing", beat).up.size;
      expect(n).toBeGreaterThan(5);
      expect(n).toBeLessThan(SEATS.length / 2);
    }
  });

  it("is the same every time it is drawn", () => {
    expect([...scene("bobbing", 1).up]).toEqual([...scene("bobbing", 1).up]);
  });
});

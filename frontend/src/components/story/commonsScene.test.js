import { describe, expect, it } from "vitest";
import { MOMENTS, PARTS } from "../../data/watchingMoments";
import { anchor, camera, placeOf, project, scene, SEATED_AT, SEATS, STAIRS, VIEW } from "./commonsScene";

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
          if (who === "speaker" || /^(gov|opp)side/.test(who)) continue;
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

  it("keeps the procession out of the Table, and lays the Mace on it only once the Speaker is in the chair", () => {
    for (let beat = 0; beat <= SEATED_AT; beat += 1) {
      const { walkers, mace } = scene("prayers", beat);
      for (const p of [walkers.speaker, walkers.serjeant]) {
        const inTable = Math.abs(p.x) < 0.8 && p.z > 8.8 && p.z < 13.2;
        expect(inTable, `beat ${beat}`).toBe(false);
      }
      expect(mace).toBe(beat >= SEATED_AT);
    }
  });

  it("has the Serjeant lead on the bench side, so the two never cross", () => {
    for (let beat = 0; beat <= SEATED_AT; beat += 1) {
      const { speaker, serjeant } = scene("prayers", beat).walkers;
      // side by side they keep their sides; once the Speaker has gone past, they are well apart in depth instead
      if (speaker.z - serjeant.z < 3) expect(serjeant.x, `beat ${beat}`).toBeLessThan(speaker.x);
      // and neither walks into the government front bench, whose inner edge is 2.15 from the middle
      if (speaker.z < 13) for (const p of [speaker, serjeant]) expect(p.x - 0.29, `beat ${beat}`).toBeGreaterThanOrEqual(-2.15);
    }
  });

  it("takes the Speaker up the stairs a step at a time, with no floating from the floor to the chair", () => {
    let height = 0;
    for (let beat = 0; beat <= SEATED_AT; beat += 1) {
      const next = scene("prayers", beat).walkers.speaker.y;
      expect(next - height, `beat ${beat}`).toBeGreaterThanOrEqual(0);
      expect(next - height, `beat ${beat}`).toBeLessThanOrEqual(0.4);
      height = next;
    }
    expect(height).toBe(STAIRS.at(-1).top);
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

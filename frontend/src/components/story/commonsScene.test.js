import { describe, expect, it } from "vitest";
import { MOMENTS, PARTS } from "../../data/watchingMoments";
import { anchor, placeOf, project, scene, SEATS, VIEW } from "./commonsScene";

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
          if (who === "speaker" || who === "govside" || who === "oppside") continue;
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

  it("empties the benches for a vote and brings tellers to the Table for the result", () => {
    expect(scene("lobbies", 1).gone.size).toBe(SEATS.length);
    expect(scene("result", 0).tellers).toBe(0);
    expect(scene("result", 2).tellers).toBe(4);
  });

  it("is the same every time it is drawn", () => {
    expect([...scene("bobbing", 1).up]).toEqual([...scene("bobbing", 1).up]);
  });
});

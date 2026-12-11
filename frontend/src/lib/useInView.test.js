import { describe, it, expect } from "vitest";
import { enough } from "./useInView";

const entry = (ratio, height, shown, screen = 800) => ({ intersectionRatio: ratio, boundingClientRect: { height }, intersectionRect: { height: shown }, rootBounds: { height: screen } });

describe("when a picture counts as in view", () => {
  it("accepts the asked-for share of an ordinary picture, and not less", () => {
    expect(enough(entry(0.3, 400, 120), 0.25)).toBe(true);
    expect(enough(entry(0.1, 400, 40), 0.25)).toBe(false);
  });

  it("accepts a picture too tall to show that share once a third of the screen is filled by it", () => {
    // 22 industry cards on a phone: 4,100 px tall, so 25% would be more than the 700 px screen, and it used to stay blank for ever
    expect(enough(entry(0.17, 4100, 700, 700), 0.25)).toBe(true);
    expect(enough(entry(0.02, 4100, 80, 700), 0.25)).toBe(false);
  });

  it("accepts a picture a little shorter than the screen's reach once 40% of the screen is filled by it", () => {
    // 1,900 px tall at 30%: 570 px would be needed, more than a 640 px phone shows after its page furniture
    expect(enough(entry(0.17, 1900, 330, 640), 0.3)).toBe(true);
    expect(enough(entry(0.1, 1900, 190, 640), 0.3)).toBe(false);
  });

  it("does not loosen the rule for a small picture", () => {
    expect(enough(entry(0.2, 500, 100, 800), 0.25)).toBe(false);
  });
});

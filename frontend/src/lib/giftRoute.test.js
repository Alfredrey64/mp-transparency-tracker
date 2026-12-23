import { describe, expect, it } from "vitest";
import { giftRoute, GIVERS } from "./giftRoute";

describe("giftRoute", () => {
  it("leaves £500 or less outside the law, whoever gives it", () => {
    for (const g of GIVERS) expect(giftRoute(g.key, 500).end).toBe("ignored");
    expect(giftRoute("voter", 501).end).toBe("kept");
  });
  it("sends back a gift from a source that is not allowed", () => {
    for (const key of ["abroad", "charity", "unknown"]) expect(giftRoute(key, 20000)).toMatchObject({ stop: 1, end: "back", answers: [true, false] });
    expect(giftRoute("unknown", 600).say).toContain("Treasury");
  });
  it("publishes only above the threshold", () => {
    expect(giftRoute("union", 11180).end).toBe("kept");
    expect(giftRoute("company", 11181)).toMatchObject({ stop: 2, end: "published", answers: [true, true, true] });
  });
});

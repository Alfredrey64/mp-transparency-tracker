import { describe, it, expect } from "vitest";
import NOW from "../data/lordsNow.json";
import { lordsViews } from "./lordsViews";

describe("the ways of colouring the Lords", () => {
  it("each adds up to every member", () => {
    for (const v of lordsViews(NOW)) expect(v.groups.reduce((t, g) => t + g.n, 0), v.key).toBe(NOW.total);
  });
});

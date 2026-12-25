import { describe, it, expect } from "vitest";
import { gaps, portraitCopies } from "./portrait-copies.mjs";
import { hdPortraitUrl, hqPortraitUrl, faceSources } from "../src/lib/portrait";

describe("the list of saved sharp copies", () => {
  it("writes ids as the gaps between them, in order", () => {
    expect(gaps([40, 4, 5])).toBe("4 1 z");
  });

  it("asks only for copies that are saved", () => {
    expect(JSON.parse(portraitCopies(`${import.meta.dirname}/..`).__HD_COPIES__).length).toBeGreaterThan(1000);
    // member 172 is a sitting MP with every copy; no member has the last id
    expect(hdPortraitUrl("/portraits/172.webp")).toBe("/portraits/hd/172.webp");
    expect(hqPortraitUrl("/portraits/999999.webp")).toBeNull();
    expect(faceSources("/portraits/999999.webp", 140)).toEqual(["/portraits/999999.webp"]);
  });
});

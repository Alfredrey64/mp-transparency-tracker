import { describe, it, expect } from "vitest";
import { MOTIFS, partyEmblem } from "./partyEmblem";

describe("partyEmblem", () => {
  it("gives any party a colour and a pattern, the same every time", () => {
    const one = partyEmblem("A Party Nobody Has Heard Of");
    expect(one.colour).toMatch(/^#[0-9A-F]{6}$/i);
    expect(MOTIFS).toContain(one.motif);
    expect(partyEmblem("A Party Nobody Has Heard Of")).toEqual(one);
  });
  it("keeps a colour the site already holds", () => {
    expect(partyEmblem("Alliance - Alliance Party of Northern Ireland", "#F6CB2F").colour).toBe("#F6CB2F");
  });
});

import { describe, it, expect } from "vitest";
import { arrange, mixed, OWN, OWN_FLAGGED } from "./newsPick";
import { STANCE } from "./newsStance";
import { SOURCES } from "./newsFeeds";

const story = (...sources) => ({ outlets: sources.length, at: 0, items: sources.map((source, i) => ({ source, at: 100 - i, link: `${source}${i}` })) });

describe("arrange", () => {
  it("puts the BBC's headline first and a flagged outlet's last", () => {
    expect(arrange([story("gbnews", "sky", "bbc")])[0].items.map((i) => i.source)).toEqual(["bbc", "sky", "gbnews"]);
  });
  it("limits how many stories of its own each outlet adds, a flagged one most tightly", () => {
    const out = arrange([...Array.from({ length: 12 }, () => story("gbnews")), ...Array.from({ length: 12 }, () => story("sky"))]);
    expect(out.filter((s) => !s.spare && s.items[0].source === "gbnews")).toHaveLength(OWN_FLAGGED);
    expect(out.filter((s) => !s.spare && s.items[0].source === "sky")).toHaveLength(OWN);
  });
  it("never sets aside a story that others are carrying", () => {
    expect(arrange(Array.from({ length: 9 }, () => story("gbnews", "mirror"))).some((s) => s.spare)).toBe(false);
  });
});

describe("mixed", () => {
  it("leads with the BBC and does not run one outlet twice where another is waiting", () => {
    const out = mixed([story("sky"), story("sky"), story("mirror"), story("bbc")]).map((s) => s.items[0].source);
    expect(out[0]).toBe("bbc");
    expect(out.some((s, i) => i && s === out[i - 1])).toBe(false);
  });
});

describe("STANCE", () => {
  it("has a label for every outlet read", () => {
    for (const s of SOURCES) expect(STANCE[s.key]?.tag, s.key).toBeTruthy();
  });
});

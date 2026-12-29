import { describe, expect, it } from "vitest";
import { campOf, comparable, compareWords, keyOf, onlyPhrases, sameHeadlines } from "./headlineWords";
import { SOURCES } from "./newsFeeds";

const items = [
  { source: "bbc", title: "Rail fares to be capped next year" },
  { source: "sky", title: "Cap on rail fare rises announced" },
  { source: "mirror", title: "Victory for commuters as rail fares capped" },
];

describe("comparing headlines", () => {
  it("treats the forms of a word as one", () => {
    expect(keyOf("Fares,")).toBe(keyOf("fare"));
    expect(keyOf("Labour’s")).toBe("labour");
  });

  it("marks what most share and what only one says, and keeps every letter of the headline", () => {
    const got = compareWords(items);
    expect(got.common.map((c) => [c.word.toLowerCase().replace(/s$/, ""), c.n])).toEqual(expect.arrayContaining([["rail", 3], ["fare", 3], ["capped", 2]]));
    const mirror = got.items[2];
    expect(mirror.parts.map((p) => p.text).join("")).toBe(items[2].title);
    const kindOf = (word) => mirror.parts.find((p) => p.text === word).kind;
    expect(kindOf("rail")).toBe("shared");
    expect(kindOf("commuters")).toBe("only");
    expect(kindOf("as")).toBeNull();
  });

  it("puts every outlet read in one camp", () => {
    for (const s of SOURCES) expect(["broadcast", "lab", "con", "sided", "other"]).toContain(campOf(s.key));
    expect(campOf("bbc")).toBe("broadcast");
    expect(campOf("gbnews")).toBe("broadcast");
    expect(campOf("express")).toBe("con");
    expect(campOf("guido")).toBe("sided");
  });

  it("offers only stories with more than one headline, widest first", () => {
    const story = (n, at) => ({ at, items: Array.from({ length: n }, (_, i) => ({ source: `s${i}` })) });
    expect(comparable([story(2, 9), story(1, 8), story(3, 1), story(5, 0)]).map((s) => s.items.length)).toEqual([5, 3, 2]);
  });

  it("gathers neighbouring words that only one headline used into phrases", () => {
    const part = (text, kind = null) => ({ text, kind });
    expect(onlyPhrases([part("Burnham", "shared"), part(" "), part("Donald", "only"), part(" "), part("Trump,", "only"), part(" "), part("produced", "only"), part(" "), part("no", null), part(" "), part("‘proof’", "only")])).toEqual(["Donald Trump", "produced", "proof"]);
  });

  it("gathers headlines printed word for word, whatever their punctuation", () => {
    const got = sameHeadlines([{ source: "a", title: "UK has not seen ‘evidence’" }, { source: "b", title: "Something else" }, { source: "c", title: "UK has not seen 'evidence'" }]);
    expect(got.map((g) => g.map((i) => i.source))).toEqual([["a", "c"], ["b"]]);
  });
});

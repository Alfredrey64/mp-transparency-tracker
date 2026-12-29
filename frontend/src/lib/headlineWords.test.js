import { describe, expect, it } from "vitest";
import { campOf, choiceScore, comparable, compareWords, keyOf, sameEvent, sameHeadlines } from "./headlineWords";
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

  it("marks what most share, and keeps every letter of the headline", () => {
    const got = compareWords(items);
    expect(got.common.map((c) => [c.word.toLowerCase().replace(/s$/, ""), c.n])).toEqual(expect.arrayContaining([["rail", 3], ["fare", 3], ["capped", 2]]));
    const mirror = got.items[2];
    expect(mirror.parts.map((p) => p.text).join("")).toBe(items[2].title);
    const kindOf = (word) => mirror.parts.find((p) => p.text === word).kind;
    expect(kindOf("rail")).toBe("shared");
    expect(kindOf("commuters")).toBeNull();
    expect(kindOf("Victory")).toBeNull();
  });

  it("marks words that carry a judgement, and different words for one thing", () => {
    const got = compareWords([
      { source: "bbc", title: "US strikes on Cuba questioned by ministers" },
      { source: "mail", title: "Fury as US bombing of Cuba continues" },
    ]);
    expect(got.items[1].loaded).toEqual(["fury"]);
    expect(got.items[0].loaded).toEqual([]);
    expect(got.swaps.map((s) => [s.about, s.uses.map((u) => u.word).sort()])).toEqual([["The action", ["bombing", "strikes"]]]);
    expect(got.items[0].parts.find((p) => p.text === "strikes").kind).toBe("swap");
  });

  it("does not call it a choice where one headline simply used both words", () => {
    const got = compareWords([{ source: "a", title: "Strike on Cuba: attack condemned" }, { source: "b", title: "Cuba strike condemned" }]);
    expect(got.swaps).toEqual([]);
  });
  it("puts every outlet read in one camp", () => {
    for (const s of SOURCES) expect(["broadcast", "lab", "con", "sided", "other"]).toContain(campOf(s.key));
    expect(campOf("bbc")).toBe("broadcast");
    expect(campOf("gbnews")).toBe("broadcast");
    expect(campOf("express")).toBe("con");
    expect(campOf("guido")).toBe("sided");
  });

  const story = (at, ...titles) => ({ at, items: titles.map((title, i) => ({ source: `s${i}`, title, link: `l${at}-${i}` })) });

  it("drops a headline that only shares a few words with a story about something else", () => {
    const [got] = sameEvent([story(1,
      "Christmas gift for 11,000 criminals as Labour lets them spend festive period at home",
      "Burnham facing fury as Labour lets 11,000 criminals out before Christmas",
      "Spend the money on your heating instead of on my gift: how soaring bills affect Christmas plans",
    )]);
    expect(got.items.map((i) => i.source)).toEqual(["s0", "s1"]);
  });

  it("offers only stories that are one event and show a difference in wording, the plainest first", () => {
    const same = story(3, "Miliband says UK cannot support US strikes on Cuba", "UK cannot support US strikes on Cuba, Miliband says");
    const one = story(2, "Rail fare cap announced for commuters", "Victory as rail fare cap announced for commuters");
    const two = story(1, "Prisoners to be released before Christmas", "Fury as thousands of criminals released before Christmas");
    expect(choiceScore(same.items)).toBe(0);
    expect(comparable([same, one, two, story(0, "A story on its own")]).map((s) => s.at)).toEqual([1]);
  });

  it("gathers headlines printed word for word, whatever their punctuation", () => {
    const got = sameHeadlines([{ source: "a", title: "UK has not seen ‘evidence’" }, { source: "b", title: "Something else" }, { source: "c", title: "UK has not seen 'evidence'" }]);
    expect(got.map((g) => g.map((i) => i.source))).toEqual([["a", "c"], ["b"]]);
  });
});

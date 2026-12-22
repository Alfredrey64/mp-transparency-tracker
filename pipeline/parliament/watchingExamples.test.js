import { describe, expect, it } from "vitest";
import { adjournLines, clip, friendLines, likelyDivisions, orderLines, pmqsLines, sensitive, toThePoint } from "./watchingExamples.js";

const said = (who, text, tag = "hs_Para") => ({ ItemType: "Contribution", HRSTag: tag, AttributedTo: who, Value: text });
const debate = (...items) => ({ Items: items });

describe("real examples for Watching Parliament", () => {
  it("cuts words short without changing them, and does not stop at the full stop in “hon.”", () => {
    expect(clip("Short and whole.", 58)).toBe("Short and whole.");
    expect(clip("I thank the hon. Gentleman for giving notice of his point of order. I assume that he has informed the Prime Minister.", 80)).toBe("I thank the hon. Gentleman for giving notice of his point of order.");
    expect(clip("One very long sentence that goes on and on without any stop at all until the end", 30)).toMatch(/…$/);
  });

  it("marks what it leaves out when it skips to the question", () => {
    expect(toThePoint("Merry Christmas, Mr Speaker. The Secretary of State says so. Will she think again?", true)).toBe("…Will she think again?");
    expect(toThePoint("Thank you, Mr Speaker. I will.")).toBe("…I will.");
    expect(toThePoint("I will.")).toBe("I will.");
  });

  it("passes over anything about death or violence", () => {
    expect(sensitive("HMP Woodhill: Deaths")).toBe(true);
    expect(sensitive("an award for the shot-putter")).toBe(true);
    expect(sensitive("Order. We do not use props.")).toBe(false);
    expect(orderLines(debate(said("Mr Speaker", "Order. Do not attack each other.")))).toBeNull();
  });

  it("follows the two questions of whoever the Speaker calls for the Opposition", () => {
    const lines = pmqsLines(debate(
      said("Mr Speaker", "I call the Leader of the Opposition."),
      said("Ann Able (Somewhere) (Con)", "Thank you, Mr Speaker. Will she explain?"), said("The Prime Minister (Bea Bold)", "I will."),
      said("Ann Able", "Why not now?"), said("Bea Bold", "Because."),
    ));
    expect(lines.map((l) => [l.as, l.words])).toEqual([["loto", "…Will she explain?"], ["pm", "I will."], ["loto", "Why not now?"], ["pm", "Because."]]);
  });

  it("finds a friend and somebody who is not one", () => {
    const lines = friendLines(debate(said("Ann Able", "My hon. Friend is right."), said("Cal Cole", "Does the hon. Lady agree?")));
    expect(lines.map((l) => l.words)).toEqual(["My hon. Friend is right.", "Does the hon. Lady agree?"]);
  });

  it("knows the last debate of the day by its motion, and drops the mark for a declared interest", () => {
    const lines = adjournLines(debate(said(null, "Motion made, and Question proposed, That this House do now adjourn.— (A Whip.)"), said("Dee Dale (Town) (Lab) [R]", "I am glad to raise this.")));
    expect(lines[1].who).toBe("Dee Dale (Town) (Lab)");
  });

  it("picks votes walked through the lobbies, preferring those the Ayes won", () => {
    const d = (DivisionId, AyeCount, NoCount, IsDeferred = false) => ({ DivisionId, AyeCount, NoCount, IsDeferred, Title: "A motion" });
    expect(likelyDivisions([d(1, 357, 104, true), d(2, 79, 279), d(3, 301, 94), d(4, 2, 300)]).map((x) => x.DivisionId)).toEqual([3, 2]);
  });
});

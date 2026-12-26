import { describe, it, expect } from "vitest";
import { choose, clip, exampleFrom, findExchange, motionWording, oppositionMotion, plainText, tidyOpening } from "./frontbench-examples.js";

const said = (order, member, attributed, value) => ({ ItemType: "Contribution", OrderInSection: order, MemberId: member, AttributedTo: attributed, Value: value, ExternalId: `c${order}` });
const question = "Does the Minister accept that the plan will cost households more next year, and will he publish the figures before the House votes on it?";
const answer = "I do not accept that. The figures will be published alongside the regulations, and households will be better off as a result of them.";

describe("front bench examples", () => {
  it("reads the words without the markup", () => {
    expect(plainText("Households&rsquo; bills<br/>are <em>up</em> &#163;5")).toBe("Households’ bills are up £5");
  });

  it("cuts at a sentence and says that it did", () => {
    expect(clip("One thing. Another thing. A third thing that runs on.", 26)).toEqual({ text: "One thing. Another thing.", cut: true });
    expect(clip("Short.", 26)).toEqual({ text: "Short.", cut: false });
  });

  it("drops question numbers and greetings from the front", () => {
    expect(tidyOpening(`T1. Thank you very much, Mr Speaker. ${question}`)).toEqual({ text: question, greeted: true });
  });

  it("pairs a shadow's question with the minister who answers next, past the chair", () => {
    const items = [
      said(1, 9, "The Secretary of State for Health (Ann Minister)", "A statement."),
      said(2, 1, "Madam Deputy Speaker (A Chair)", "I call the shadow Secretary of State."),
      said(3, 5, "Sam Shadow (Somewhere) (Con)", question),
      said(4, 9, "Ann Minister", answer),
    ];
    const found = findExchange(items, 5);
    expect([found.asked.text, found.reply.text, found.replyTitle]).toEqual([question, answer, "Secretary of State for Health"]);
    expect(findExchange([said(1, 5, "Sam Shadow", question), said(2, 7, "A Backbencher (Lab)", answer)], 5)).toBeNull();
  });

  it("only takes question time, and only when something is asked", () => {
    const items = [said(1, 5, "Sam Shadow (Con)", question), said(2, 9, "The Minister for Health (Ann Minister)", answer)];
    const overview = { HRSTag: "hs_8Question", Date: "2026-12-07T00:00:00", Title: "Engagements", ExtId: "D" };
    const made = exampleFrom({ overview, items }, { id: 5 }, new Set());
    expect(made).toMatchObject({ topic: "Prime Minister’s Questions", date: "2026-12-07", questionCut: false, answerCut: false });
    expect(made.url).toBe("https://hansard.parliament.uk/Commons/2026-12-07/debates/D/Engagements#contribution-c1");
    expect(exampleFrom({ overview: { ...overview, HRSTag: "hs_2cStatement" }, items }, { id: 5 }, new Set())).toBeNull();
  });

  it("prefers a quote that stands on its own, one for each shadow", () => {
    const e = (id, q, date) => ({ shadow: { id }, question: q, answer, date, questionCut: false, answerCut: false });
    expect(choose([e(1, "She is welcome to it?", "2026-12-09"), e(1, question, "2026-12-01")]).map((x) => x.question)).toEqual([question]);
  });

  it("counts only the official opposition's own motions", () => {
    const division = { DivisionId: 3, Date: "2026-12-09T19:00:00", Title: "Opposition day: rail fares", AyeCount: 90, NoCount: 300, AyeTellers: [{ Party: "Conservative" }] };
    expect(oppositionMotion(division, "Conservative")).toEqual({ id: 3, date: "2026-12-09", title: "Rail fares", ayes: 90, noes: 300 });
    expect(oppositionMotion({ ...division, AyeTellers: [{ Party: "Liberal Democrat" }] }, "Conservative")).toBeNull();
    expect(oppositionMotion({ ...division, Title: "Government Amendment to Opposition day debate on rail" }, "Conservative")).toBeNull();
  });

  it("quotes what a motion called on the government to do", () => {
    const items = [said(1, 5, "Sam Shadow (Con)", "I beg to move,\r\n\r\nThat this House regrets the delay; calls on the Government to freeze rail fares; and further calls on the Government not to cut services.\r\n\r\nIt is a pleasure to open the debate and calls on the Government to do more.")];
    expect(motionWording(items)).toMatchObject({ mover: 5, asks: ["to freeze rail fares", "not to cut services"] });
    expect(motionWording([])).toBeNull();
  });
});

describe("a motion that only states a view", () => {
  it("is given as what it asked the House to say", () => {
    const item = { ItemType: "Contribution", MemberId: 1, ExternalId: "x", Value: "I beg to move,\r\nThat this House believes that taxes should be set here; further believes that control matters; and also believes that money is short.\r\n\r\nIt is a pleasure to open this debate." };
    expect(motionWording([item])).toMatchObject({ asks: [], says: ["believes that taxes should be set here", "believes that control matters", "believes that money is short"] });
  });
});

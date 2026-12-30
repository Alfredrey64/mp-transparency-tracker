import { describe, expect, it } from "vitest";
import { devicesIn, quoted } from "./headlineDevices";
import { choiceScore, compareWords } from "./headlineWords";

const keys = (title) => devicesIn(title).map((d) => d.key);
const found = (title, key) => devicesIn(title).find((d) => d.key === key)?.found;

describe("headline devices", () => {
  it("finds words in quotation marks and leaves apostrophes alone", () => {
    const t = "Minister’s plan branded ‘weak’ by Labour's own MPs";
    expect(quoted(t).map(([a, b]) => t.slice(a, b))).toEqual(["weak"]);
    expect(keys("Labour’s tax plan isn’t ready, says Reeves' team")).toEqual([]);
    expect(found("Swinney stance branded 'weak' as condemnation grows", "quote")).toEqual(["weak"]);
  });

  it("finds fighting talk, labels, unnamed voices and possibilities", () => {
    expect(found("Burnham declares war on rail bosses", "fight")).toEqual(["declares war"]);
    expect(found("Woke council bans bunting", "label")).toEqual(["woke"]);
    expect(found("Critics round on new plan", "voices")).toEqual(["critics"]);
    expect(found("Energy bills could double and may not fall", "maybe")).toEqual(["could", "may"]);
    expect(keys("Budget due in May, says Mrs May")).toEqual([]);
  });

  it("finds vivid images and shouted words, and leaves a statistical record and an acronym alone", () => {
    expect(found("Chancellor faces black hole", "picture")).toEqual(["black hole"]);
    expect(found("He set fire to YOUR cash", "shout")).toEqual(["your"]);
    expect(keys("A&E waits hit record low as NHS and NATO meet")).toEqual([]);
  });

  it("does not take quoted speech as the outlet talking to the reader", () => {
    expect(found("What the Budget means for your wallet", "you")).toEqual(["your"]);
    expect(keys("Minister: 'We will not back down'")).not.toContain("you");
  });

  it("notices a question and a run of like sounds, but not a person's name", () => {
    expect(keys("Is the NHS finished?")).toContain("question");
    expect(keys("Burnham's big benefits bonanza begins")).toContain("sound");
    expect(keys("Sir Simon Stevens steps down")).not.toContain("sound");
    expect(keys("Police unit in Channel crossings crackdown")).not.toContain("sound");
    expect(found("Another DECADE of this as £290MILLION goes", "shout")).toEqual(["decade", "million"]);
  });

  it("calls “illegal migrant” disputed and leaves an unlawful act alone", () => {
    expect(found("Unit tracking illegal migrants is cut", "disputed")).toEqual(["illegal migrants"]);
    const [a, b] = compareWords([{ source: "a", title: "Court rules the illegal strike must stop" }, { source: "b", title: "Team for illegal migrant cases halved" }]).items;
    expect(a.loaded).toEqual([]);
    expect(a.devices).toEqual([]);
    expect(b.devices.map((d) => d.key)).toEqual(["disputed"]);
  });

  it("tells an outlet's own loaded words from ones it is quoting, and grades the wording", () => {
    const [a, b] = compareWords([{ source: "a", title: "Ministers rubbish ‘nonsense’ claim about the dog" }, { source: "b", title: "Ministers answer questions about the dog" }]).items;
    expect(a.ownWords).toEqual([]);
    expect(a.quotedWords).toEqual(["nonsense"]);
    expect(b.tone).toBe(0);
    expect(compareWords([{ source: "a", title: "Fury as woke council declares war on bunting" }]).items[0].tone).toBe(2);
  });

  it("notices a verb that judges and a headline speaking for the whole country", () => {
    expect(found("Minister admits plan is late", "verb")).toEqual(["admits"]);
    expect(found("Brits poke fun at minister", "everyone")).toEqual(["brits"]);
    expect(keys("Minister says plan is late")).toEqual([]);
    expect(found("Minister claims cuts will save money", "verb")).toEqual(["claims"]);
    expect(keys("Benefit claims rise as storm claims lives")).not.toContain("verb");
  });

  it("marks the words in the headline and counts a fight word as a choice", () => {
    const items = [{ source: "a", title: "Ministers discuss rail fares with unions" }, { source: "b", title: "Ministers in battle with unions over rail fares" }];
    const got = compareWords(items);
    expect(got.items[1].parts.find((p) => p.text === "battle").kind).toBe("device");
    expect(got.items[1].parts.map((p) => p.text).join("")).toBe(items[1].title);
    expect(choiceScore(items)).toBe(1);
  });
});

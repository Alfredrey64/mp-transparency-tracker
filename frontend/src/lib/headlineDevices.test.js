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

  it("marks the words in the headline and counts a fight word as a choice", () => {
    const items = [{ source: "a", title: "Ministers discuss rail fares with unions" }, { source: "b", title: "Ministers in battle with unions over rail fares" }];
    const got = compareWords(items);
    expect(got.items[1].parts.find((p) => p.text === "battle").kind).toBe("device");
    expect(got.items[1].parts.map((p) => p.text).join("")).toBe(items[1].title);
    expect(choiceScore(items)).toBe(1);
  });
});

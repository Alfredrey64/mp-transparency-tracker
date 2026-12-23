import { describe, expect, it } from "vitest";
import { clauseNote, headingKey, memoSummary, reportSummary, toSentence } from "./officialText.js";

const report = [
  "Health Committee", "Contents", "Summary 3", "1 Introduction 5", "\f",
  "Summary",
  "Waiting lists for hearing tests have grown in every part of England.",
  "The Government should set a six week limit and publish figures each month.",
  "\f",
  "1 Introduction", "1. The inquiry opened in May.",
];

describe("reportSummary", () => {
  it("takes the text under the Summary heading and stops before the report itself", () => {
    const t = reportSummary(report);
    expect(t).toContain("Waiting lists for hearing tests");
    expect(t).toContain("six week limit");
    expect(t).not.toContain("inquiry opened");
  });
  it("finds nothing rather than guessing when there is no summary or numbered opening", () => {
    expect(reportSummary(["A letter from the Chair", "Dear Minister"])).toBeFalsy();
  });
});

describe("memoSummary", () => {
  it("takes what the memorandum says the instrument does", () => {
    const t = memoSummary(["1. Introduction", "1.1 This memorandum has been prepared by the Department.", "2. What does the legislation do?", "2.1 It raises the fee for a fishing licence from £30 to £33 a year, starting with licences bought on or after 1 April.", "3. Where does it apply?", "3.1 England."]);
    expect(t).toContain("raises the fee");
    expect(t).not.toContain("England.");
  });
});

describe("clauseNote", () => {
  it("finds a clause's commentary by its heading, whatever number it now has", () => {
    const lines = ["Commentary on provisions of Bill", "Clause 7: Appeals from magistrates' courts", "This clause means a person convicted by magistrates must ask a judge for permission before they can appeal to the Crown Court.", "Clause 8: Commencement", "This clause sets the date."];
    const t = clauseNote(lines, "Appeals from magistrates’ courts");
    expect(t).toContain("ask a judge for permission");
    expect(t).not.toContain("sets the date");
  });
  it("matches headings whatever the quotation marks and case", () => {
    expect(headingKey("Appeals from Magistrates’ Courts")).toBe(headingKey("appeals from magistrates' courts"));
  });
});

describe("toSentence", () => {
  it("cuts at the end of a sentence", () => {
    expect(toSentence("One sentence here. Another one that runs on and on and on.", 30)).toBe("One sentence here.");
  });
});

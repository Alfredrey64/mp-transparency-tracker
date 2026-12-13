import { describe, it, expect } from "vitest";
import { organisationsIn, roleNote } from "./organisationMatch";
import matches from "../data/organisationMatches.json";
import saved from "../data/organisations.json";

const found = (line) => organisationsIn(line, matches);

describe("which organisations an entry names", () => {
  it("finds them however the sentence is built, and more than one", () => {
    expect(found("Member, Fabian Society")).toEqual(["Fabian Society"]);
    expect(found("Chair of the Resources Board, Local Government Association")).toEqual(["Local Government Association"]);
    expect(found("The minister’s spouse/partner is a member of TUC General Council and a member of the CWU and TUC Executive")).toEqual(["Trades Union Congress", "Communication Workers Union (United Kingdom)"]);
  });
  it("takes the longer of two names that overlap", () => {
    expect(found("Member, Labour Party Irish Society")).toEqual(["Labour Party Irish Society"]);
    expect(found("Member, National Trust for Scotland")).toEqual(["National Trust for Scotland"]);
  });
  it("leaves a word alone when it is not the organisation", () => {
    expect(found("Member, Community")).toEqual(["Community (trade union)"]);
    expect(found("Chair, Community Wellbeing Committee")).toEqual([]);
    expect(found("Member, Compass")).toEqual(["Compass (think tank)"]);
    expect(found("Director, Civil Service College Limited")).toEqual([]);
    expect(found("Fellow, Lincoln University")).toEqual([]);
    expect(found("Member, GMBA")).toEqual([]);
  });
});

describe("the matched list and its saved descriptions", () => {
  it("has a description for every article, and no spelling pointing two ways", () => {
    expect(matches.filter((m) => !saved.notes[m.article]).map((m) => m.article), "run node pipeline/interests/fetch-organisations.js").toEqual([]);
    const spellings = matches.flatMap((m) => m.as);
    expect(spellings.filter((s, i) => spellings.indexOf(s) !== i)).toEqual([]);
    for (const { text } of Object.values(saved.notes)) expect(text.length).toBeGreaterThan(30);
  });
});

describe("roleNote", () => {
  it("explains the role a line opens with, and says nothing about a line that opens with none", () => {
    expect(roleNote("Member, GMB")).toMatch(/joined/);
    expect(roleNote("Patron, LGBT+ Labour")).toMatch(/honorary/);
    expect(roleNote("Vice President, Bible Society")).toMatch(/president/i);
    expect(roleNote("Heathrow Airport is a significant local employer")).toBeNull();
  });
});

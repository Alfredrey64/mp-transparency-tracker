import { describe, it, expect } from "vitest";
import { donorKey, sameDonor, sameBody, groupByDonor, isDonorName, searchWord } from "./donorIdentity";
import { readName, bestSpelling } from "./donorNameRules";

describe("one donor, however the register typed them", () => {
  it.each([
    ["Ms Heather J Craven", "Heather Craven"],
    ["Mr Ben Peter Delo", "Ben Delo"],
    ["Lord John A S Nash", "Lord John Nash"],
    ["Baron Sainsbury of Turville (David Sainsbury)", "Lord (David) Sainsbury"],
    ["Lord Sainsbury of Turville", "David Sainsbury"],
    ["Sir Trevor Chinn", "Mr. Trevor Chinn"],
    ["J.C. Bamford Excavators Limited", "J C Bamford Excavators Ltd"],
    ["J. C. Bamford Excavators Limited", "JC Bamford Excavators Ltd"],
    ["Tratos (UK) Limited", "Tratos UK Limited"],
    ["The Coalition for Global Prosperity (CGP)", "Coalition for Global Prosperity"],
    ["OPD Group Ltd (a company controlled by Peter Hearn)", "OPD Group Ltd"],
    ["Ceftus Ltd, 80 North Block, 5 Chicheley Street SE1 7PN", "CEFTUS Ltd"],
    ["Betting & Gaming Council", "The Betting and Gaming Council"],
    ["Körber-Stiftung", "Korber-Stiftung"],
    ["Michael Hintz", "Lord Michael Hintze"],
  ])("%s is %s", (a, b) => expect(sameDonor(a, b)).toBe(true));
});

describe("different donors stay apart", () => {
  it.each([
    ["Heather Craven", "Heather Cravenson"],
    ["Hilary A Stone", "Hilary J Stone"],
    ["John Lewis", "The John Lewis Partnership"],
    ["Patrick Foster", "Patrick Foster and Ann Foster"],
    ["The Football Association", "The Football Association Premier League"],
    ["East Sussex County Council", "West Sussex County Council"],
    ["Labour Together", "The Social Change Nest CIC"],
    ["Sir Robert McAlpine Ltd", "Robert McAlpine"],
    ["The Royal Society", "Royal Society of Chemistry"],
  ])("%s is not %s", (a, b) => expect(donorKey(a)).not.toBe(donorKey(b)));

  it("does not match two names that only share a word", () => {
    expect(sameBody("Heather Craven", "Craven District Council")).toBe(false);
    expect(sameBody("Google UK", "Google UK Public Policy")).toBe(true);
  });
});

describe("text that is not a name", () => {
  it.each(["Payment received on 13 May 2026", "Agreement starting 06 April 2026", "Agreement", "Confidential", "N/A", "", null])("%s", (text) => {
    expect(isDonorName(text)).toBe(false);
    expect(donorKey(text)).toBe("");
  });
});

describe("reading a name", () => {
  it("leaves an organisation alone even when it starts like a person", () => {
    expect(readName("Baron App Inc (Cameo)").middles).toEqual([]);
    expect(readName("Ministry of Foreign Affairs of the State of Qatar", { person: true }).middles).toEqual([]);
  });
  it("keeps the parts of a surname together", () => {
    expect(readName("Mr Jan Piet van Dijk").short).toBe("jan van dijk");
  });
});

describe("grouping and showing", () => {
  it("adds one donor up once, under the spelling used most and without Ms", () => {
    const rows = [{ donor_name: "Ms Heather J Craven" }, { donor_name: "Heather Craven" }, { donor_name: "Heather Craven" }, { donor_name: "Payment received on 1 May 2026" }];
    const groups = groupByDonor(rows);
    expect(groups).toHaveLength(1);
    expect(groups[0].name).toBe("Heather Craven");
    expect(groups[0].rows).toHaveLength(3);
  });
  it("shows a person without a middle initial where the register also has the name without one", () => {
    expect(bestSpelling(["Ms Heather J Craven", "Ms Heather J Craven", "Heather Craven"])).toBe("Heather Craven");
  });
  it("does not shout when there is a quieter spelling", () => {
    expect(bestSpelling(["UNISON", "UNISON", "Unison"])).toBe("Unison");
  });
  it("searches by the longest word typed", () => {
    expect(searchWord("JC Bamford")).toBe("Bamford");
  });
});

describe("a hyphenated surname is one surname", () => {
  it("is not added up with someone who has only its second half", () => {
    expect(sameDonor("Keith J Bruce-Smith", "Keith Smith")).toBe(false);
    expect(sameDonor("Mr Mark Bruce-Smith", "Mr Mark Smith")).toBe(false);
    expect(sameDonor("Lord Tim Clement-Jones", "Mr Tim Jones")).toBe(false);
  });
  it("still joins the same person written with a middle name or a title", () => {
    expect(sameDonor("Mr Keith J Bruce-Smith", "Keith Bruce-Smith")).toBe(true);
    expect(sameDonor("Lord Tim Clement-Jones", "Tim Clement-Jones")).toBe(true);
  });
  it("keeps the two spellings that were checked by hand together", () => {
    expect(sameDonor("Mr Danny Luhde-Thompson", "Daniel Luhde-Thompson")).toBe(true);
    expect(sameDonor("DONALD F IRWIN HOUSTON", "Mr Donald Francis Irwin-Houston")).toBe(true);
  });
});

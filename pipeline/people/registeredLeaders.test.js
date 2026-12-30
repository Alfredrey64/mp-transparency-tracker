import { describe, it, expect } from "vitest";
import { personName, leadersFromRegister, partyWords, photoFromSummary, memberPortrait, hasLeft, commonsFile, creditFrom } from "./registeredLeaders.js";

const row = (party, leader, status = "Authorised", register = "Great Britain") => ({ RegulatedEntityName: party, RegulatedEntityStatusName: status, RegisterName: register, Officers: [{ Role: "Leader", Name: leader }] });

describe("registered party leaders", () => {
  it("drops titles from a name", () => {
    expect(personName("Mr Rupert Lowe")).toBe("Rupert Lowe");
    expect(personName("The Rt Hon Gavin Robinson")).toBe("Gavin Robinson");
    expect(personName("Sir Edward Davey")).toBe("Edward Davey");
    expect(personName("Naomi Long")).toBe("Naomi Long");
  });
  it("keeps the authorised Great Britain entry, and skips parties with no named leader", () => {
    const rows = [row("Green Party", "Mr Mal O'Hara", "Authorised", "Northern Ireland"), row("Green Party", "Mr Zack Polanski"), row("Green Party", "Mr Old Leader", "Voluntarily Deregistered"), { RegulatedEntityName: "No Leader Party", Officers: [] }];
    expect(leadersFromRegister(rows)).toEqual({ "Green Party": "Zack Polanski" });
  });
  it("ties a portrait to the party, and takes it only from Wikimedia Commons", () => {
    expect(partyWords("The Reclaim Party")).toBe("Reclaim");
    expect(partyWords("Advance UK [De-registered 10/07/26]")).toBe("Advance UK");
    const src = "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/X.jpg/330px-X.jpg";
    const summary = { type: "standard", extract: "A British actor who leads the Reclaim Party.", thumbnail: { source: src } };
    expect(photoFromSummary(summary, "The Reclaim Party")).toBe(src);
    expect(photoFromSummary(summary, "Open Party")).toBeNull();
    expect(photoFromSummary({ ...summary, thumbnail: { source: "https://upload.wikimedia.org/wikipedia/en/a/a1/X.jpg" } }, "The Reclaim Party")).toBeNull();
    expect(photoFromSummary({ ...summary, type: "disambiguation" }, "The Reclaim Party")).toBeNull();
  });
  it("notices a leader the article puts in the past", () => {
    const about = (extract) => ({ type: "standard", extract });
    expect(hasLeft(about("A British politician who served as leader of the Social Democratic Party (SDP) from 2018 to 2026."), "Social Democratic Party")).toBe(true);
    expect(hasLeft(about("A British politician who has served as leader of the UK Independence Party (UKIP) since February 2025."), "UK Independence Party (UKIP)")).toBe(false);
    expect(hasLeft(about("A former leader of a rugby club who leads the Open Party."), "Open Party")).toBe(false);
    expect(hasLeft(about("Served as leader of the Green Party from 2012 to 2016."), "Open Party")).toBe(false);
  });
  it("uses Parliament's portrait only for a sitting member with exactly that name", () => {
    const member = (id, name, active = true) => ({ value: { id, nameDisplayAs: name, latestHouseMembership: { membershipStatus: { statusIsActive: active } } } });
    expect(memberPortrait([member(185, "Jeremy Corbyn")], "Jeremy Corbyn")).toBe("https://members-api.parliament.uk/api/Members/185/Portrait?cropType=ThreeFour");
    expect(memberPortrait([member(1, "Rupert Lowe", false)], "Rupert Lowe")).toBeNull();
    expect(memberPortrait([member(1, "John Smith"), member(2, "John Smith")], "John Smith")).toBeNull();
    expect(memberPortrait([member(3, "Sir Edward Davey")], "Edward Davey")).toContain("/3/");
  });
});

describe("photo credits", () => {
  it("reads the file name from a Commons thumbnail only", () => {
    expect(commonsFile("https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Naomi_Long_MLA.jpg/330px-Naomi_Long_MLA.jpg?x=1")).toBe("File:Naomi Long MLA.jpg");
    expect(commonsFile("https://members-api.parliament.uk/api/Members/1/Portrait")).toBeNull();
  });

  it("gives author and licence for a free picture and nothing for any other", () => {
    const meta = (licence, artist) => ({ LicenseShortName: { value: licence }, Artist: { value: artist } });
    expect(creditFrom(meta("CC BY-SA 4.0", '<a href="//commons.wikimedia.org">Ann &amp; Bo</a>'))).toBe("Ann & Bo, CC BY-SA 4.0");
    expect(creditFrom(meta("Public domain", ""))).toBe("Wikimedia Commons contributor, Public domain");
    expect(creditFrom(meta("OGL 3", "Number 10"))).toBe("Number 10, OGL 3");
    expect(creditFrom(meta("CC BY-NC 4.0", "Ann"))).toBeNull();
    expect(creditFrom(meta("Fair use", "Ann"))).toBeNull();
    expect(creditFrom(undefined)).toBeNull();
  });
});

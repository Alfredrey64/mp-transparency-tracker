import { describe, expect, it } from "vitest";
import { noOwners, owners, standing, stakeLine, summary, yearsSince, onFile } from "./lobbyFirm";

describe("a lobbying firm's box", () => {
  it("says what an owner holds, without inventing a figure", () => {
    expect(stakeLine({ shares: "75", votes: "75", board: true })).toBe("Holds three quarters or more of the shares and votes and can appoint or remove most of the directors.");
    expect(stakeLine({ votes: "25" })).toBe("Has more than a quarter, up to half of the votes.");
    expect(stakeLine({})).toBe("Has significant influence or control over it.");
  });
  it("names who is above an owning company", () => {
    const [one] = owners({ owners: [{ name: "Holdco Ltd", shares: "50", above: ["A Person", "B Person"] }] });
    expect(one.above).toBe("Itself controlled by A Person and B Person.");
  });
  it("writes out the classification's abbreviation and leaves no double full stop", () => {
    expect(onFile({ codes: ["1", "2"] }, { 1: "Other business support service activities n.e.c.", 2: "Public relations." })).toEqual(["Other business support service activities (not listed elsewhere)", "Public relations"]);
  });
  it("says why no owner can be named", () => {
    expect(noOwners({})).toMatch(/no company number/);
    expect(noOwners({ company: { name: "X" } })).toMatch(/No single person or company/);
  });
  it("puts a client count in its place only near the top", () => {
    const all = [40, 30, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0];
    expect(standing(40, all)).toBe("No firm on the register declared more.");
    expect(standing(30, all)).toBe("Only 1 firm on the register declared more.");
    expect(standing(1, all)).toBeNull();
    expect(standing(0, all)).toBeNull();
  });
  it("opens with what is known and nothing else", () => {
    const lines = summary({ name: "Alpha", since: "1 May 2020", focus: null, firm: { clients: [], quarter: "July to September 2026" } });
    expect(lines).toEqual(["Alpha is paid by clients to lobby government ministers for them, and has been on the official register since 1 May 2020.", "The register lists no clients for it for July to September 2026."]);
  });
  it("counts whole years", () => {
    expect(yearsSince("2020-06-15", new Date("2027-01-01T00:00:00Z"))).toBe(6);
  });
});

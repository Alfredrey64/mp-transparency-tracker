import { describe, it, expect } from "vitest";
import { ROLES, spendLimit, depositReturned } from "./standRules";
import { workingDaysBefore } from "../lib/electionDay";

describe("standing for election", () => {
  it("works out the spending limits from the Act's two parts", () => {
    expect(spendLimit(ROLES.councillor.spend, 5000)).toBe(1360);
    expect(spendLimit(ROLES.mp.spend, 70000)).toBeCloseTo(19790);
    expect(spendLimit(ROLES.mp.spend, 70000, true)).toBeCloseTo(16990);
  });

  it("returns the deposit only above one twentieth of the votes", () => {
    expect(depositReturned(5)).toBe(false);
    expect(depositReturned(5.1)).toBe(true);
  });

  it("asks for ten signatures for Parliament and two for a council", () => {
    expect(ROLES.mp.signers).toHaveLength(10);
    expect(ROLES.councillor.signers).toHaveLength(2);
  });

  it("counts nomination day back past weekends and Easter", () => {
    expect(workingDaysBefore("2027-05-06", 19)).toBe("2027-04-08");
  });
});

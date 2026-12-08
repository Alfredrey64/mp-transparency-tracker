import { describe, it, expect } from "vitest";
import { voteBadge } from "./partyBadge";
import { partyKeyOf } from "./partyKey";
import { findManifesto } from "../data/partyManifestos";
import { VOTE_PLEDGES } from "../data/votePledges";

const vote = (extra) => ({ division_id: 1, voted_aye: true, voted_with_party_majority: true, ...extra });

describe("partyKeyOf", () => {
  it("agrees with the manifestos' own party keys", () => {
    for (const name of ["Labour", "Labour (Co-op)", "Conservative", "Liberal Democrat", "Reform UK", "Green Party", "Scottish National Party", "Plaid Cymru", "Democratic Unionist Party"]) {
      const manifesto = findManifesto(name);
      if (manifesto) expect(partyKeyOf(name), name).toBe(manifesto.key);
    }
    for (const key of Object.keys(VOTE_PLEDGES)) expect(["labour", "conservative", "liberal-democrat", "reform-uk", "green", "snp", "plaid-cymru", "dup"]).toContain(key);
  });
});

describe("voteBadge", () => {
  it("says whether the MP went with most of their party", () => {
    expect(voteBadge(vote(), "Conservative")).toEqual({ tone: "with", text: "Voted in line with party" });
    expect(voteBadge(vote({ voted_with_party_majority: false }), "Conservative")).toEqual({ tone: "against", text: "Voted against party" });
    expect(voteBadge(vote({ voted_with_party_majority: null }), "Conservative").text).toBe("No clear party side");
  });
  it("marks a vote against the manifesto even when the MP's party voted the same way", () => {
    expect(voteBadge(vote({ division_id: 2425, voted_aye: true }), "Labour (Co-op)")).toEqual({ tone: "against", text: "Voted against party promise" });
    expect(voteBadge(vote({ division_id: 2425, voted_aye: true }), "Conservative").tone).toBe("with");
  });
  it("never calls a free vote a rebellion", () => {
    expect(voteBadge(vote({ division_id: 2428, voted_with_party_majority: false }), "Labour")).toEqual({ tone: "none", text: "Free vote: no party side" });
    expect(voteBadge(vote({ division_id: 2505, voted_with_party_majority: false }), "Labour").text).toBe("No clear party side");
    expect(voteBadge(vote({ division_id: 2505, voted_with_party_majority: false }), "Conservative").tone).toBe("against");
  });
  it("says nothing for MPs with no party, or when the comparison was not loaded", () => {
    expect(voteBadge(vote(), "Independent")).toBeNull();
    expect(voteBadge(vote(), "Speaker")).toBeNull();
    expect(voteBadge({ division_id: 1, voted_aye: true }, "Labour")).toBeNull();
  });
});

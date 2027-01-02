import { describe, it, expect } from "vitest";
import file from "../data/ministerialMeetings.json";
import matches from "../data/organisationMatches.json";
import { rankOrganisations, shortName, initials } from "./meetingRanking";
import { meetingsFrom } from "./meetingsView";

const meetings = [
  { id: 1, minister: "A One", organisation: "GMB, BBC" },
  { id: 2, minister: "B Two", organisation: "GMB" },
  { id: 3, minister: "A One", organisation: "GMB and friends" },
  { id: 4, minister: "A One", organisation: "10 Downing Street" },
];
const names = [{ article: "GMB (trade union)", as: ["GMB"] }, { article: "BBC", as: ["BBC"] }, { article: "10 Downing Street", as: ["10 Downing Street"] }];

describe("who gets the most meetings", () => {
  it("counts each meeting once for each organisation in it, most first", () => {
    const r = rankOrganisations(meetings, names);
    expect(r.map((o) => [o.name, o.ids.size])).toEqual([["GMB", 3], ["BBC", 1]]);
    expect(r[0].ministers).toEqual([["A One", 2], ["B Two", 1]]);
  });

  it("shortens a name and gives it initials", () => {
    expect(shortName("GMB (trade union)")).toBe("GMB");
    expect(shortName("SSE plc")).toBe("SSE");
    expect(initials("Local Government Association")).toBe("LG");
    expect(initials("Institute for Government")).toBe("IG");
  });

  it("finds a ranking in the saved returns", () => {
    const r = rankOrganisations(meetingsFrom(file), matches);
    expect(r.length).toBeGreaterThan(20);
    for (const o of r.slice(0, 20)) expect(o.ids.size).toBeGreaterThan(0);
  });
});

import { describe, expect, it } from "vitest";
import { EMPLOYED, LOBBYING, familyLines, mpCount, relativeName } from "./familyDeclared";

const people = new Map([[1, { id: 1, name: "Zed Last" }], [2, { id: 2, name: "Ann First" }]]);
const rows = [
  { id: 10, politician_id: 1, category: EMPLOYED, summary: "Sam Last employed", detail: ["Relationship: Spouse", "Job: Secretary (part time)"] },
  { id: 11, politician_id: 2, category: EMPLOYED, summary: "Jo First employed" },
  { id: 12, politician_id: 2, category: EMPLOYED, summary: "Old First employed", ended: "2025-01-01" },
  { id: 13, politician_id: 9, category: EMPLOYED, summary: "Gone Person employed" },
  { id: 14, politician_id: 1, category: LOBBYING, summary: "Sam Last employed as Lobbyist", detail: ["Relationship: Spouse", "Job: Director", "Employer: A Firm"] },
];

describe("MPs' family entries", () => {
  it("reads the name out of the register's summary", () => {
    expect(relativeName("Caroline Smith employed")).toBe("Caroline Smith");
    expect(relativeName("Will Tanner employed as Lobbyist")).toBe("Will Tanner");
    expect(relativeName("Something written another way")).toBe("Something written another way");
  });

  it("lists current entries of one kind by MP, leaving out ended ones and people who are no longer MPs", () => {
    const employed = familyLines(rows, people, EMPLOYED);
    expect(employed.map((l) => l.name)).toEqual(["Jo First", "Sam Last"]);
    expect(employed[1]).toMatchObject({ relationship: "Spouse", job: "Secretary (part time)", employer: null });
    expect(employed[0].relationship).toBeNull();
    expect(mpCount(employed)).toBe(2);
    expect(familyLines(rows, people, LOBBYING)).toMatchObject([{ name: "Sam Last", employer: "A Firm" }]);
  });
});

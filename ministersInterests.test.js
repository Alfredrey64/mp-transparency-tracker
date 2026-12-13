import { describe, it, expect } from "vitest";
import { parseList, matchMembers, newestEdition, problemsWith, kindOf, nameKey } from "./ministersInterests.js";

const page = `
<h2>INTRODUCTION</h2><p>Words about the list.</p><h3>1. Financial interests</h3><ul><li>Not a minister's entry</li></ul>
<h2>HM TREASURY</h2>
<h3>The Rt Hon Ann Example MBE MP, Chief Secretary</h3>
<h4>1. Financial interests</h4><ul>
  <li>Civil Service Pension</li></ul>
<h4>6. Relevant interests of spouse, partner or close family member</h4><ul><li>A family member works for a bank &amp; a charity</li></ul>
<h5>Trade union memberships</h5><ul><li>Member, GMB</li></ul>
<h2>CABINET OFFICE</h2>
<h3>The Rt Hon Ann Example MBE MP, Paymaster General</h3>
<h4>5. Any other relevant interests</h4><p>Armed Forces Pension Scheme</p>`;

describe("parseList", () => {
  it("reads each minister's entries by kind, and counts someone under two departments once", () => {
    const [ann, ...rest] = parseList(page);
    expect(rest).toEqual([]);
    expect(ann.name).toBe("Ann Example");
    expect(ann.roles).toEqual([{ department: "HM Treasury", role: "Chief Secretary" }, { department: "Cabinet Office", role: "Paymaster General" }]);
    expect(ann.interests).toEqual({ financial: ["Civil Service Pension"], family: ["A family member works for a bank & a charity"], unions: ["Member, GMB"], other: ["Armed Forces Pension Scheme"] });
  });
  it("stops at a heading it does not know, or an entry that belongs to nobody", () => {
    expect(() => parseList("<h2>HOME OFFICE</h2><h3>A Person MP, Minister</h3><h4>Something new</h4>")).toThrow(/layout has changed/);
    expect(() => parseList("<h2>HOME OFFICE</h2><ul><li>Loose entry</li></ul>")).toThrow(/belongs to no minister/);
  });
});

describe("kindOf", () => {
  it("goes by the words, not the number in front", () => {
    expect(kindOf("7. Relevant interests of spouse, partner or close family member")).toBe("family");
    expect(kindOf("3. Charities and non-public organisations")).toBe("charities");
    expect(kindOf("Previous employment/ roles")).toBe("previous");
  });
});

describe("matching ministers to members", () => {
  const members = [{ id: 1, name: "Lord Lemos", house: 2 }, { id: 2, name: "Ann Example", house: 1 }, { id: 3, name: "Jo Smith", house: 1 }, { id: 4, name: "Jo Smith", house: 2 }];
  it("ignores titles and honours, and leaves a shared name unmatched rather than guessing", () => {
    expect(nameKey("The Lord Lemos CMG")).toBe(nameKey("Lord Lemos"));
    const out = matchMembers([{ name: "Lord Lemos CMG" }, { name: "Jo Smith" }, { name: "Annie Example" }], members, { "Annie Example": 2 });
    expect(out.map((m) => m.id)).toEqual([1, null, 2]);
  });
  it("carries over the chamber and party Parliament gives, and none for someone it could not match", () => {
    const out = matchMembers([{ name: "Jo Smith" }, { name: "Nobody Atall" }], [{ id: 7, name: "Jo Smith", house: 2, party: "Crossbench", colour: null }]);
    expect(out[0]).toMatchObject({ house: 2, party: "Crossbench", colour: null });
    expect(out[1]).toMatchObject({ id: null, house: null, party: null });
  });
});

describe("newestEdition", () => {
  it("picks the latest month and year among the web pages", () => {
    const attachments = [
      { title: "List of Ministers' Interests: July 2026 (HTML)", url: "/july" },
      { title: "List of Ministers' Interests: October 2026 (PDF)", url: "/pdf" },
      { title: "List of Ministers' Interests - January 2027 (HTML)", url: "/january" },
    ];
    expect(newestEdition(attachments)).toEqual({ edition: "January 2027", path: "/january" });
    expect(newestEdition([])).toBeNull();
  });
});

describe("problemsWith", () => {
  it("refuses a reading that is too short or too poorly matched", () => {
    expect(problemsWith([{ id: null, name: "X", interests: {}, notes: [] }]).join()).toMatch(/only 1 ministers/);
  });
});

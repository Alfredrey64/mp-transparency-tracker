import { describe, expect, it } from "vitest";
import { amendmentNumber, amendmentRecord, billKey, headingsFrom, newClauseHeading, pickByName, printBefore, searchWords, stagesOn } from "./lordsAmendments.js";

describe("lordsAmendments", () => {
  it("reads the amendment a vote was on", () => {
    expect(amendmentNumber("Lord A moved amendment 28, to leave out clause 6.")).toBe("28");
    expect(amendmentNumber("moved amendment 5a, after clause 7")).toBe("5A");
    expect(amendmentNumber("That the Regulations be approved")).toBeNull();
  });

  it("finds a bill after it has become an Act or been retitled", () => {
    expect(billKey("Armed Forces Act 2026")).toBe(billKey("Armed Forces Bill"));
    expect(billKey("Public Office (Accountability) Bill")).toBe(billKey("Public Office (Accountability Bill)"));
    expect(billKey("Children’s Wellbeing Bill [HL]")).toBe(billKey("Children's Wellbeing Act 2026"));
    expect(searchWords("Public Office (Accountability Bill)")).toBe("Public Office");
    const items = [{ billId: 682, shortTitle: "Armed Forces Act 2011" }, { billId: 4065, shortTitle: "Armed Forces Act 2026" }, { billId: 9000, shortTitle: "Armed Forces Pensions Bill" }];
    expect(pickByName(items, "Armed Forces Bill").billId).toBe(4065);
  });

  it("reads clause and schedule headings from the printed bill", () => {
    const xml = '<section class="prov1" eId="sec_6"><?C x?>\n<num><?L 1?>6</num>\n<heading eId="sec_6__hdg">Appeals from magistrates’ courts</heading></section><hcontainer name="schedule" eId="sched_2"><num>2</num><heading>Consequential &amp; minor changes</heading></hcontainer>';
    expect(headingsFrom(xml)).toEqual({ clauses: { 6: "Appeals from magistrates’ courts" }, schedules: { 2: "Consequential & minor changes" } });
  });

  it("says what the amendment would have done", () => {
    const headings = { clauses: { 6: "Appeals" } };
    const out = amendmentRecord({ marshalledListText: "28", clause: 6, amendmentLines: [{ text: "Leave out Clause 6" }] }, headings);
    expect(out).toEqual({ number: "28", does: "Take the whole of Clause 6, “Appeals”, out of the bill.", wording: "Leave out Clause 6" });
    const changed = amendmentRecord({ clause: 6, amendmentLines: [{ text: "Clause 6, page 2, line 1, leave out “may” and insert “must”" }], explanatoryText: "<p>So that it must.</p>" }, headings);
    expect(changed).toMatchObject({ does: "Change the wording of Clause 6, “Appeals”.", why: "So that it must." });
    const added = amendmentRecord({ clause: 6, amendmentLines: [{ text: "After Clause 6, insert the following new Clause—" }, { text: "“Legal aid" }] }, headings);
    expect(added.does).toBe("Add a new clause to the bill, headed “Legal aid”.");
    expect(newClauseHeading(["Leave out Clause 1"])).toBeNull();
  });

  it("uses the print and the stage that were current on the day", () => {
    const print = (id, date, title = "HL Bill 5") => ({ id, title, publicationType: { name: "Bill" }, displayDate: `${date}T00:00:00`, files: [{ id: id * 10, contentType: "text/xml" }] });
    expect(printBefore([print(1, "2026-01-01"), print(2, "2026-03-01"), print(3, "2026-09-01")], "2026-05-01")).toEqual({ publication: 2, file: 20 });
    expect(printBefore([print(1, "2026-01-01", "Bill 7")], "2026-05-01")).toBeNull();
    const stages = [{ id: 1, house: "Commons", stageSittings: [{ date: "2026-05-01T00:00:00" }] }, { id: 2, house: "Lords", stageSittings: [{ date: "2026-05-01T00:00:00" }] }];
    expect(stagesOn(stages, "2026-05-01").map((x) => x.id)).toEqual([2]);
    expect(stagesOn(stages, "2026-05-01", "Commons").map((x) => x.id)).toEqual([1]);
    expect(stagesOn(stages, "2026-05-02")).toEqual([]);
  });
});

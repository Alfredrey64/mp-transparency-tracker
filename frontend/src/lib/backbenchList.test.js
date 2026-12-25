import { describe, expect, it } from "vitest";
import { billsAt, findBills, groupHeading, withPlainLines } from "./backbenchList";
import { fingerprint } from "./billText";
import backbench from "../data/backbench.json";
import list from "../data/backbenchBills.json";
import hand from "../data/backbenchLines.json";

const bill = (over) => ({ id: 1, title: "Swift Bill", kind: "ballot", outcome: "second", sponsor: "A Member", longTitle: "A Bill to require swift bricks.", ...over });

describe("the bills behind the backbench tree", () => {
  it("lists as many bills in every box as the tree counts, for every kind", () => {
    expect(list.session).toBe(backbench.sessions.previous.id);
    for (const [kind, c] of Object.entries({ all: backbench.bills.previousTotal, ...backbench.bills.previous })) {
      const n = (group) => billsAt(list.bills, group, kind).length;
      expect([kind, n("start"), n("past2"), n("reached"), n("law")]).toEqual([kind, c.total, c.later + c.otherHouse + c.law, c.otherHouse + c.law, c.law]);
      expect([kind, n("gone"), n("first"), n("second"), n("later"), n("otherHouse")]).toEqual([kind, c.withdrawn + c.defeated, c.first, c.second, c.later, c.otherHouse]);
    }
  });
  it("has a plain line for every bill of the session the lines were written for", () => {
    if (list.session !== 39) return; // a new session shows automatic lines until its own are written
    const missing = list.bills.filter((b) => hand[b.id]?.[0] !== fingerprint(b.longTitle)).map((b) => b.id);
    expect(missing).toEqual([]);
  });
  it("uses the written line only while the official title is the one it was written from", () => {
    const written = { 1: [fingerprint("A Bill to require swift bricks."), "require swift bricks"] };
    expect(withPlainLines([bill()], written, {})[0].plain).toBe("A bill to require swift bricks.");
    expect(withPlainLines([bill({ outcome: "law" })], written, {})[0].plain).toBe("A law to require swift bricks.");
    expect(withPlainLines([bill({ longTitle: "A Bill to ban swift bricks." })], written, { 1: "This bill would ban swift bricks." })[0].plain).toBe("This bill would ban swift bricks.");
    expect(withPlainLines([bill({ longTitle: "" })], {}, undefined)[0].plain).toBe("Parliament publishes no description of this bill.");
  });
  it("words the heading for one bill and for many, and finds by any words", () => {
    expect(groupHeading("law", [bill()])).toBe("1 bill became law");
    expect(groupHeading("gone", [bill({ outcome: "defeated" }), bill()])).toBe("2 bills were withdrawn or voted down");
    const rows = withPlainLines([bill(), bill({ id: 2, title: "Water Bill", longTitle: "" })], {}, {});
    expect(findBills(rows, "water member").map((b) => b.id)).toEqual([2]);
    expect(findBills(rows, "  ")).toHaveLength(2);
  });
});

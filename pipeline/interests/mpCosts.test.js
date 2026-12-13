import { describe, it, expect } from "vitest";
import { pounds, yearLabel, yearCodes, summariseYear } from "./mpCosts.js";

const head = "MP's name,Constituency,Office budget,Reason for budget set,Office spend,Remaining office budget,Staffing budget,Reason for budget set,Staffing spend,Remaining staffing budget,Winding-up budget,Reason for budget set,Winding-up spend,Remaining winding-up budget,Accommodation budget,Reason for budget set,Accommodation spend,Remaining accommodation budget,Travel and subsistence (uncapped),Other costs (uncapped),pID";
const row = (n, office, staff, acc, travel) => `"${n}",Seat,"£1","x","£${office}","£0","£1","x","£${staff}","£0",N/A,N/A,N/A,N/A,"£1","x","£${acc}","£0","£${travel}","£0.00",1`;

describe("MP costs", () => {
  it("reads pounds, with N/A as nothing", () => {
    expect(pounds("£281,864.44")).toBe(281864.44);
    expect(pounds("N/A")).toBe(0);
    expect(pounds("")).toBe(0);
  });
  it("labels years and finds them on the page, newest first", () => {
    expect(yearLabel("25_26")).toBe("2025-26");
    const html = '<a href="/api/download?type=totalSpend&amp;year=24_25">x</a><a href="/api/download?type=totalSpend&amp;year=25_26">y</a><a href="/api/download?type=totalSpend&amp;year=24_25">z</a>';
    expect(yearCodes(html)).toEqual(["25_26", "24_25"]);
  });
  it("adds up each column and finds the middle MP", () => {
    const lines = ["﻿" + head];
    for (let i = 0; i < 120; i++) lines.push(row("MP " + i, "10,000.00", "100,000.00", "5,000.00", "1,000.00"));
    const out = summariseYear(lines.join("\n"), "25_26");
    expect(out).toMatchObject({ year: "2025-26", mps: 120, office: 1200000, staffing: 12000000, accommodation: 600000, travel: 120000, other: 0, windingUp: 0, total: 13920000, medianPerMp: 116000 });
  });
  it("refuses a file that is not the table or is too short", () => {
    expect(summariseYear("a,b\n1,2\n", "25_26")).toBeNull();
    expect(summariseYear(head + "\n" + row("A", "1", "1", "1", "1"), "25_26")).toBeNull();
  });
});

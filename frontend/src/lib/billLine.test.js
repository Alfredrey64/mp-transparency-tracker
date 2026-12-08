import { describe, it, expect } from "vitest";
import { billLine } from "./billLine";
import { BILL_LINES } from "../data/billLines";

const traps = { bill_id: 4271, long_title: "A Bill to prohibit the sale and supply of glue traps other than to a person with a glue trap licence; and for connected purposes." };

describe("billLine", () => {
  it("words the line for where the bill has got to", () => {
    expect(billLine(traps)).toMatch(/^Would ban selling glue traps/);
    expect(billLine({ ...traps, is_act: true })).toMatch(/^A law to ban/);
    expect(billLine({ ...traps, is_defeated: true })).toMatch(/^A bill, now defeated, to ban/);
  });
  it("stops showing a line once the official title changes", () => {
    expect(billLine({ ...traps, long_title: "A Bill to ban all traps." })).toBeNull();
    expect(billLine({ bill_id: 1, long_title: "x" })).toBeNull();
  });
  it("has lines that start with a plain verb and stay readable", () => {
    for (const [print, line] of Object.values(BILL_LINES)) {
      expect(print).toMatch(/^[a-z0-9]+$/);
      expect(line, line).toMatch(/^[a-z]/);
      expect(line, line).not.toMatch(/\.$/);
      expect(line.length, line).toBeLessThanOrEqual(175);
      expect(line, line).not.toMatch(/\b(make provision|connected purposes)\b/i);
    }
  });
});

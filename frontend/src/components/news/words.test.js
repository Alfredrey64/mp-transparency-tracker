import { describe, expect, it } from "vitest";
import { existsSync } from "fs";
import { SOURCES } from "../../lib/newsFeeds";
import { shortFor, WITH_ICON } from "./words";

describe("outlet logos", () => {
  it("has a saved picture for every outlet said to have one, and names only real outlets", () => {
    for (const key of WITH_ICON) {
      expect(SOURCES.map((s) => s.key), key).toContain(key);
      expect(existsSync(new URL(`../../../public/outlets/${key}.png`, import.meta.url)), key).toBe(true);
    }
  });
});

describe("a department's short form", () => {
  it("is the one people know", () => {
    expect(shortFor("Department of Health and Social Care")).toBe("DHSC");
    expect(shortFor("Ministry of Justice")).toBe("MoJ");
    expect(shortFor("Department for Transport")).toBe("DfT");
    expect(shortFor("Foreign, Commonwealth & Development Office")).toBe("FCDO");
    expect(shortFor("Ministry of Housing, Communities and Local Government")).toBe("HCLG");
    expect(shortFor("Department for Business, Innovation, Science and Trade")).toBe("BIST");
    expect(shortFor("HM Treasury")).toBe("HMT");
    expect(shortFor("Prime Minister's Office, 10 Downing Street")).toBe("No 10");
  });
});

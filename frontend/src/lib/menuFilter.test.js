import { describe, it, expect } from "vitest";
import { SIDE_MENU, filterMenu, bestMatch, termsOf, pageCount } from "./menuFilter";
import { HUBS, SECTIONS } from "../data/sidebarSections";

const keys = (menus) => menus.flatMap((m) => m.groups.flatMap((g) => g.entries.flatMap((e) => e.pages.map((p) => p.key))));
const find = (query) => keys(filterMenu(termsOf(query)));

describe("the side menu's list", () => {
  it("shows every page in the menu once, including the ones behind tabs", () => {
    const wanted = SECTIONS.flatMap((s) => s.items).filter((i) => i.key !== "start" && !i.standalone).map((i) => i.key);
    expect([...keys(SIDE_MENU)].sort()).toEqual([...wanted].sort());
    for (const hub of HUBS) for (const [key] of hub.pages) expect(keys(SIDE_MENU), key).toContain(key);
    expect(SIDE_MENU.reduce((n, m) => n + pageCount(m), 0)).toBe(wanted.length);
  });

  it("is the whole menu until something is typed", () => {
    expect(filterMenu(termsOf("   "))).toBe(SIDE_MENU);
  });

  it("finds a page by its name, its entry's name or another word for it", () => {
    expect(find("monarchy")).toContain("monarchy");
    expect(find("king")).toContain("monarchy");
    expect(find("council budgets")).toContain("councilSpending");
    expect(find("budgets council")).toContain("councilSpending");
    expect(find("the monarchy")).toContain("monarchy");
  });

  it("shows every page of an entry whose name is typed", () => {
    expect(find("your council")).toEqual(expect.arrayContaining(["councils", "councillors", "compareCouncils", "councilSpending"]));
  });

  it("matches the start of a word, not the middle of one", () => {
    expect(find("tax")).toContain("taxRates");
    expect(find("narchy")).toEqual([]);
    expect(find("zzzz")).toEqual([]);
  });

  it("puts the heading with a page of that name first", () => {
    expect(filterMenu(termsOf("tax"))[0].key).toBe("numbers");
    expect(bestMatch(termsOf("tax"), filterMenu(termsOf("tax"))).key).toBe("taxRates");
  });

  it("opens a page named by the words before one only related to them", () => {
    const terms = termsOf("monarchy");
    expect(bestMatch(terms, filterMenu(terms)).key).toBe("monarchy");
    expect(bestMatch(termsOf("zzzz"), [])).toBe(null);
  });
});

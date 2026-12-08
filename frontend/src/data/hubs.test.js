import { describe, it, expect } from "vitest";
import { SECTIONS, SECTION_LABEL_BY_KEY, HUBS, HUB_BY_PAGE, hubLead, collapseItems } from "./sidebarSections";
import { MENU, MENU_GROUPS } from "./siteMenu";

const sectionOf = (key) => SECTIONS.find((s) => s.items.some((i) => i.key === key));

describe("page groups in the menus", () => {
  it("only groups pages that exist, in the same menu section, once each", () => {
    const seen = new Set();
    for (const h of HUBS) {
      expect(h.pages.length, h.key).toBeGreaterThanOrEqual(2);
      const sections = new Set();
      for (const [key] of h.pages) {
        expect(sectionOf(key), `${h.key}: ${key} is not in the menu`).toBeTruthy();
        expect(seen.has(key), `${key} is in two groups`).toBe(false);
        seen.add(key);
        sections.add(sectionOf(key).key);
      }
      expect(sections.size, `${h.key} spans sections`).toBe(1);
      expect(h.pages.length, `${h.key} has too many tabs for one row`).toBeLessThanOrEqual(6);
    }
  });
  it("opens a group at its first page, and leaves other pages alone", () => {
    expect(hubLead("rebels")).toBe("voting");
    expect(hubLead("voting")).toBe("voting");
    expect(hubLead("tracker")).toBe("cabinet");
    expect(hubLead("thisWeek")).toBe("thisWeek");
    expect(hubLead("petitions")).toBe("getThingsDone");
    expect(HUB_BY_PAGE.get("councillors").label).toBe("Your council");
  });
  it("shows each group once in the menu, under the group's name", () => {
    const keys = MENU.flatMap((m) => m.groups.flatMap((g) => g.items.map((i) => i.key)));
    expect(keys).toContain("voting");
    expect(keys).not.toContain("rebels");
    expect(keys).not.toContain("councillors");
    const labels = MENU.flatMap((m) => m.groups.flatMap((g) => g.items.map((i) => i.label)));
    expect(labels).toContain("How MPs vote");
    expect(new Set(labels).size).toBe(labels.length);
  });
  it("makes the menus much shorter without losing a page", () => {
    const all = SECTIONS.flatMap((s) => s.items).filter((i) => i.key !== "start" && !i.standalone).length;
    const shown = MENU.flatMap((m) => m.groups.flatMap((g) => g.items)).length;
    expect(shown).toBeLessThan(all * 0.6);
    const country = SECTIONS.find((s) => s.key === "country");
    expect(collapseItems(country.items).length).toBeLessThanOrEqual(8);
    // No menu section is a long list: a section shows at most eight entries.
    for (const s of SECTIONS) expect(collapseItems(s.items.filter((i) => i.key !== "start" && !i.standalone)).length, s.key).toBeLessThanOrEqual(8);
  });
});

describe("the five headings of the top menu", () => {
  const headingOf = (page) => MENU.find((m) => m.groups.some((g) => g.items.some((i) => i.key === hubLead(page))))?.key;
  it("are named for what a visitor wants to do", () => {
    expect(MENU.map((m) => m.label)).toEqual(["How it works", "Your area", "How MPs behave", "Money", "Numbers"]);
  });
  it("hold every page of the menus once, whichever heading it sits under", () => {
    const all = SECTIONS.flatMap((s) => s.items).filter((i) => i.key !== "start" && !i.standalone).map((i) => hubLead(i.key));
    const shown = MENU.flatMap((m) => m.groups.flatMap((g) => g.items.map((i) => i.key)));
    expect(new Set(shown).size).toBe(shown.length);
    expect([...new Set(all)].sort()).toEqual([...shown].sort());
  });
  it("keep the pages that belong together under one heading", () => {
    // where you live, and what you can do about it
    for (const p of ["constituency", "councils", "mayors", "getThingsDone", "howtovote", "myBallot", "petitions"]) expect(headingOf(p), p).toBe("area");
    // what MPs do with their power
    for (const p of ["voting", "rebels", "compare", "rankings", "mpMoney", "writtenQuestions", "committees", "standards", "appg"]) expect(headingOf(p), p).toBe("behave");
    // the money pages: funders, public spending, and what the records miss (what MPs cost and earn stays with Compare MPs: that page is a different width)
    for (const p of ["list", "donors", "partyFinances", "govContracts", "departments", "electionSpending", "darkMoney", "lobbyingRegister"]) expect(headingOf(p), p).toBe("money");
    // how the system works, including ministers, the Lords and elections
    for (const p of ["howitworks", "civilService", "cabinet", "lords", "generalElection", "howElectionsWork", "parties"]) expect(headingOf(p), p).toBe("how");
    expect(headingOf("economy")).toBe("numbers");
  });
});

describe("the label above each page", () => {
  it("is the name of the menu heading the page sits under", () => {
    for (const g of MENU_GROUPS) {
      for (const section of SECTIONS.filter((x) => g.sections.includes(x.key))) {
        // Teacher mode has its own tile at the foot of the menu, so it keeps its own label.
        for (const item of section.items.filter((i) => !i.standalone)) expect(SECTION_LABEL_BY_KEY.get(item.key), item.key).toBe(g.label);
      }
    }
  });
});


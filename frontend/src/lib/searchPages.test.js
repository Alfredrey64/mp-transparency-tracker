import { describe, it, expect } from "vitest";
import { SEARCH_PAGES, textsOf, namesOf, tabNameOf } from "./searchPages";
import { findPages } from "./siteSearch";
import { PAGE_GUIDES } from "../data/pageGuides";
import { LOADERS } from "../pageLoaders";
import { SIDE_MENU, filterMenu, termsOf } from "./menuFilter";

// Old addresses that open a part of the Taxes page now, so they are not pages to be found.
const FORWARDED = ["budget", "tax"];
const search = (query) => findPages(query, SEARCH_PAGES, textsOf(PAGE_GUIDES), 5, namesOf).map((p) => p.key);

describe("every page can be searched for", () => {
  it("has a search entry for every address the site can show, listed once", () => {
    const keys = SEARCH_PAGES.map((p) => p.key);
    expect(Object.keys(LOADERS).filter((k) => !keys.includes(k) && !FORWARDED.includes(k))).toEqual([]);
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
  });

  it("is found by its own name", () => {
    expect(SEARCH_PAGES.filter((p) => !search(p.label).includes(p.key)).map((p) => `${p.key}: ${p.label}`)).toEqual([]);
  });

  it("is found by the name on its tab", () => {
    expect(SEARCH_PAGES.filter((p) => tabNameOf(p) && !search(tabNameOf(p)).includes(p.key)).map((p) => `${p.key}: ${tabNameOf(p)}`)).toEqual([]);
  });

  it("is found in the side menu by its name there", () => {
    const pages = SIDE_MENU.flatMap((m) => m.groups.flatMap((g) => g.entries.flatMap((e) => e.pages)));
    const found = (words) => filterMenu(termsOf(words)).flatMap((m) => m.groups.flatMap((g) => g.entries.flatMap((e) => e.pages.map((p) => p.key))));
    expect(pages.filter((p) => !found(p.label).includes(p.key)).map((p) => `${p.key}: ${p.label}`)).toEqual([]);
  });
});

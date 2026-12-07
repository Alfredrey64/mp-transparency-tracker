import { SECTIONS, HUB_BY_PAGE } from "../data/sidebarSections";
import { MENU } from "../data/siteMenu";

// The side menu's list: the five headings, their entries and every page inside each entry, and the narrowing of that list as someone types.
// A page is found by its name, its tab's name, its entry's name or any of the other words it goes by (`aka` in sidebarSections.js).

const FILLER = new Set(["a", "an", "the", "my"]);
const split = (text) => String(text).toLowerCase().replace(/['’]/g, "").split(/[^a-z0-9£&]+/).filter(Boolean);

export function termsOf(query) {
  const words = split(query);
  const kept = words.filter((w) => !FILLER.has(w));
  return kept.length > 0 ? kept : words;
}

// Every typed word has to start a word the thing goes by, in any order.
export const matches = (terms, words) => terms.every((term) => words.some((w) => w.startsWith(term)));
export const wordsOf = (...texts) => texts.filter(Boolean).flatMap(split);

const PAGE_BY_KEY = new Map(SECTIONS.flatMap((s) => s.items).map((i) => [i.key, i]));

function entryOf(item) {
  const hub = HUB_BY_PAGE.get(item.key);
  const names = hub ? hub.pages : [[item.key, item.label]];
  const own = wordsOf(item.label);
  return {
    key: item.key,
    label: item.label,
    hint: item.hint,
    icon: item.icon,
    tabbed: Boolean(hub),
    pages: names.map(([key, label]) => {
      const page = PAGE_BY_KEY.get(key);
      const name = wordsOf(label, page?.label);
      return { key, label, name, words: [...name, ...own, ...wordsOf(...(page?.aka ?? []))] };
    }),
  };
}

export const SIDE_MENU = MENU.map((menu) => ({ ...menu, groups: menu.groups.map((g) => ({ ...g, entries: g.items.map(entryOf) })) }));

export const pageCount = (menu) => menu.groups.reduce((n, g) => n + g.entries.reduce((m, e) => m + e.pages.length, 0), 0);

const named = (terms, menu) => menu.groups.some((g) => g.entries.some((e) => e.pages.some((p) => matches(terms, p.name))));

// The menu with only the pages that match; headings, groups and entries left with nothing are dropped. Headings with a page of that name come before
// headings whose pages only go by that word too, so the likeliest answer is at the top. No words typed: the whole menu, in its own order.
export function filterMenu(terms) {
  if (terms.length === 0) return SIDE_MENU;
  return SIDE_MENU
    .map((menu) => ({
      ...menu,
      groups: menu.groups
        .map((g) => ({ ...g, entries: g.entries.map((e) => ({ ...e, pages: e.pages.filter((p) => matches(terms, p.words)) })).filter((e) => e.pages.length > 0) }))
        .filter((g) => g.entries.length > 0),
    }))
    .filter((menu) => menu.groups.length > 0)
    .sort((a, b) => named(terms, b) - named(terms, a));
}

// The page the Enter key opens: one whose own name matches, before one found by another word.
export function bestMatch(terms, menus) {
  const pages = menus.flatMap((m) => m.groups.flatMap((g) => g.entries.flatMap((e) => e.pages)));
  return pages.find((p) => matches(terms, p.name)) ?? pages[0] ?? null;
}

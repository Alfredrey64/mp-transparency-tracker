import { SECTIONS, collapseItems, hubLead } from "./sidebarSections";

// The menu: five headings, each holding one or more of the page groups in sidebarSections.js. The top bar opens each as a panel and the side menu (narrower windows
// and phones) as a box, so both read the same. The headings are named for what a
// visitor wants to do, and a page group always moves as a whole. The page groups are the same ones the page headers and the search use, so a
// page is always found under the same name. The names are short on purpose: the five have to fit beside the search box at 1261px (e2e/menu.spec.js).
//   Your area         where you live: your seat, council and councillors, local power, getting things done, your vote
//   How MPs behave    how they vote, how they compare, what they ask, who holds them to account
//   Money             who funds politics, public contracts and spending, what MPs cost and earn, and what the records miss
//   How it works      Parliament, the state, ministers and the Lords, elections and parties, history, and plain-English answers
//   Numbers           official statistics on the country
export const MENU_GROUPS = [
  { key: "area", label: "Your area", blurb: "Where you live, and your say", sections: ["involved"] },
  { key: "behave", label: "How MPs behave", blurb: "What MPs do with their power", sections: ["accountability"] },
  { key: "money", label: "Money", blurb: "Who pays whom, and what's hidden", sections: ["money", "gaps"] },
  { key: "how", label: "How it works", blurb: "Parliament, government and elections", sections: ["learn", "government", "elections"] },
  { key: "numbers", label: "Numbers", blurb: "Official statistics, in plain English", sections: ["country"] },
];

const byKey = new Map(SECTIONS.map((s) => [s.key, s]));

// Each menu heading with its page groups filled in (the tour page has its own button, and Teacher mode has its own tile at the foot of the menu).
export const MENU = MENU_GROUPS.map((g) => ({
  ...g,
  groups: g.sections.map((k) => byKey.get(k)).filter(Boolean).map((s) => ({ ...s, items: collapseItems(s.items.filter((i) => i.key !== "start" && !i.standalone)) })),
}));

// Which menu heading holds a page, or null.
export const menuKeyFor = (view) => MENU.find((m) => m.groups.some((s) => s.items.some((i) => i.key === hubLead(view))))?.key ?? null;

export const pathFor = (key) => (key === "home" ? "/" : `/${key}`);

// The three columns of links in the page footer.
export const FOOTER_COLUMNS = [
  { title: "Start here", links: [["start", "Take the guided tour"], ["answers", "Ask a question"], ["howitworks", "How Parliament works"], ["glossary", "Jargon buster"], ["numbers", "Parliament in numbers"]] },
  { title: "Your area", links: [["myMP", "Find your MP"], ["myArea", "Your area"], ["constituency", "Your constituency"], ["councils", "Your council"], ["councillors", "Your councillors"], ["thisWeek", "What changed this week"], ["generalElection", "General elections"], ["howtovote", "How to vote"]] },
  { title: "About", links: [["methodology", "Where our data comes from"], ["settings", "Settings"], ["privacy", "Privacy"], ["terms", "Terms"], ["accessibility", "Accessibility"], ["whatsnew", "What's new"], ["teacher", "Teacher mode"], ["funding", "Funding and independence"], ["about", "About the site"], ["corrections", "Corrections and contact"]] },
];

// The short list at the foot of the phone menu, as [page, name]. The header gives each its icon.
export const DRAWER_FOOT = [
  ["watchlist", "My watchlist"], ["methodology", "Where our data comes from"], ["settings", "Settings"], ["privacy", "Privacy"], ["terms", "Terms"], ["accessibility", "Accessibility"], ["teacher", "Teacher mode"],
];

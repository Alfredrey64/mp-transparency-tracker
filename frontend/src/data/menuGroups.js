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

// The name of the heading a page group sits under: the small label above each page's title, in search results and under each page.
export const HEADING_BY_SECTION = new Map(MENU_GROUPS.flatMap((g) => g.sections.map((s) => [s, g.label])));

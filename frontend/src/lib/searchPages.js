import { IconSettings, IconMethodology, IconShield, IconFeed, IconBook, IconAbout, IconPin } from "../components/icons";
import { SECTIONS, HUB_BY_PAGE } from "../data/sidebarSections";

// Every page the site's search can offer, and the words it is found by. A page added to the menu is picked up by itself; one that sits outside the menu
// (the footer's pages, and Settings) is listed here. searchPages.test.js fails if any page cannot be found by its name.
const EXTRA_PAGES = [
  { key: "myMP", label: "Find your MP", hint: "Your MP, how they vote and what they have declared", icon: IconPin, aka: ["my mp", "who is my mp", "postcode", "represents me", "local mp"] },
  { key: "watchlist", label: "My watchlist", hint: "What has changed for the MPs and bills you follow", icon: IconFeed, aka: ["follow", "following", "alerts", "bills i follow", "saved mps"] },
  { key: "methodology", label: "Where our data comes from", hint: "Sources, how often they update, and where the matching can go wrong", icon: IconMethodology, aka: ["methodology", "sources", "data sources", "how it works", "how accurate", "api", "methods"] },
  { key: "privacy", label: "Privacy policy", hint: "What is stored, and what is not", icon: IconShield, aka: ["privacy", "cookies", "data protection", "gdpr", "tracking", "analytics"] },
  { key: "terms", label: "Terms and conditions", hint: "The rules for using the site", icon: IconBook, aka: ["terms", "terms of use", "legal", "conditions", "disclaimer"] },
  { key: "accessibility", label: "Accessibility", hint: "Text size, motion, contrast and our accessibility statement", icon: IconAbout, aka: ["accessible", "screen reader", "dyslexia", "large text", "reduce motion", "contrast", "calm mode", "colour blind"] },
  { key: "whatsnew", label: "What's new on this site", hint: "Pages and features added recently", icon: IconFeed, aka: ["changelog", "updates", "new features", "release notes", "latest additions"] },
  { key: "settings", label: "Settings", hint: "Your choices for this site", icon: IconSettings, aka: ["preferences", "dark mode", "light mode", "theme", "text size", "options"] },
];
export const SEARCH_PAGES = [...SECTIONS.flatMap((s) => s.items), ...EXTRA_PAGES];

// The short name a page goes by on its tab and in the side menu ("Courts", "Budgets"), which ranks as a name of the page, not as a word about it.
export const tabNameOf = (page) => HUB_BY_PAGE.get(page.key)?.pages[HUB_BY_PAGE.get(page.key).at][1];
export const namesOf = (page) => [tabNameOf(page)].filter(Boolean);

// What is searched for a page: its name first, then its tab name, its one-line hint, its other names and the "What you're looking at" note.
export const textsOf = (guides, t = (x) => x) => (page) => [t(page.label), page.label, ...namesOf(page), t(page.hint), page.hint, ...(page.aka ?? []), guides[page.key]?.what ?? ""];

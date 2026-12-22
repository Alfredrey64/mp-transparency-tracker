// The text of the "What you're looking at" boxes, loaded once and kept. App asks for it the moment a page change starts, so by the time a page is drawn its box
// already has its words and does not pop in afterwards.
export let pageGuideData = null;

// Pages with a heading band and no box. Listed here, ahead of the words, so no space is held for a box that will never come: holding it and then taking it away made
// these pages jump as they loaded. A test keeps this in step with data/pageGuides.js.
export const NO_GUIDE = new Set(["start", "settings", "privacy", "terms", "accessibility", "whatsnew", "tax"]);

export function loadPageGuides() {
  return import("../data/pageGuides").then((m) => { pageGuideData = m; return m; });
}

export function guideFor(m, viewKey) {
  return m.PAGE_GUIDES[m.GUIDE_ALIASES[viewKey] ?? viewKey] ?? null;
}

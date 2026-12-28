// The people who write and report the politics at each outlet, and how each outlet makes its money. Kept by hand (scripts/hand-kept.mjs). Only what a page read on
// the date in outletProfiles.js says is here: an outlet with nothing confirmed is left out, not guessed. The weekly check (scripts/outlet-drift.mjs) reports a writer
// whose page no longer describes them in the job given.

const writer = (role, name, find, page = name) => ({ role, name, page, find });

export const WRITERS = {
  bbc: [writer("Political editor", "Chris Mason", "political editor of BBC News since", "Chris Mason (journalist)")],
  sky: [writer("Political editor", "Beth Rigby", "has worked for Sky News since 2016, and was appointed Political Editor"), writer("Security and defence editor", "Deborah Haynes", "security and defence editor at Sky News")],
  gbnews: [writer("Head of politics and political editor", "Christopher Hope", "is Head of Politics and Political Editor at GB News", "Christopher Hope (journalist)")],
  c4: [writer("Political editor", "Gary Gibbon", "has been the political editor of Channel 4 News")],
  stv: [writer("Political editor", "Colin Mackay", "works as a political editor for STV News", "Colin Mackay (journalist)")],
  guardian: [writer("Political editor", "Pippa Crerar", "is the political editor of The Guardian"), writer("Parliamentary sketch writer", "John Crace", "parliamentary sketch writer for The Guardian", "John Crace (writer)")],
  independent: [writer("Chief political commentator", "John Rentoul", "chief political commentator for The Independent")],
  mirror: [writer("Associate editor", "Kevin Maguire", "associate editor at the Daily Mirror", "Kevin Maguire (journalist)")],
  mail: [writer("Columnist", "Quentin Letts", "Letts returned to the Daily Mail")],
  inews: [writer("Chief political commentator", "Kitty Donaldson", "is the Chief Political Commentator at The i Paper")],
  ft: [writer("Columnist and associate editor", "Stephen Bush", "columnist and associate editor at the Financial Times"), writer("Chief economics commentator", "Martin Wolf", "is the chief economics commentator at the Financial Times")],
  statesman: [writer("Senior editor, politics", "George Eaton", "is Senior Editor \\(Politics\\) of the New Statesman", "George Eaton (journalist)")],
};

export const PAID = {
  bbc: "Mainly the television licence fee.",
  sky: "Adverts and sponsorship around its programmes, as part of the Sky business.",
  gbnews: "Adverts and its owners’ money. It has made a loss every year, and its owners had put in £141 million by 2025.",
  c4: "Mainly advertising, through Channel 4.",
  guardian: "Free to read online, where it asks readers to support it through a membership scheme. It also sells a printed paper.",
  ft: "Mainly subscriptions: more than a million people pay, most of them to read online.",
  standard: "A free paper in London since 2009, now printed weekly.",
  metro: "A free newspaper.",
  herald: "Readers pay to read its website in full.",
  national: "Sold in print and by online subscription.",
  newsletter: "Subscriptions. Its website lets people read five articles a week without one.",
  nationcymru: "Monthly supporters of the site, and £20,000 a year from the Books Council of Wales.",
  byline: "A monthly printed paper sold to subscribers. Its website is free.",
  conversation: "Not for profit, funded by partner universities, governments and others.",
  ifg: "A charity, first funded with about £15 million from the Gatsby Charitable Foundation.",
  novara: "Donations from readers, with no paywall. It reached 10,000 monthly donors in 2022.",
};

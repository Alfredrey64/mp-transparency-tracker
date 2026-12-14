// The figures on the Courts, police and prisons page and the Crime outcomes picture, from the official releases.
//
// Courts, prisons and police come from justiceQuarterly.json, which scripts/build-justice-figures.mjs rebuilds from GOV.UK when a new edition is out: nothing about them is typed here,
// and the words that depend on them ("a record queue", "lower than a year before") are worked out from the numbers below, so they cannot outlive the figures.
// The prison projection and the crime outcomes are published once a year and are still typed in; scripts/hand-kept.mjs says when each is due.
import quarterly from "./justiceQuarterly.json";

const n = (x) => x.toLocaleString("en-GB");
const change = (a, b) => ((b - a) / a) * 100;
// Under half a per cent either way is no change worth a figure.
const flat = (a, b) => Math.abs(change(a, b)) < 0.5;
const size = (a, b) => Math.round(Math.abs(change(a, b)));
const up = (a, b) => b > a;
const year = (words) => Number(String(words).slice(-4));
const url = (page) => `https://www.gov.uk${page}`;
const capital = (s) => s[0].toUpperCase() + s.slice(1);

export function courtsWords(c) {
  const both = c.crownPeak && c.magsPeak;
  const growing = c.crownInExceedsOut && c.magsInExceedsOut && up(c.crownBefore, c.crown) && up(c.magsBefore, c.mags);
  const peak = both ? "Both are the highest since the series began. " : c.crownPeak ? "The Crown Court figure is the highest since the series began. " : c.magsPeak ? "The magistrates' courts figure is the highest since the series began. " : "";
  const more = [c.crownInExceedsOut && "the Crown Court", c.magsInExceedsOut && "the magistrates' courts"].filter(Boolean);
  const longChange = flat(c.crownLongBefore, c.crownLong) ? "about the same as a year earlier" : `${size(c.crownLongBefore, c.crownLong)}% ${up(c.crownLongBefore, c.crownLong) ? "higher" : "lower"} than a year earlier`;
  return {
    title: both ? "Courts: a record queue" : "Courts: the queue of cases",
    lede: growing ? "More cases are coming in than the courts are finishing, so the number waiting keeps rising." : "How many cases are waiting to be finished, compared with a year earlier.",
    beforeName: capital(c.beforeAsAt), afterName: capital(c.asAt),
    duoNote: `${peak}Open means the case has not yet reached a final outcome.`,
    longNote: c.crownLongPeak ? `A series peak, ${longChange}.` : `${capital(longChange)}.`,
    queueLabel: up(c.crownBefore, c.crown) ? "Rise in the Crown Court queue over the year" : "Change in the Crown Court queue over the year",
    flow: more.length ? `In ${c.period}, more cases came into ${more.join(" and ")} than were finished there, which adds to the queue.` : null,
    cardNote: `Open in the Crown Court at the ${c.asAt}${c.crownPeak ? ", the highest on record" : ""}${up(c.crownBefore, c.crown) && !flat(c.crownBefore, c.crown) ? `, up ${size(c.crownBefore, c.crown)}% on a year earlier` : ""}.`,
  };
}

export function prisonWords(p) {
  const same = flat(p.populationBefore, p.population);
  const higher = up(p.populationBefore, p.population);
  const flatReceptions = flat(p.receptionsBefore, p.receptions);
  return {
    lede: `The count of prisoners at the end of ${p.asAt.replace(/^\d+ /, "")} was ${same ? "about the same as" : higher ? "higher than" : "lower than"} a year before.`,
    change: same ? "about the same as a year earlier" : `${size(p.populationBefore, p.population)}% ${higher ? "more" : "fewer"} than a year earlier`,
    note: `In England and Wales. ${same ? "About the same as" : `${higher ? "Up" : "Down"} ${size(p.populationBefore, p.population)}%`} on the same date in ${year(p.beforeAsAt)}.`,
    receptionsNote: flatReceptions ? `About the same as in the same period in ${year(p.receptionsPeriod) - 1}.` : `A ${size(p.receptionsBefore, p.receptions)}% ${up(p.receptionsBefore, p.receptions) ? "rise" : "fall"} on the same period in ${year(p.receptionsPeriod) - 1}.`,
  };
}

export function policeWords(po) {
  const under = po.peak - po.officers;
  const share = (under / po.peak) * 100;
  const where = under <= 0 ? "at its highest" : share < 3 ? "slightly below its peak" : "below its peak";
  const hood = up(po.neighbourhoodBefore, po.neighbourhood);
  const whole = change(po.workforceBefore, po.workforce);
  return {
    lede: `The number of officers is ${where}, with ${hood ? "more" : "fewer"} people in neighbourhood roles than in ${po.baselineAsAt}.`,
    note: `Full-time equivalents. ${under <= 0 ? "Officers are at the peak" : `Officers are ${share.toFixed(1)}% below the peak`}. Neighbourhood policing counts officers and community support officers, and has ${hood ? "grown" : "fallen"} ${Math.abs(change(po.neighbourhoodBefore, po.neighbourhood)).toFixed(1)}%.`,
    workforceNote: `Officers, staff, community support officers and designated officers. ${Math.abs(whole) < 0.05 ? "Unchanged on the year" : `${whole > 0 ? "Up" : "Down"} ${Math.abs(whole).toFixed(1)}% on the year`}.`,
  };
}

// The date the page gives for its figures: the day a person last checked its wording, or the later day the script last read a new edition.
export function checkedOn(typed, fetched) {
  const read = new Date(`${fetched}T12:00:00Z`);
  return read > new Date(`${typed} 12:00:00 UTC`) ? read.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : typed;
}
export const FIGURES_READ = quarterly.fetchedAt;

const sourced = (part, note) => ({ label: `GOV.UK: ${part.title}`, url: url(part.page), note });
const { courts, prisons, police } = quarterly;

export const JUSTICE = {
  courts: { ...courts, ...courtsWords(courts), source: sourced(courts, `Open caseloads in the Crown Court and magistrates' courts, published ${courts.published}.`) },
  prisons: { ...prisons, ...prisonWords(prisons), source: sourced(prisons, `Prison population on ${prisons.asAt} and first receptions.`) },
  police: { ...police, ...policeWords(police), source: sourced(police, `Officer numbers, the ${police.peakAsAt} peak and neighbourhood policing.`) },
};

// Prison population projections (Ministry of Justice), published each December. Central projection for each September, and the places there are. 2026 to 2031 edition, published 3 December 2026:
// Table 1.1 (the September totals) and the opening paragraph (March 2031 range, the count on 30 November 2026, useable operational capacity on that date). Figures over 100 are rounded to the nearest 100 by the Ministry.
export const PRISON_PROJECTION = {
  published: "3 December 2026",
  next: "December 2027",
  series: [
    { label: "Sep 2026", sub: "counted", v: 87712, actual: true },
    { label: "Sep 2027", sub: "projected", v: 87100 },
    { label: "Sep 2028", sub: "projected", v: 90100 },
    { label: "Sep 2029", sub: "projected", v: 92300 },
    { label: "Sep 2030", sub: "projected", v: 93800 },
  ],
  capacity: 89030, capacityDate: "30 November 2026", top: 105000,
  endMonth: "March 2031", end: { central: 94400, low: 91000, high: 97400 }, populationThen: { value: 86753, date: "30 November 2026" },
};

// Crime outcomes in England and Wales (Home Office), year to March 2026, published 23 July 2026; victim-based offences. Published each July.
export const CRIME_OUTCOMES = {
  year: "year to March 2026", published: "23 July 2026", recordedMillions: 4.4, recordedChange: "2% fewer than the year before",
  groups: [
    { key: "charged", pct: 7.3, label: "Charged or summonsed", note: "Sent forward to be prosecuted." },
    { key: "evidence", pct: 39.0, label: "Evidential difficulties", note: "Closed because the evidence was not enough to take it further." },
    { key: "nosuspect", pct: 40.9, label: "No suspect identified", note: "The investigation finished without finding who did it." },
    { key: "open", pct: 6.9, label: "Still being investigated", note: "Still open at the end of March 2026." },
  ],
  chips: [
    ["Robbery", "10.5%", "charged, up from 7.5%"],
    ["Theft", "9.1%", "charged, up from 7.3%"],
    ["Knife-enabled offences", "13.0%", "charged, up from 11.5%"],
    ["Firearm offences", "12.9%", "charged, up from 12.0%"],
    ["Rape", "3.4%", "charged so far; this rises as cases finish"],
    ["Time to a charge", "40 days", "the middle case, down from 41"],
  ],
};

export const fmtN = n;
export const pctChange = (a, b) => Math.round(((b - a) / a) * 100);

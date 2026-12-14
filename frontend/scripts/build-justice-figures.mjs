// Builds src/data/justiceQuarterly.json: open court cases, prison population and police numbers, from the newest official editions on GOV.UK.
//
//   node scripts/build-justice-figures.mjs
//
// Courts and prisons publish quarterly, police twice a year. Each is found through its GOV.UK collection, so a new edition is picked up without anyone changing an address. If a
// table cannot be read, or a figure looks wrong, nothing is written and the last good file stays.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readOds } from "../../pipeline/shared/ods-lite.js";
import { fetchRetry } from "../../pipeline/shared/httpFetch.js";
import { headers, govAttachments, download } from "./area-kit.mjs";
import { MONTHS, readCases, readOpenByAge, lastAndYearBefore, quarterName, quarterEndWords, readDate, dateWords, readPrisonPopulation, readReceptions, readWorkforce, policeFigures, readNeighbourhood, complaints } from "./justice-figures-lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, "../src/data/justiceQuarterly.json");

export const COLLECTIONS = {
  courts: "/government/collections/criminal-court-statistics",
  prisons: "/government/collections/offender-management-statistics-quarterly",
  police: "/government/collections/police-workforce-england-and-wales",
};
const month = (name) => MONTHS.indexOf(String(name).toLowerCase());

// Where an edition falls in time, from its title, or null when the title is something else (a guide, a different series).
export const editionOrder = {
  courts: (t) => { const m = /^Criminal court statistics quarterly: (\w+) to (\w+) (\d{4})/i.exec(t); return m && month(m[2]) >= 0 ? Number(m[3]) * 100 + month(m[2]) + 1 : null; },
  prisons: (t) => { const m = /^Offender management statistics quarterly: (\w+) to (\w+) (\d{4})/i.exec(t); return m && month(m[2]) >= 0 ? Number(m[3]) * 100 + month(m[2]) + 1 : null; },
  police: (t) => { const m = /^Police workforce, England and Wales: (\d{1,2} \w+ \d{4})/i.exec(t); const d = m && readDate(m[1]); return d ? d.y * 100 + d.m : null; },
};

async function content(page) {
  const res = await fetchRetry(`https://www.gov.uk/api/content${page}`, { headers });
  if (!res.ok) throw new Error(`GOV.UK answered ${res.status} for ${page}`);
  return res.json();
}

export async function newestEdition(part) {
  const docs = (await content(COLLECTIONS[part])).links?.documents ?? [];
  const found = docs.map((d) => ({ title: d.title, page: d.base_path, order: editionOrder[part](d.title) })).filter((d) => d.order != null).sort((a, b) => b.order - a.order);
  if (!found.length) throw new Error(`No edition found in ${COLLECTIONS[part]}`);
  return found[0];
}

export const newestEditions = async () => ({ courts: await newestEdition("courts"), prisons: await newestEdition("prisons"), police: await newestEdition("police") });

const published = async (page) => {
  const d = new Date((await content(page)).first_published_at);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });
};

async function tables(page, ...tests) {
  const files = (await govAttachments(page)).filter((a) => /\.ods$/i.test(a.url));
  const books = [];
  for (const test of tests) {
    const file = files.find((a) => test.test(a.title));
    if (!file) throw new Error(`No file titled ${test} on ${page}`);
    books.push({ url: file.url, book: readOds(await download(file.url)) });
  }
  return books;
}
const sheet = (book, name) => {
  if (!book[name]) throw new Error(`The sheet ${name} is not in the file`);
  return Array.from(book[name], (r) => r ?? []);
};

export async function courtsFigures(edition) {
  const [{ url, book }] = await tables(edition.page, /\(tables\)\s*$/i);
  const crownCases = readCases(sheet(book, "Table_C1"), "Crown Court");
  const crown = lastAndYearBefore(crownCases, "open", "Crown Court");
  const magsCases = readCases(sheet(book, "Table_M1"), "Magistrates' courts");
  const mags = lastAndYearBefore(magsCases, "open", "Magistrates' courts");
  const long = lastAndYearBefore(readOpenByAge(sheet(book, "Table_O3")), "open", "Crown Court open a year or more");
  if (crown.year * 100 + crown.q * 3 !== edition.order) throw new Error(`The tables end at ${quarterName(crown.year, crown.q)}, but the edition is "${edition.title}"`);
  const flow = (cases) => cases[cases.length - 1].receipts > cases[cases.length - 1].disposals;
  return {
    order: edition.order, title: edition.title, page: edition.page, file: url, period: quarterName(crown.year, crown.q),
    asAt: quarterEndWords(crown.year, crown.q), beforeAsAt: quarterEndWords(crown.year - 1, crown.q),
    crown: crown.value, crownBefore: crown.before, crownPeak: crown.peak,
    mags: mags.value, magsBefore: mags.before, magsPeak: mags.peak,
    crownLong: long.value, crownLongBefore: long.before, crownLongPeak: long.peak,
    crownInExceedsOut: flow(crownCases), magsInExceedsOut: flow(magsCases),
  };
}

export async function prisonFigures(edition) {
  const [population, receptions] = await tables(edition.page, /^Prison population: \d/i, /^Prison receptions:/i);
  const p = readPrisonPopulation(sheet(population.book, "Table_1_Q_1"));
  const r = readReceptions(sheet(receptions.book, "Table_2_Q_1"));
  if (r.year * 100 + r.q * 3 !== edition.order) throw new Error(`The receptions table ends at ${quarterName(r.year, r.q)}, but the edition is "${edition.title}"`);
  // The population is counted one quarter later than the receptions the same edition reports.
  const lag = p.date.y * 12 + p.date.m - (r.year * 12 + r.q * 3);
  if (lag !== 3) throw new Error(`The population count (${dateWords(p.date)}) does not sit a quarter after ${quarterName(r.year, r.q)}`);
  return {
    order: edition.order, title: edition.title, page: edition.page, file: population.url, period: quarterName(r.year, r.q),
    asAt: dateWords(p.date), beforeAsAt: dateWords(p.beforeDate), population: p.value, populationBefore: p.before,
    receptions: r.value, receptionsBefore: r.before, receptionsPeriod: quarterName(r.year, r.q),
  };
}

export async function policeData(edition) {
  const [workforce, hood] = await tables(edition.page, /: data tables\s*$/i, /neighbourhood policing data tables\s*$/i);
  const f = policeFigures(readWorkforce(workforce.book));
  if (f.date.y * 100 + f.date.m !== edition.order) throw new Error(`The tables end at ${dateWords(f.date)}, but the edition is "${edition.title}"`);
  return {
    order: edition.order, title: edition.title, page: edition.page, file: workforce.url, asAt: dateWords(f.date),
    officers: f.officers, peak: f.peak, peakAsAt: dateWords(f.peakDate).replace(/^\d+ /, ""),
    workforce: f.workforce, workforceBefore: f.workforceBefore,
    neighbourhood: readNeighbourhood(sheet(hood.book, "NHP3"), "Neighbourhood policing"),
    neighbourhoodBefore: readNeighbourhood(sheet(hood.book, "NHP1"), "Neighbourhood policing baseline"),
    baselineAsAt: "March 2025",
  };
}

async function main() {
  const editions = await newestEditions();
  const data = {};
  for (const [part, read] of [["courts", courtsFigures], ["prisons", prisonFigures], ["police", policeData]]) {
    console.log(`Justice: ${editions[part].title}`);
    data[part] = { ...(await read(editions[part])), published: await published(editions[part].page) };
  }
  const saved = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : null;
  const wrong = complaints(data, saved);
  if (wrong.length) {
    console.error(`Nothing written, ${OUT} was left as it is:\n  ${wrong.join("\n  ")}`);
    process.exit(1);
  }
  fs.writeFileSync(OUT, JSON.stringify({ fetchedAt: new Date().toISOString().slice(0, 10), ...data }, null, 2) + "\n");
  console.log(`Wrote courts (${data.courts.asAt}), prisons (${data.prisons.asAt}) and police (${data.police.asAt}).`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e); process.exit(1); });

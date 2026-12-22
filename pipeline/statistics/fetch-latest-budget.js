// Writes frontend/src/data/latestBudget.json: the newest Budget or fiscal statement on GOV.UK (see latestBudget.js). Only rewritten when it changes.
import { existsSync, readFileSync, writeFileSync } from "fs";
import { fetchRetry } from "../shared/httpFetch.js";
import { SEARCH, eventsIn, newestEvent } from "./latestBudget.js";

const OUTPUT = new URL("../../frontend/src/data/latestBudget.json", import.meta.url);

async function json(url) {
  const res = await fetchRetry(url);
  if (!res.ok) throw new Error(`${res.status} from ${url}`);
  return res.json();
}

async function main() {
  const found = eventsIn((await json(SEARCH)).results);
  const dated = await Promise.all(found.slice(0, 8).map(async (e) => ({ ...e, date: (await json(`https://www.gov.uk/api/content${e.link}`)).first_published_at?.slice(0, 10) })));
  const newest = newestEvent(dated, new Date().toISOString().slice(0, 10));
  if (!newest) throw new Error("no Budget or statement found on GOV.UK");
  const old = existsSync(OUTPUT) ? JSON.parse(readFileSync(OUTPUT, "utf8")) : null;
  // A search that has lost the newest one must not take the site back to an older Budget.
  if (old && newest.date < old.date) throw new Error(`found ${newest.name} (${newest.date}), older than the one saved (${old.name}, ${old.date}); kept the saved one`);
  if (old?.date === newest.date && old?.url === newest.url) return console.log(`unchanged: ${old.name}, ${old.date}`);
  writeFileSync(OUTPUT, `${JSON.stringify(newest, null, 2)}\n`);
  console.log(`now ${newest.name}, ${newest.date}`);
}

main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});

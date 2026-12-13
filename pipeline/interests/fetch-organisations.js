// fetch-organisations.js
//
// What this does, in plain terms:
// 1. Reads frontend/src/data/organisationMatches.json: the organisations named on the ministers' list, each with the one Wikipedia article a person has read and matched to it.
// 2. Fetches the opening two sentences of any article not yet saved, into frontend/src/data/organisations.json (shown in the box that opens when an entry is pressed).
// 3. Lists the entries on the ministers' list that name no organisation on file, so new ones can be added by hand.
//
// A saved description is never replaced by itself: Wikipedia can be edited by anyone, so new wording reaches the site only when a person has asked for it and read the change.
//   node pipeline/interests/fetch-organisations.js             fetch what is new
//   node pipeline/interests/fetch-organisations.js --refresh   fetch every article again, then read `git diff` before committing

import { readFileSync, writeFileSync } from "fs";
import { fetchRetry } from "../shared/httpFetch.js";
import { organisationsIn } from "../../frontend/src/lib/organisationMatch.js";

const DATA = "frontend/src/data";
const API = "https://en.wikipedia.org/w/api.php";
const read = (name, fallback) => { try { return JSON.parse(readFileSync(`${DATA}/${name}`, "utf8")); } catch { return fallback; } };

async function openings(titles) {
  const out = {};
  for (let i = 0; i < titles.length; i += 20) {
    const batch = titles.slice(i, i + 20);
    const params = new URLSearchParams({ action: "query", format: "json", formatversion: "2", redirects: "1", titles: batch.join("|"), prop: "extracts|pageprops", exintro: "1", explaintext: "1", exsentences: "2", exlimit: "20", ppprop: "disambiguation" });
    const res = await fetchRetry(`${API}?${params}`, { headers: { "User-Agent": "organisation-notes/1.0" } });
    if (!res.ok) throw new Error(`Wikipedia answered HTTP ${res.status}`);
    const { query } = await res.json();
    const moved = Object.fromEntries([...(query.normalized ?? []), ...(query.redirects ?? [])].map((r) => [r.from, r.to]));
    for (const title of batch) {
      let to = title;
      for (let n = 0; moved[to] && n < 5; n++) to = moved[to];
      const page = query.pages.find((p) => p.title === to);
      const text = page?.extract?.replace(/\s*\n\s*/g, " ").replace(/\(\s*[;,]?\s*\)/g, "").replace(/ {2,}/g, " ").trim();
      if (page && !page.missing && !("disambiguation" in (page.pageprops ?? {})) && text) out[title] = { page: page.title, text };
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }
  return out;
}

async function main() {
  const matches = read("organisationMatches.json", []);
  const saved = read("organisations.json", { notes: {} });
  const refresh = process.argv.includes("--refresh");
  const wanted = matches.map((m) => m.article).filter((a) => refresh || !saved.notes[a]);
  const fetched = wanted.length ? await openings(wanted) : {};
  const notes = {};
  for (const { article } of matches) if (fetched[article] ?? saved.notes[article]) notes[article] = fetched[article] ?? saved.notes[article];
  if (wanted.length) writeFileSync(`${DATA}/organisations.json`, `${JSON.stringify({ checked: new Date().toISOString().slice(0, 10), notes }, null, 1)}\n`);

  const lines = new Set(read("ministersInterests.json", { ministers: [] }).ministers.flatMap((m) => Object.entries(m.interests).filter(([kind]) => kind !== "family" && kind !== "financial").flatMap(([, l]) => l)));
  const unnamed = [...lines].filter((line) => !organisationsIn(line, matches).length);
  console.log(`${Object.keys(notes).length} of ${matches.length} organisations described. ${lines.size - unnamed.length} of ${lines.size} entries name one.`);
  if (process.argv.includes("--unmatched")) console.log(unnamed.join("\n"));
  const failed = wanted.filter((a) => !fetched[a]);
  if (failed.length) { console.error(`No usable article for: ${failed.join("; ")}. Fix or remove these in organisationMatches.json.`); process.exit(1); }
}

main().catch((error) => { console.error(error.message); process.exit(1); });

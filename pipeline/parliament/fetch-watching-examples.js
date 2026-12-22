// fetch-watching-examples.js
//
// What this does, in plain terms:
// 1. Walks back through the Commons' latest sitting days in Hansard, Parliament's official record.
// 2. Finds a recent real example of each thing "Watching Parliament, decoded" explains: a question to a minister, Prime Minister's Questions, an urgent question, a point of order,
//    the Speaker calling for order, an MP speaking of "my hon. Friend", something agreed on the voices, and the last debate of a day (see watchingExamples.js for the rules).
// 3. Takes the latest well-attended vote from the Commons votes records, with its tellers.
// 4. Writes frontend/src/data/watchingExamples.json. An example that cannot be found again keeps the one already saved.
//
// Run it with: node pipeline/parliament/fetch-watching-examples.js

import { existsSync, readFileSync, writeFileSync } from "fs";
import { fetchRetry } from "../shared/httpFetch.js";
import { hansardUrl } from "./entryNotes.js";
import { adjournLines, agreedOnVoices, friendLines, likelyDivisions, oralLines, orderLines, pmqsLines, pointLines, sensitive, urgentLines } from "./watchingExamples.js";

const OUTPUT = "frontend/src/data/watchingExamples.json";
const HANSARD = "https://hansard-api.parliament.uk";
const VOTES = "https://commonsvotes-api.parliament.uk/data";
const DAYS = 15;
const KEYS = ["number", "pmqs", "urgent", "point", "order", "friend", "voice", "adjourn"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  const res = await fetchRetry(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return res.json();
}

async function sittingDays() {
  const last = await getJson(`${HANSARD}/overview/lastsittingdate.json?house=Commons`);
  const days = [String(last).slice(0, 10)];
  while (days.length < DAYS) {
    const linked = await getJson(`${HANSARD}/overview/linkedsittingdates.json?date=${days.at(-1)}&house=Commons`);
    if (!linked?.PreviousSittingDate) break;
    days.push(linked.PreviousSittingDate.slice(0, 10));
  }
  return days;
}

// Which of the examples a debate with this heading could give.
function wanted(item, found) {
  const tag = item.HRSTag ?? "", title = item.Title ?? "";
  const could = [];
  if (title === "Engagements") could.push("pmqs", "friend", "order");
  else if (tag === "hs_8Question") could.push("number", "friend", "order");
  if (/^hs_2c/.test(tag)) could.push("urgent", "friend", "order", "voice");
  if (/Point of Order/i.test(title)) could.push("point");
  if (tag === "hs_2DebatedMotion") could.push("adjourn", "voice", "order");
  return could.filter((k) => !found[k]);
}

const FIND = { number: oralLines, pmqs: pmqsLines, urgent: urgentLines, point: pointLines, order: orderLines, friend: friendLines, adjourn: adjournLines, voice: (d) => (agreedOnVoices(d) ? [] : null) };

async function fromHansard() {
  const found = {};
  for (const date of await sittingDays()) {
    if (KEYS.every((k) => found[k])) break;
    const trees = await getJson(`${HANSARD}/overview/sectiontrees.json?section=Debate&date=${date}&house=Commons`);
    const items = trees.filter((t) => t.Title === "Commons Chamber").flatMap((t) => t.SectionTreeItems);
    // the end of the day is at the end of the list
    for (const item of [...items.filter((i) => i.HRSTag !== "hs_2DebatedMotion"), ...items.filter((i) => i.HRSTag === "hs_2DebatedMotion").reverse()]) {
      let could = wanted(item, found);
      if (!could.length || sensitive(item.Title)) continue;
      const debate = await getJson(`${HANSARD}/debates/debate/${item.ExternalId}.json`);
      await sleep(150);
      for (const key of could) {
        const lines = FIND[key](debate);
        if (!lines || sensitive(...lines.map((l) => l.words))) continue;
        const title = item.Title.trim();
        found[key] = { date, title, url: hansardUrl({ House: "Commons", SittingDate: date, DebateSectionExtId: item.ExternalId, Title: title }), lines };
      }
    }
  }
  return found;
}

async function fromVotes() {
  const list = await getJson(`${VOTES}/divisions.json/search?queryParameters.take=25`);
  for (const hit of likelyDivisions(list)) {
    const full = await getJson(`${VOTES}/division/${hit.DivisionId}.json`);
    const tellers = (side) => (full[side] ?? []).map((t) => t.Name);
    if (tellers("AyeTellers").length < 2 || tellers("NoTellers").length < 2) continue;
    return {
      date: String(hit.Date).slice(0, 10),
      title: hit.Title,
      url: `https://votes.parliament.uk/Votes/Commons/Division/${hit.DivisionId}`,
      ayes: hit.AyeCount,
      noes: hit.NoCount,
      ayeTellers: tellers("AyeTellers"),
      noTellers: tellers("NoTellers"),
    };
  }
  return null;
}

async function main() {
  const old = existsSync(OUTPUT) ? JSON.parse(readFileSync(OUTPUT, "utf8")) : { examples: {}, division: null };
  const examples = { ...old.examples, ...(await fromHansard()) };
  const division = (await fromVotes()) ?? old.division;
  if (!Object.keys(examples).length || !division) throw new Error("Nothing found: the saved file is kept.");
  const same = JSON.stringify([old.examples, old.division]) === JSON.stringify([examples, division]);
  if (!same) writeFileSync(OUTPUT, `${JSON.stringify({ updated: new Date().toISOString().slice(0, 10), examples, division }, null, 2)}\n`);
  console.log(`${same ? "No change" : "Wrote"}: ${Object.keys(examples).join(", ")}; vote of ${division.date} (${division.ayes} to ${division.noes})`);
}

main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});

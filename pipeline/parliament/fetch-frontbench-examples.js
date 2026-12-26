// Saves real examples of the opposition front bench at work, for the Shadow cabinet page. Run from the repository root, after fetch-frontbench.js.
// Needs no key: Hansard and the Commons votes service are open. Writes frontend/src/data/frontBenchExamples.json and leaves it as it is if too little comes back.
import { existsSync, readFileSync, writeFileSync } from "fs";
import { fetchRetry } from "../shared/httpFetch.js";
import { choose, exampleFrom, hansardLink, motionWording, oppositionMotion, plainText } from "./frontbench-examples.js";
import { plainName } from "./frontbench.js";

const POSTS = "frontend/src/data/frontBench.json";
const OUTPUT = "frontend/src/data/frontBenchExamples.json";
const HANSARD = "https://hansard-api.parliament.uk";
const VOTES = "https://commonsvotes-api.parliament.uk/data";
const DAYS = 160; // long enough to reach back over a summer recess
const DEBATES_EACH = 6;

async function json(url) {
  const res = await fetchRetry(url, { headers: { Accept: "application/json" } }, { timeoutMs: 60_000 });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.json();
}

async function main() {
  const posts = JSON.parse(readFileSync(POSTS, "utf8"));
  const ministers = new Set(posts.government.flatMap((p) => p.holders.map((h) => h.id)));
  const from = new Date(Date.now() - DAYS * 86_400_000).toISOString().slice(0, 10);

  // one entry for each person on the opposition's Commons bench, under the first post they hold
  const shadows = new Map();
  for (const post of posts.opposition) {
    if (/whip|leader of hm official opposition/i.test(post.title)) continue;
    for (const h of post.holders) if (h.house === "Commons" && !shadows.has(h.id)) shadows.set(h.id, { id: h.id, name: h.name, title: post.title });
  }
  const leader = posts.opposition.find((p) => /^leader of hm official opposition/i.test(p.title));
  const party = leader?.holders[0]?.party?.replace(/\s*\(Co-op\)$/, "");

  const debates = new Map();
  const found = [];
  let failed = 0;
  for (const shadow of shadows.values()) {
    try {
      const search = await json(`${HANSARD}/search/contributions/Spoken.json?queryParameters.memberId=${shadow.id}&queryParameters.take=40&queryParameters.orderBy=SittingDateDesc&queryParameters.house=Commons&queryParameters.startDate=${from}`);
      const mine = [...new Set((search.Results ?? []).filter((c) => c.Section === "Commons Chamber").map((c) => c.DebateSectionExtId))].slice(0, DEBATES_EACH);
      for (const id of mine) {
        if (!debates.has(id)) debates.set(id, await json(`${HANSARD}/debates/debate/${id}.json`));
        const debate = debates.get(id);
        const made = exampleFrom({ overview: debate.Overview, items: debate.Items }, shadow, ministers);
        if (made) found.push(made);
      }
    } catch (error) {
      failed += 1;
      console.warn(`  ${shadow.name}: ${error.message}`);
    }
  }
  if (failed > shadows.size / 3) throw new Error(`${failed} of ${shadows.size} could not be read, so ${OUTPUT} was left as it is.`);

  // names come from Parliament's member record, not from the line in the transcript
  const names = new Map([...posts.government, ...posts.opposition].flatMap((p) => p.holders.map((h) => [h.id, h.name])));
  const nameOf = async (id) => {
    if (!names.has(id)) names.set(id, plainName((await json(`https://members-api.parliament.uk/api/Members/${id}`)).value.nameDisplayAs));
    return names.get(id);
  };
  const asked = choose(found);
  for (const e of asked) e.reply.name = await nameOf(e.reply.id);

  const list = await json(`${VOTES}/divisions.json/search?queryParameters.searchTerm=${encodeURIComponent("Opposition day")}&queryParameters.startDate=${from}&queryParameters.take=25`);
  const motions = [];
  for (const d of [...list].sort((a, b) => b.Date.localeCompare(a.Date))) {
    if (motions.length >= 6 || !/^opposition day\b/i.test(d.Title) || /amendment/i.test(d.Title)) continue;
    const motion = oppositionMotion(await json(`${VOTES}/division/${d.DivisionId}.json`), party);
    if (!motion) continue;
    // the debate of that day whose transcript holds the motion's wording
    const hits = await json(`${HANSARD}/search/debates.json?queryParameters.house=Commons&queryParameters.startDate=${motion.date}&queryParameters.endDate=${motion.date}&queryParameters.searchTerm=${encodeURIComponent(motion.title)}&queryParameters.take=5`);
    for (const hit of (hits.Results ?? []).slice(0, 3)) {
      const debate = await json(`${HANSARD}/debates/debate/${hit.DebateSectionExtId}.json`);
      const wording = motionWording(debate.Items);
      if (!wording) continue;
      motion.mover = { id: wording.mover, name: await nameOf(wording.mover) };
      motion.asks = wording.asks;
      motion.says = wording.says;
      motion.url = hansardLink(motion.date, debate.Overview.ExtId, plainText(debate.Overview.Title), wording.contribution);
      break;
    }
    motions.push(motion);
  }

  if (asked.length < 3) {
    console.error(`Only ${asked.length} exchanges were found, so ${OUTPUT} was left as it is.`);
    process.exit(1);
  }
  const saved = existsSync(OUTPUT) ? JSON.parse(readFileSync(OUTPUT, "utf8")) : null;
  const same = saved && JSON.stringify([saved.asked, saved.motions]) === JSON.stringify([asked, motions]);
  writeFileSync(OUTPUT, `${JSON.stringify({ changed: same ? saved.changed : new Date().toISOString().slice(0, 10), asked, motions })}\n`);
  console.log(`  ${asked.length} exchanges and ${motions.length} opposition-day votes${same ? ", unchanged" : ""}`);
}

main().catch((error) => { console.error(error.message); process.exit(1); });

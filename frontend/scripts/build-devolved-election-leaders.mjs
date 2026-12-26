// Who led each party that won seats at each election to the Scottish Parliament, the Senedd and the Northern Ireland Assembly, from the infobox of Wikipedia's article
// on that election, with a portrait from Wikimedia Commons where there is one. Every party with seats must come out with a leader, or nothing is written
// (independents and "others" have none). Run after an election is added to src/data/devolvedElections.js:
//   node scripts/build-devolved-election-leaders.mjs
import { writeFileSync } from "node:fs";
import { NATIONS } from "../src/data/devolvedElections.js";

const out = new URL("../src/data/devolvedElectionLeaders.json", import.meta.url);
const headers = { "User-Agent": "site-data-builder/1.0" };
const api = async (params) => {
  const res = await fetch(`https://en.wikipedia.org/w/api.php?${new URLSearchParams({ action: "query", format: "json", formatversion: "2", ...params })}`, { headers, signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`Wikipedia answered ${res.status}`);
  return (await res.json()).query;
};

const titleFor = (nation, year) => ({
  scotland: `${year} Scottish Parliament election`,
  wales: Number(year) >= 2021 ? `${year} Senedd election` : `${year} National Assembly for Wales election`,
  ni: `${year} Northern Ireland Assembly election`,
}[nation]);

// The article's name for a party, to the key this site uses. Order matters: the more particular names come first.
const PARTY = [
  [/democratic and labour/i, "sdlp"], [/labour/i, "lab"], [/scottish national/i, "snp"], [/conservative/i, "con"], [/liberal democrat/i, "ld"], [/green/i, "grn"], [/socialist party|scottish socialist/i, "ssp"],
  [/reform uk/i, "ref"], [/plaid/i, "pc"], [/independence party/i, "ukip"], [/traditional unionist/i, "tuv"], [/democratic unionist/i, "dup"], [/progressive unionist/i, "pup"], [/uk unionist/i, "ukup"],
  [/ulster unionist/i, "uup"], [/sinn f/i, "sf"], [/before profit/i, "pbp"], [/women's coalition/i, "niwc"], [/alliance party/i, "all"], [/john marek/i, "jmip"],
];
// Where the party won seats but the infobox gives no leader, or only one of two who shared the job. Each name must appear in that election's article.
const EXTRA = {
  "scotland/2003": { grn: ["Robin Harper", "Eleanor Scott"] },
  "scotland/2021": { grn: ["Patrick Harvie", "Lorna Slater"] },
  // the infobox also names the party president, who did not stand for the Assembly; the party's leader there is this one
  "ni/2022": { sf: ["Michelle O'Neill"] },
};
// Parties that are not parties: nobody led them.
const NONE = new Set(["ind", "oth", "iu"]);
const nameOf = (page) => page.replace(/\s*\(.*\)$/, "").replace(/, (Baron|Baroness) .*$/, "");

export function devolvedLeadersFrom(wikitext) {
  const box = wikitext.slice(0, 20000).replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g, "").replace(/\{\{efn[\s\S]*?\}\}/g, "");
  const found = {};
  for (let i = 1; i <= 12; i++) {
    const party = box.match(new RegExp(`^\\s*\\|\\s*party${i}\\s*=\\s*(.*)$`, "m"))?.[1] ?? "";
    // a leader given over two lines ("Harvie / Scott") carries on until the next "| something =" line
    const leader = box.match(new RegExp(`^\\s*\\|\\s*leader${i}\\s*=(.*(?:\\n(?![ \\t]*\\|[ \\t]*\\w+[ \\t]*=)(?![ \\t]*\\}\\}).*)*)`, "m"))?.[1] ?? "";
    const key = PARTY.find(([re]) => re.test(party))?.[1];
    if (!key || found[key]) continue;
    const linked = [...leader.matchAll(/\[\[([^\]|#]+)(?:\|[^\]]+)?\]\]/g)].map((m) => m[1].trim()).filter((p) => !/:|party|éireann|leader of|republic|assembly|parliament/i.test(p.replace(/\s*\(.*\)$/, "")));
    // two names mean joint leaders only when the article sets them side by side ("and", "&", "/"); otherwise the first is the leader here
    const joint = linked.length > 1 && /\]\][^[\n]*(?:&|\/|\band\b)[^[\n]*(?:<br\s*\/?>\s*)?\[\[/i.test(leader.replace(/\n/g, " "));
    if (linked.length) found[key] = (joint ? linked.slice(0, 2) : linked.slice(0, 1)).map((page) => ({ name: nameOf(page), page: page.replaceAll(" ", "_") }));
  }
  return found;
}

async function main() {
  const elections = {};
  for (const nation of NATIONS) {
    const q = await api({ prop: "revisions", rvslots: "main", rvprop: "content", redirects: "1", titles: nation.elections.map((e) => titleFor(nation.key, e.id)).join("|") });
    const asked = new Map((q.redirects ?? []).map((r) => [r.to, r.from]));
    for (const e of nation.elections) {
      const id = `${nation.key}/${e.id}`;
      const text = q.pages.find((p) => (asked.get(p.title) ?? p.title) === titleFor(nation.key, e.id))?.revisions?.[0]?.slots.main.content;
      if (!text) throw new Error(`No article read for ${id}. Nothing written.`);
      const found = devolvedLeadersFrom(text);
      for (const [party, names] of Object.entries(EXTRA[id] ?? {})) {
        for (const name of names) if (!text.includes(name)) throw new Error(`The article for ${id} does not name ${name}. Nothing written.`);
        found[party] = names.map((name) => ({ name, page: name.replaceAll(" ", "_") }));
      }
      elections[id] = {};
      for (const party of Object.keys(e.seats)) {
        if (NONE.has(party)) continue;
        if (!found[party]) throw new Error(`No leader read for ${party} at ${id}; the article's layout may have changed. Nothing written.`);
        elections[id][party] = found[party];
      }
    }
  }

  const everyone = Object.values(elections).flatMap((e) => Object.values(e).flat());
  const pages = [...new Set(everyone.map((p) => p.page))];
  const photos = new Map();
  // Only the thumbnail host is allowed by the site's Content-Security-Policy. A picture smaller than the size asked for is served whole from another host, so those
  // pages are asked again for a smaller one.
  for (const size of ["330", "120"]) for (let left = pages.filter((p) => !photos.has(p)), i = 0; i < left.length; i += 40) {
    const q = await api({ prop: "pageimages", piprop: "thumbnail", pithumbsize: size, pilimit: "50", redirects: "1", titles: left.slice(i, i + 40).join("|") });
    const back = new Map((q.redirects ?? []).map((r) => [r.to, r.from]));
    const spelt = new Map((q.normalized ?? []).map((r) => [r.to, r.from]));
    for (const p of q.pages) {
      const src = p.thumbnail?.source;
      // Commons only: those pictures are free to use.
      if (!src?.startsWith("https://thumb.wikimedia.org/wikipedia/commons/")) continue;
      const before = back.get(p.title) ?? p.title;
      photos.set((spelt.get(before) ?? before).replaceAll(" ", "_"), src);
    }
  }
  for (const p of everyone) if (photos.has(p.page)) p.photo = photos.get(p.page);

  writeFileSync(out, `${JSON.stringify({ retrieved: new Date().toISOString().slice(0, 10), source: "Wikipedia's article on each election; portraits from Wikimedia Commons", elections }, null, 1)}\n`);
  console.log(`Written: ${Object.keys(elections).length} elections, ${pages.length} leaders, ${photos.size} portraits. No portrait: ${pages.filter((p) => !photos.has(p)).join(", ") || "none"}`);
}

await main();

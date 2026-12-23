// Who led each party at each general election, from the infobox of Wikipedia's article on that election, with a portrait from Wikimedia Commons where there is one.
// A party the article does not give a leader for is left out, never filled in by hand. Run after an election is added to electionsHistory.json:
//   node scripts/build-election-leaders.mjs
import { readFileSync, writeFileSync } from "node:fs";

const history = JSON.parse(readFileSync(new URL("../src/data/electionsHistory.json", import.meta.url), "utf8"));
const out = new URL("../src/data/electionLeaders.json", import.meta.url);
const headers = { "User-Agent": "site-data-builder/1.0" };
const api = async (params) => {
  const res = await fetch(`https://en.wikipedia.org/w/api.php?${new URLSearchParams({ action: "query", format: "json", formatversion: "2", ...params })}`, { headers, signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`Wikipedia answered ${res.status}`);
  return (await res.json()).query;
};

const titleFor = (id) => `${id === "1974a" ? "February 1974" : id === "1974b" ? "October 1974" : id} United Kingdom general election`;
const GROUP = [[/labour/i, "l"], [/conservative/i, "c"], [/liberal national|national liberal/i, null], [/liberal/i, "d"], [/scottish national/i, "s"], [/plaid/i, "p"], [/green/i, "g"], [/reform|brexit|independence party|ukip/i, "u"]];

export function leadersFrom(wikitext) {
  const box = wikitext.slice(0, 14000).replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g, "").replace(/\{\{efn[\s\S]*?\}\}/g, "");
  const field = (name) => box.match(new RegExp(`^\\s*\\|\\s*${name}\\s*=\\s*(.*)$`, "m"))?.[1] ?? "";
  const found = {};
  for (let i = 1; i <= 9; i++) {
    const group = GROUP.find(([re]) => re.test(field(`party${i}`)))?.[1];
    if (!group || found[group]) continue;
    const people = [...field(`leader${i}`).matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)]
      .filter((m) => !/party|alliance|liberal|democrat/i.test(m[1]))
      .map((m) => ({ name: (m[2] ?? m[1]).replace(/\s*\(.*\)$/, "").trim(), page: m[1].trim().replaceAll(" ", "_") }));
    if (people.length) found[group] = people;
  }
  return found;
}

// 2024 is held apart from the older results (data/generalElection2024.js), so it is added here. A later election needs adding to this list.
const ids = [...history.elections.map((e) => e.id), "2024"];
const articles = (await api({ prop: "revisions", rvslots: "main", rvprop: "content", titles: ids.map(titleFor).join("|") })).pages;
const elections = {};
for (const id of ids) {
  const text = articles.find((p) => p.title === titleFor(id))?.revisions?.[0]?.slots.main.content;
  if (!text) throw new Error(`No article read for ${id}`);
  elections[id] = leadersFrom(text);
  if (!elections[id].l || !elections[id].c) throw new Error(`No Labour or Conservative leader read for ${id}; the article's layout may have changed. Nothing written.`);
}

const pages = [...new Set(Object.values(elections).flatMap((e) => Object.values(e).flat().map((p) => p.page)))];
const photos = new Map();
for (let i = 0; i < pages.length; i += 40) {
  const q = await api({ prop: "pageimages", piprop: "thumbnail", pithumbsize: "330", pilimit: "50", redirects: "1", titles: pages.slice(i, i + 40).join("|") });
  const back = new Map((q.redirects ?? []).map((r) => [r.to, r.from]));
  const spelt = new Map((q.normalized ?? []).map((r) => [r.to, r.from]));
  for (const p of q.pages) {
    // Commons only: those pictures are free to use.
    const src = p.thumbnail?.source;
    if (!src?.includes("/wikipedia/commons/")) continue;
    const asked = back.get(p.title) ?? p.title;
    photos.set((spelt.get(asked) ?? asked).replaceAll(" ", "_"), src);
  }
}
for (const e of Object.values(elections)) for (const list of Object.values(e)) for (const p of list) if (photos.has(p.page)) p.photo = photos.get(p.page);

writeFileSync(out, `${JSON.stringify({ retrieved: new Date().toISOString().slice(0, 10), source: "Wikipedia's article on each general election; portraits from Wikimedia Commons", elections }, null, 1)}\n`);
console.log(`Written: ${ids.length} elections, ${pages.length} leaders, ${photos.size} portraits.`);

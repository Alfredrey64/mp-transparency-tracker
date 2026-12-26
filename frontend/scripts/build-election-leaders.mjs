// Who led each party at each general election, from the infobox of Wikipedia's article on that election, with a portrait from Wikimedia Commons where there is one.
// The older elections take only what the infobox gives. The comparison of the last two elections shows every party that won a seat, more than the infobox holds, so
// those leaders are listed below, and the list is refused unless the election's own article (or its Northern Ireland one) names each of them. Run after an election is added to electionsHistory.json:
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

// Every party in the comparison on the 2024 election page, keyed as the page names it, with the Wikipedia page of whoever led it at each of the two elections.
// A party that did not stand, or had no leader (independents), is left out. These are past facts; a new general election needs a new column here.
export const COMPARED = {
  2019: {
    Labour: ["Jeremy_Corbyn"], Conservative: ["Boris_Johnson"], "Liberal Democrat": ["Jo_Swinson"], "Scottish National Party": ["Nicola_Sturgeon"],
    "Sinn Féin": ["Mary_Lou_McDonald"], "Democratic Unionist Party": ["Arlene_Foster"], "Reform UK": ["Nigel_Farage"], "Plaid Cymru": ["Adam_Price"],
    "Green Party": ["Jonathan_Bartley", "Siân_Berry"], "Social Democratic & Labour Party": ["Colum_Eastwood"], Alliance: ["Naomi_Long"], "Ulster Unionist Party": ["Steve_Aiken"],
  },
  2024: {
    Labour: ["Keir_Starmer"], Conservative: ["Rishi_Sunak"], "Liberal Democrat": ["Ed_Davey"], "Scottish National Party": ["John_Swinney"],
    "Sinn Féin": ["Mary_Lou_McDonald"], "Democratic Unionist Party": ["Gavin_Robinson"], "Reform UK": ["Nigel_Farage"], "Plaid Cymru": ["Rhun_ap_Iorwerth"],
    "Green Party": ["Carla_Denyer", "Adrian_Ramsay"], "Social Democratic & Labour Party": ["Colum_Eastwood"], Alliance: ["Naomi_Long"], "Ulster Unionist Party": ["Doug_Beattie"],
    "Traditional Unionist Voice": ["Jim_Allister"],
  },
};
const nameOf = (page) => page.replaceAll("_", " ").replace(/\s*\(.*\)$/, "");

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

const compared = {};
for (const [year, parties] of Object.entries(COMPARED)) {
  const texts = (await api({ prop: "revisions", rvslots: "main", rvprop: "content", titles: `${titleFor(year)}|${titleFor(year)} in Northern Ireland` })).pages.map((p) => p.revisions?.[0]?.slots.main.content ?? "").join("\n");
  compared[year] = {};
  for (const [party, people] of Object.entries(parties)) {
    compared[year][party] = people.map((page) => {
      if (!texts.includes(nameOf(page))) throw new Error(`The ${year} articles do not name ${nameOf(page)} (${party}); check the list. Nothing written.`);
      return { name: nameOf(page), page };
    });
  }
}

const everyone = [...Object.values(elections), ...Object.values(compared)].flatMap((e) => Object.values(e).flat());
const pages = [...new Set(everyone.map((p) => p.page))];
const photos = new Map();
// Only the thumbnail host is allowed by the site's Content-Security-Policy. A picture smaller than the size asked for is served whole from another host, so those
// pages are asked again for a smaller one.
for (const size of ["330", "120"]) for (let left = pages.filter((p) => !photos.has(p)), i = 0; i < left.length; i += 40) {
  const q = await api({ prop: "pageimages", piprop: "thumbnail", pithumbsize: size, pilimit: "50", redirects: "1", titles: left.slice(i, i + 40).join("|") });
  const back = new Map((q.redirects ?? []).map((r) => [r.to, r.from]));
  const spelt = new Map((q.normalized ?? []).map((r) => [r.to, r.from]));
  for (const p of q.pages) {
    // Commons only: those pictures are free to use.
    const src = p.thumbnail?.source;
    if (!src?.startsWith("https://thumb.wikimedia.org/wikipedia/commons/")) continue;
    const asked = back.get(p.title) ?? p.title;
    photos.set((spelt.get(asked) ?? asked).replaceAll(" ", "_"), src);
  }
}
for (const p of everyone) if (photos.has(p.page)) p.photo = photos.get(p.page);

writeFileSync(out, `${JSON.stringify({ retrieved: new Date().toISOString().slice(0, 10), source: "Wikipedia's article on each general election; portraits from Wikimedia Commons", elections, compared }, null, 1)}\n`);
console.log(`Written: ${ids.length} elections, ${pages.length} leaders, ${photos.size} portraits.`);

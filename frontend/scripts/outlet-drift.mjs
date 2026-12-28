// Editors and owners change. For each outlet, looks on its source page for the names the site gives and reports any no longer there.
import { PROFILES, OWNERS, STAKES } from "../src/data/outletProfiles.js";

// links and bold marks would sit between the words being looked for
const plainText = (wikitext) => String(wikitext).replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/'''?/g, "");

export function driftOf(boss, wikitext) {
  return !new RegExp(boss.find, "i").test(plainText(wikitext));
}

export function ownerGone(owner, wikitext) {
  if (!owner.find) return false;
  const near = owner.anywhere ? `(?:${owner.find})` : `\\|\\s*(?:owners?|publisher|parent[\\w ]*|owning_company|editor)\\s*=[\\s\\S]{0,300}?(?:${owner.find})`;
  return !new RegExp(near, "i").test(plainText(wikitext));
}

const pageOfSource = (profile) => decodeURIComponent(profile.sources[0].url.split("/wiki/")[1] ?? "").replace(/_/g, " ");

export async function outletDrift(fetcher = fetch) {
  const found = [];
  const read = new Map();
  const textOf = async (page) => {
    if (read.has(page)) return read.get(page);
    const url = `https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&formatversion=2&titles=${encodeURIComponent(page)}`;
    let text = null;
    try {
      const r = await fetcher(url, { headers: { "User-Agent": "reference-reader/1.0" }, signal: AbortSignal.timeout(20000) });
      // a busy day for the source is not a change of editor
      if (r.ok) text = (await r.json()).query.pages[0].revisions?.[0]?.slots?.main?.content ?? null;
      await new Promise((done) => setTimeout(done, 1000));
    } catch { /* unreachable is not evidence of a change */ }
    read.set(page, text);
    return text;
  };
  for (const [key, profile] of Object.entries(PROFILES)) {
    const { boss } = profile;
    if (boss) {
      const text = await textOf(boss.page);
      if (text && driftOf(boss, text)) found.push({ name: `${key}: ${boss.name}`, problem: `${boss.role} no longer found on “${boss.page}”, so check src/data/outletProfiles.js` });
    }
    const owners = (STAKES[key] ?? []).map(([id]) => OWNERS[id]).filter((o) => o.find);
    const page = pageOfSource(profile);
    if (!owners.length || !page) continue;
    const text = await textOf(page);
    for (const o of owners) if (text && ownerGone(o, text)) found.push({ name: `${key}: ${o.name}`, problem: `owner no longer found on “${page}”, so check src/data/outletProfiles.js` });
  }
  return found;
}

// Editors and chief executives change. For each outlet that names one, looks on its source page for that name and reports any no longer there.
import { PROFILES } from "../src/data/outletProfiles.js";

export function driftOf(boss, wikitext) {
  // links and bold marks would sit between the words being looked for
  const plain = String(wikitext).replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/'''?/g, "");
  return !new RegExp(boss.find, "i").test(plain);
}

export async function outletDrift(fetcher = fetch) {
  const found = [];
  for (const [key, { boss }] of Object.entries(PROFILES)) {
    if (!boss) continue;
    const url = `https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&formatversion=2&titles=${encodeURIComponent(boss.page)}`;
    try {
      const r = await fetcher(url, { headers: { "User-Agent": "reference-reader/1.0" }, signal: AbortSignal.timeout(20000) });
      if (!r.ok) continue; // a busy day for the source is not a change of editor
      const text = (await r.json()).query.pages[0].revisions?.[0]?.slots?.main?.content;
      if (text && driftOf(boss, text)) found.push({ name: `${key}: ${boss.name}`, problem: `${boss.role} no longer found on “${boss.page}”, so check src/data/outletProfiles.js` });
      await new Promise((done) => setTimeout(done, 1000));
    } catch { /* unreachable is not evidence of a change */ }
  }
  return found;
}

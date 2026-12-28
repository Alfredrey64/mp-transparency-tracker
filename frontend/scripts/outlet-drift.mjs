// Editors and owners change. For each outlet, looks on its source page for the names the site gives and reports any no longer there.
import { PROFILES } from "../src/data/outletProfiles.js";
import { WRITERS } from "../src/data/outletWriters.js";
import { OWNERS, STAKES } from "../src/data/outletOwners.js";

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

// a post shown as empty: has the source page since named someone other than whoever left?
export function filledAgain(profile, wikitext) {
  const box = /\|\s*(?:chief_?editor|editor)\s*=([^\n]*)/i.exec(plainText(wikitext));
  if (!box || !box[1].trim() || /vacant/i.test(box[1])) return false;
  return !(profile.former && new RegExp(profile.former, "i").test(box[1]));
}

// a company's leader: looked for by surname, as pages write middle names and titles differently
export function leaderGone(boss, wikitext) {
  const surname = boss.name.split(" ").at(-1);
  return !plainText(wikitext).includes(surname);
}

const pageOfSource = (profile) => decodeURIComponent(profile.sources[0].url.split("/wiki/")[1] ?? "").replace(/_/g, " ");

export async function outletDrift(fetcher = fetch, today = new Date().toISOString().slice(0, 10)) {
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
  const pageAt = async (url) => {
    if (read.has(url)) return read.get(url);
    let text = null;
    try {
      const r = await fetcher(url, { headers: { "User-Agent": "reference-reader/1.0" }, signal: AbortSignal.timeout(20000) });
      // the words only, without the page's tags
      if (r.ok) text = (await r.text()).replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    } catch { /* unreachable is not evidence of a change */ }
    read.set(url, text);
    return text;
  };
  for (const [key, profile] of Object.entries(PROFILES)) {
    for (const person of profile.people ?? []) {
      // someone whose time is over is not looked for, and a successor not yet in post is
      if (person.until && person.until <= today) continue;
      const text = person.page ? await textOf(person.page) : await pageAt(person.url);
      const where = person.page ?? person.url;
      if (text && driftOf(person, text)) found.push({ name: `${key}: ${person.name}`, problem: `${person.role} no longer found on “${where}”, so check src/data/outletProfiles.js` });
    }
    if (profile.vacant) {
      const text = await textOf(pageOfSource(profile));
      if (text && filledAgain(profile, text)) found.push({ name: `${key}: editor`, problem: "the post is no longer shown as vacant, so check src/data/outletProfiles.js" });
    }
    const owners = (STAKES[key] ?? []).map(([id]) => OWNERS[id]).filter((o) => o.find);
    const page = pageOfSource(profile);
    if (!owners.length || !page) continue;
    const text = await textOf(page);
    for (const o of owners) if (text && ownerGone(o, text)) found.push({ name: `${key}: ${o.name}`, problem: `owner no longer found on “${page}”, so check src/data/outletProfiles.js` });
  }
  for (const [key, writers] of Object.entries(WRITERS)) {
    for (const w of writers) {
      const text = await textOf(w.page);
      if (text && driftOf(w, text)) found.push({ name: `${key}: ${w.name}`, problem: `${w.role} no longer found on “${w.page}”, so check src/data/outletWriters.js` });
    }
  }
  // whoever leads each owner, on the page that was used to describe it
  for (const o of Object.values(OWNERS)) {
    const page = decodeURIComponent(o.source?.url.split("/wiki/")[1] ?? "").replace(/_/g, " ");
    if (!page || !o.who) continue;
    const text = await textOf(page);
    for (const boss of o.who) if (text && leaderGone(boss, text)) found.push({ name: `${o.name}: ${boss.name}`, problem: `${boss.role} no longer found on “${page}”, so check src/data/outletOwners.js` });
  }
  return found;
}

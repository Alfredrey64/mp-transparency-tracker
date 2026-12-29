// Editors and owners change. For each outlet, looks on its source page for the names the site gives and reports any no longer there.
import { PROFILES } from "../src/data/outletProfiles.js";
import { WRITERS } from "../src/data/outletWriters.js";
import { OWNERS, STAKES } from "../src/data/outletOwners.js";
import { PHOTOS } from "../src/data/outletPeople.js";
import { BIOS } from "../src/data/newsBios.js";
import OWNER_FILES from "../src/data/newsDossiers/owners.js";
import PEOPLE_FILES from "../src/data/newsDossiers/people.js";
import OUTLET_FILES from "../src/data/newsDossiers/outlets.js";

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

// Every page a profile cites as where its words came from, so the weekly link check can say when one has gone.
export function sourceLinks() {
  const found = new Set();
  const walk = (value) => {
    if (!value || typeof value !== "object") return;
    if (typeof value.url === "string" && value.url.startsWith("https://")) found.add(value.url);
    Object.values(value).forEach(walk);
  };
  [PROFILES, OWNERS, WRITERS, BIOS, OWNER_FILES, PEOPLE_FILES, OUTLET_FILES].forEach(walk);
  return [...found];
}

// Is a photo still what the site says it is? `info` is what Wikimedia Commons now says about the file (its extmetadata), or null if the file is gone.
// `known` is for pictures whose own page does not name the person, with the word it does carry.
const PICTURED_AS = { "Gary Gibbon": "Channel 4" };
export function photoProblem(name, photo, info) {
  if (!info) return "the photo has gone from Wikimedia Commons";
  const licence = info.LicenseShortName?.value ?? "";
  if (licence !== photo.licence) return `Commons now gives its licence as “${licence || "none"}”, not “${photo.licence}”`;
  const said = ["ObjectName", "ImageDescription", "Categories"].map((k) => info[k]?.value ?? "").join(" ") + " " + decodeURIComponent(photo.page);
  const word = PICTURED_AS[name] ?? name.split(" ").at(-1);
  return said.toLowerCase().includes(word.toLowerCase()) ? null : `Commons no longer mentions “${word}” on the photo’s page`;
}

export async function photoDrift(fetcher = fetch) {
  const found = [];
  const entries = Object.entries(PHOTOS);
  const titleOf = (photo) => decodeURIComponent(photo.page.split("/wiki/")[1]).replace(/_/g, " ");
  for (let i = 0; i < entries.length; i += 20) {
    const batch = entries.slice(i, i + 20);
    const q = new URLSearchParams({ action: "query", format: "json", prop: "imageinfo", iiprop: "extmetadata", titles: batch.map(([, p]) => titleOf(p)).join("|") });
    let pages;
    try {
      const r = await fetcher(`https://commons.wikimedia.org/w/api.php?${q}`, { headers: { "User-Agent": "content-check/1.0" }, signal: AbortSignal.timeout(20000) });
      pages = r.ok ? Object.values((await r.json()).query?.pages ?? {}) : null;
    } catch { pages = null; }
    if (!pages) continue; // unreachable is not evidence of a change
    for (const [name, photo] of batch) {
      const page = pages.find((x) => x.title === titleOf(photo));
      const problem = page && photoProblem(name, photo, page.imageinfo?.[0]?.extmetadata ?? null);
      if (problem) found.push({ name: `photo: ${name}`, problem: `${problem}, so check src/data/outletPeople.js` });
    }
  }
  return found;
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
  found.push(...(await photoDrift()));
  return found;
}

// lordsInterests.js
//
// Turns each peer's answer from the Members API (/Members/{id}/RegisteredInterests) into the lines the Lords profile shows, one list per register category:
//
//   Category 1 paid work, roles and directorships    Category 2 shares and investments (kept with their sub-letter, see shareholdings.js)
//   Category 3 land and property                     Category 4 sponsorship
//   Category 5 overseas visits                       Category 6 gifts, benefits and hospitality       Category 7 other financial interests
//
// The register gives each entry as one line of text, with no value. Nothing is worked out from the text except the "interest ceased" date at the end of a line: the lines are shown
// as the register words them. A peer with "No registrable interests" is recorded as having declared none, which is different from having no data.
// It has no network and no file access, so it can be tested.

import { parseLordsLine, splitCeased, lordsKind } from "./shareholdings.js";

export const SECTIONS = ["employment", "shares", "property", "sponsorship", "visits", "gifts", "misc"];

const BY_NUMBER = { 1: "employment", 2: "shares", 3: "property", 4: "sponsorship", 5: "visits", 6: "gifts", 7: "misc" };

// "Category 3: Land and property" -> "property"; "Nil" -> "nil"; anything unknown -> null (so a new category is noticed, not mislabelled).
export function sectionOf(categoryName) {
  const name = String(categoryName ?? "").trim();
  if (/^nil$/i.test(name)) return "nil";
  const m = /^Category\s+(\d+)\b/i.exec(name);
  return m ? (BY_NUMBER[Number(m[1])] ?? null) : null;
}

const day = (v) => String(v ?? "").slice(0, 10) || null;

// One peer's answer -> { nil, employment: [[text, ended, on]], shares: [[name, description, kind, ended, on]], ... }, or null when the answer has nothing to show.
// `unknown` collects the names of categories this code does not know, so the pipeline can say so instead of dropping them silently.
export function peerInterests(registered, unknown = new Set()) {
  const out = { nil: false };
  for (const s of SECTIONS) out[s] = [];
  for (const category of registered ?? []) {
    const section = sectionOf(category.name);
    if (!section) { unknown.add(String(category.name)); continue; }
    for (const entry of category.interests ?? []) {
      if (entry.deletedWhen) continue;
      const on = day(entry.lastAmendedWhen ?? entry.createdWhen);
      if (section === "nil") { out.nil = true; continue; }
      if (section === "shares") {
        const { name, description, ended } = parseLordsLine(entry.interest);
        if (!name || /^nil\b/i.test(name)) continue;
        out.shares.push([name, description ?? "", lordsKind(category.name) ?? "", ended ?? "", on ?? ""]);
        continue;
      }
      const { text, ended } = splitCeased(entry.interest);
      if (!text || /^(nil|none)\.?$/i.test(text) || /^no registrable interests?\.?$/i.test(text)) { if (text) out.nil = true; continue; }
      out[section].push([text, ended ?? "", on ?? ""]);
    }
  }
  const any = SECTIONS.some((s) => out[s].length);
  if (any) out.nil = false;
  return any || out.nil ? out : null;
}

// How many files the entries are split across (by peer id, so a profile loads one small file). Must match frontend/src/lib/lordsInterests.js.
export const SHARDS = 16;
export const shardOf = (id) => String(Number(id) % SHARDS).padStart(2, "0");

// { [peerId]: interests } -> Map of file name -> the text to write (peers in id order, so an unchanged register gives an identical file).
export function shardFiles(byPeer) {
  const files = new Map();
  for (let i = 0; i < SHARDS; i++) files.set(`${String(i).padStart(2, "0")}.json`, {});
  for (const id of Object.keys(byPeer).map(Number).sort((a, b) => a - b)) files.get(`${shardOf(id)}.json`)[id] = byPeer[id];
  return new Map([...files].map(([name, data]) => [name, `${JSON.stringify(data)}\n`]));
}

export function summariseInterests(byPeer) {
  const peers = Object.values(byPeer);
  const count = Object.fromEntries(SECTIONS.map((s) => [s, peers.reduce((n, p) => n + p[s].length, 0)]));
  return { peers: peers.length, declaredNone: peers.filter((p) => p.nil).length, entries: Object.values(count).reduce((a, b) => a + b, 0), count };
}

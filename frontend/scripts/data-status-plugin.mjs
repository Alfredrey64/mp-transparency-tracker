// Gives the site `virtual:data-status`: every dataset in src/data/dataSources.js with the date it was last collected or checked, read from the files at build time. Nothing is
// generated into the repository, so the list cannot fall behind the data it describes: each deploy reads the dates that deploy ships.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { HAND_KEPT } from "./hand-kept.mjs";
import { GROUPS, DAILY, COLLECTED, BY_HAND, ISSUE_PAGES, ISSUE_PAGE_DAYS } from "../src/data/dataSources.js";

const ID = "virtual:data-status";
const RESOLVED = `\0${ID}`;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// "6 December 2026" -> "2026-12-06".
export function isoFromWords(words) {
  const m = /^(\d{1,2}) ([A-Z][a-z]+) (\d{4})$/.exec(words ?? "");
  const month = m ? MONTHS.indexOf(m[2]) + 1 : 0;
  return month ? `${m[3]}-${String(month).padStart(2, "0")}-${m[1].padStart(2, "0")}` : null;
}

export function buildDataStatus(dataDir, { onFile } = {}) {
  const read = (name) => {
    const file = join(dataDir, name);
    onFile?.(file);
    return readFileSync(file, "utf8");
  };
  const day = (value) => (/^\d{4}-\d{2}-\d{2}/.test(value ?? "") ? value.slice(0, 10) : null);
  const hand = (id) => {
    const row = HAND_KEPT.find((r) => r.id === id);
    if (!row) throw new Error(`data status: no hand-kept row "${id}"`);
    const stamped = row.stamp ? day(JSON.parse(read(row.stamp.file))[row.stamp.key]) : null;
    return { date: stamped ?? day(row.checked), every: row.every };
  };
  const pipeline = JSON.parse(read("pipelineStatus.json"));
  const ran = pipeline.generatedAt ?? null;
  const result = new Map(pipeline.sources.map((s) => [s.label, s.succeeded]));

  const rows = [];
  const add = (group, kind, { title, publisher, url }, rest) => rows.push({ group, kind, title, publisher, url, ...rest });
  for (const [group, label, what] of DAILY) if (result.has(label)) add(group, "daily", what, { date: day(ran), ok: result.get(label) });
  // A step the list does not name yet is still shown, under its own name, so nothing is hidden while it waits to be named.
  const named = new Set(DAILY.map(([, label]) => label));
  for (const s of pipeline.sources) if (!named.has(s.label)) add("checks", "daily", { title: s.label, publisher: "", url: "" }, { date: day(ran), ok: s.succeeded });
  for (const c of COLLECTED) add(c.group, "collected", c, c.hand ? hand(c.hand) : { date: day(JSON.parse(read(c.file))[c.key]), every: c.every });
  for (const h of BY_HAND) add("typed", "checked", h, hand(h.hand));
  for (const p of ISSUE_PAGES) {
    const words = /export const CHECKED = "([^"]+)"/.exec(read(`${p.file}.js`))?.[1];
    add("typed", "checked", p, { date: isoFromWords(words), every: ISSUE_PAGE_DAYS });
  }
  const undated = rows.filter((r) => !r.date);
  if (undated.length) throw new Error(`data status: no date for ${undated.map((r) => r.title).join(", ")}`);
  return { ran, groups: GROUPS, rows };
}

export default function dataStatus(root) {
  const dataDir = join(root, "src/data");
  return {
    name: "data-status",
    resolveId: (id) => (id === ID ? RESOLVED : null),
    load(id) {
      if (id !== RESOLVED) return null;
      return `export default ${JSON.stringify(buildDataStatus(dataDir, { onFile: (file) => this.addWatchFile(file) }))};`;
    },
  };
}

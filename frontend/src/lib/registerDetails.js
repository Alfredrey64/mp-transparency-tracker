// Marks each of an MP's saved register entries with what the register says beyond its summary (data/registerDetails.json, written daily by fetch-register-details.js): the
// labelled details, and whether it has ended. An ended entry is still listed, so the record is complete, but it is never counted as a current role or interest.
import { useEffect, useState } from "react";

// The kinds of entry that are a standing interest, and so can end. Money received, gifts and trips are history: they leave the published register after a year without
// anything having "ended".
const STANDING = /^(Employment and earnings( - Ongoing paid employment)?$|Land and property|Shareholdings|Miscellaneous|Family members)/;
export const REMOVED = "removed";

const entryNumber = (row) => row?.parliament_interest_id ?? (Number(/\/Interests\/(\d+)(?:#.*)?$/.exec(row?.source_url ?? "")?.[1]) || null);

// rows with `detail` (lines) and `ended` (the day, or "removed" when the entry has left the register) added where they apply.
export function markRows(rows, file, today = new Date().toISOString().slice(0, 10)) {
  if (!file) return rows;
  const published = new Set(file.published ?? []);
  const newest = file.published?.[file.published.length - 1] ?? 0;
  return rows.map((row) => {
    const id = entryNumber(row);
    if (!id || id < 0) return row;
    const found = file.entries?.[id];
    let ended = found?.e && found.e <= today ? found.e : null;
    // Only a number older than the newest published one can have left: a newer one was added after this file was written.
    if (!ended && published.size && STANDING.test(row.category ?? "") && id < newest && !published.has(id)) ended = REMOVED;
    if (!ended && !found?.d) return row;
    return { ...row, ...(found?.d ? { detail: found.d } : {}), ...(ended ? { ended } : {}) };
  });
}

// What to say beside an ended entry, given the site's own date formatting.
export const endedNote = (row, format) => (row.ended === REMOVED ? "No longer on the register" : row.ended ? `Ended ${format(row.ended)}` : null);

// Current entries first, the order otherwise unchanged.
export const currentFirst = (rows) => [...rows].sort((a, b) => Boolean(a.ended) - Boolean(b.ended));
export const stillCurrent = (rows) => rows.filter((row) => !row.ended);

let loading;
const load = () => (loading ??= import("../data/registerDetails.json").then((m) => m.default).catch(() => { loading = null; return null; }));
export const markEntries = async (rows) => markRows(rows ?? [], await load());

// For a screen that already has the rows: the same rows, marked once the file has arrived.
export function useMarkedEntries(rows) {
  const [file, setFile] = useState(null);
  useEffect(() => {
    let live = true;
    load().then((f) => { if (live) setFile(f); });
    return () => { live = false; };
  }, []);
  return file ? markRows(rows, file) : rows;
}

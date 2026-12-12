// Marks each of an MP's saved register entries with what the register says beyond its summary, and whether it has ended. The data is written daily by
// fetch-register-details.js: data/registerDetails.json (which entries are published, and the day each ended one ended) and data/registerLines/ (the labelled details, split by
// member). An ended entry is still listed, so the record is complete, but it is never counted as a current role or interest.

// The kinds of entry that are a standing interest, and so can end. Money received, gifts and trips are history: they leave the published register after a year without
// anything having "ended".
const STANDING = /^(Employment and earnings( - Ongoing paid employment)?$|Land and property|Shareholdings|Miscellaneous|Family members)/;
export const REMOVED = "removed";

const entryNumber = (row) => row?.parliament_interest_id ?? (Number(/\/Interests\/(\d+)(?:#.*)?$/.exec(row?.source_url ?? "")?.[1]) || null);

// rows with `detail` (lines) and `ended` (the day, or "removed" when the entry has left the register) added where they apply.
export function markRows(rows, index, lines = {}, today = new Date().toISOString().slice(0, 10)) {
  if (!index) return rows;
  const published = new Set(index.published ?? []);
  const newest = index.published?.[index.published.length - 1] ?? 0;
  return rows.map((row) => {
    const id = entryNumber(row);
    if (!id || id < 0) return row;
    const end = index.ended?.[id];
    let ended = end && end <= today ? end : null;
    // Only a number older than the newest published one can have left: a newer one was added after this file was written.
    if (!ended && published.size && STANDING.test(row.category ?? "") && id < newest && !published.has(id)) ended = REMOVED;
    const detail = lines[id];
    if (!ended && !detail) return row;
    return { ...row, ...(detail ? { detail } : {}), ...(ended ? { ended } : {}) };
  });
}

// What to say beside an ended entry, given the site's own date formatting.
export const endedNote = (row, format) => (row.ended === REMOVED ? "No longer on the register" : row.ended ? `Ended ${format(row.ended)}` : null);

// Current entries first, the order otherwise unchanged.
export const currentFirst = (rows) => [...rows].sort((a, b) => Boolean(a.ended) - Boolean(b.ended));
export const stillCurrent = (rows) => rows.filter((row) => !row.ended);

const SHARDS = 16;
export const shardFor = (memberId) => String(Number(memberId) % SHARDS).padStart(2, "0");
const FILES = import.meta.glob("../data/registerLines/*.json", { import: "default" });

let loading;
const loadIndex = () => (loading ??= import("../data/registerDetails.json").then((m) => m.default).catch(() => { loading = null; return null; }));
const loadShard = (name) => FILES[`../data/registerLines/${name}.json`]?.().catch(() => ({})) ?? Promise.resolve({});

// The rows marked. `memberId` adds that member's detail lines; `all` adds every member's (for a download of the whole register). Without either, only the ended marks.
export async function markEntries(rows, { memberId = null, all = false } = {}) {
  const names = all ? Array.from({ length: SHARDS }, (_, i) => shardFor(i)) : memberId != null ? [shardFor(memberId)] : [];
  const [index, ...shards] = await Promise.all([loadIndex(), ...names.map(loadShard)]);
  return markRows(rows ?? [], index, Object.assign({}, ...shards));
}

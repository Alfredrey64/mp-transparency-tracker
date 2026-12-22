// What "Watching Parliament, decoded" shows when the visitor asks for real examples: the same moments, with words lifted from the record (data/watchingExamples.json, built by
// pipeline/parliament/fetch-watching-examples.js). No drawing here.

export const VOTE_MOMENTS = ["bells", "lobbies", "result"];
// Why a moment has no real example to show.
export const NO_RECORD = {
  room: "This one is about the room itself, so there is nothing to quote.",
  prayers: "Prayers are held in private and are not reported, so there is nothing to quote.",
  bobbing: "The record keeps what is said, not who stood up to be called, so there is nothing to quote.",
};

export function recordFor(key, data) {
  if (VOTE_MOMENTS.includes(key)) return data.division ? { kind: "vote", ...data.division } : null;
  return data.examples?.[key] ?? null;
}

// The bubbles for one stage of a moment: each figure says its next line from the record, and says nothing once there are none left (a real exchange is not made to fit).
export function realSay(moment, beat, record) {
  if (!record?.lines) return [];
  const used = {};
  let out = [];
  for (let i = 0; i <= beat; i += 1) {
    out = (moment.beats[i]?.say ?? []).map(([who]) => {
      const n = used[who] ?? 0;
      used[who] = n + 1;
      const found = record.lines.filter((l) => l.as === who)[n];
      return found ? [who, found.short] : null;
    }).filter(Boolean);
  }
  return out;
}

export const longDate = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).replace(",", "");
export const list = (names) => names.join(" and ");

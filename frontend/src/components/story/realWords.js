// What "Watching Parliament, decoded" shows when the visitor asks for real examples: the same moments, with a real one hand-picked for each (data/watchingExamples.js).
// No drawing here.

export const VOTE_MOMENTS = ["bells", "lobbies", "result"];

export function recordFor(key, data) {
  if (VOTE_MOMENTS.includes(key)) return { kind: "vote", ...data.DIVISION, say: data.EXAMPLES[key]?.say };
  return data.EXAMPLES[key] ?? null;
}

// The bubbles for one stage of a moment.
export const realSay = (beat, record) => record?.say?.[Math.min(beat, record.say.length - 1)] ?? [];

export const longDate = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).replace(",", "");
export const list = (names) => names.join(" and ");

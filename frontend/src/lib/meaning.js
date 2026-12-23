// The plain explanation that goes with a record. Two kinds of text arrive beside the data (dataFiles.js):
//   meaning    a short plain-English account written for that entry (data/plainReports.json, plainInstruments.json, plainVotes.json)
//   official   the authors' own explanation, read from their document each day (pipeline/bills/fetch-official-text.js)
// An entry newer than the last written account shows the official one, so nothing is ever explained only by its title.
import { headingKey } from "../../../pipeline/shared/officialText";

export function withMeanings(data, list, plain, official) {
  return { ...data, [list]: (data[list] ?? []).map((r) => ({ ...r, meaning: plain[r.id] || null, official: official[r.id]?.t ? official[r.id] : null })) };
}

// The clause a vote was about, by the heading the amendment's record quotes.
export const votedClause = (record) => /Clause \d+[A-Z]?, [“"]([^”"]+)[”"]/.exec(record?.does ?? "")?.[1] ?? null;

export function withVoteMeanings(amendments, plain, clauses) {
  const votes = Object.fromEntries(Object.entries(amendments.votes ?? {}).map(([id, record]) => {
    const heading = votedClause(record);
    const note = heading ? clauses[`${record.bill}:${headingKey(heading)}`] : null;
    return [id, note?.t ? { ...record, clause: note } : record];
  }));
  // a vote newer than the last written account has the daily step's rewrite on its record, when that step has a key
  const rewritten = Object.fromEntries(Object.entries(votes).filter(([, r]) => r.plain).map(([id, r]) => [id, r.plain]));
  return { ...amendments, votes, meanings: { ...rewritten, ...plain } };
}

// What to show for a committee report or a statutory instrument, and where it came from. `fallback` is the older choice (plainFallback.js).
export function explain(record, fallback) {
  if (record.meaning) return { text: record.meaning, source: "written" };
  if (fallback.source === "ai") return fallback;
  if (record.official) return { text: record.official.t, source: "document" };
  return fallback;
}

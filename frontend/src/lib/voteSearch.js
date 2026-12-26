// Finding one MP's votes: by the everyday word for a subject ("assisted dying", "tax"), by any words in the vote or its bill, or by subject area.
import { matchBillForVote, categoriseBill } from "./bills";
import { explainDivision } from "./divisionExplainer";
import { commonsLine, voteSize } from "./voteLines";

// What people call things, and the words Parliament uses for them.
export const TOPICS = [
  { key: "assisted dying", words: /terminally ill|assisted (dying|suicide)/ },
  { key: "tax", also: ["taxes"], words: /\btax(es|ed|ation|able|payers?)?\b|finance bill|finance \(|national insurance|\bbudget\b|\bvat\b|\b(fuel|alcohol|tobacco|vaping|stamp|excise|passenger|customs|import) dut(y|ies)\b|\blevy\b|non-domestic rating/ },
  { key: "immigration", also: ["asylum", "migration"], words: /immigration|asylum|\bborders?\b/ },
  { key: "NHS", also: ["health", "hospitals"], words: /\bnhs\b|\bhealth\b|hospital/ },
  { key: "benefits", also: ["welfare", "universal credit"], words: /universal credit|\bbenefits?\b|welfare|social security|pension/ },
  { key: "housing", also: ["renting", "homes"], words: /housing|renters|leasehold|commonhold|planning|\bhomes\b|\bnew home\b/ },
  { key: "schools", also: ["education"], words: /\bschools?\b|education|academ|pupils/ },
  { key: "crime", also: ["police", "courts", "prisons"], words: /\bcrime|police|policing|sentenc|\bcourts?\b|prison/ },
  { key: "defence", also: ["army", "armed forces"], words: /armed forces|\bdefence\b|veteran|military/ },
  { key: "energy and climate", also: ["climate", "net zero", "energy"], words: /climate|\benergy\b|net zero|emissions|environment|\bwater\b/ },
];

// Each vote with what it is searched and grouped by, worked out once.
export function indexVotes(votes, bills) {
  return votes.map((vote) => {
    const billName = explainDivision(vote.title)?.billName ?? null;
    const bill = billName ? matchBillForVote(vote.title, bills) : null;
    const size = voteSize(vote.title);
    const line = commonsLine(vote).line;
    return {
      vote,
      // votes on how a debate is run are not about a subject, whatever the bill
      subject: size === "procedure" ? null : categoriseBill(bill ?? { short_title: billName ?? vote.title }),
      text: `${vote.title} ${line} ${billName ?? ""}`.toLowerCase(),
      line,
    };
  });
}

const topicFor = (query) => TOPICS.find((t) => [t.key, ...(t.also ?? [])].some((name) => name.toLowerCase() === query));

export function matches(row, { query = "", subject = null } = {}) {
  if (subject && row.subject?.label !== subject) return false;
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const topic = topicFor(q);
  if (topic) return topic.words.test(row.text);
  return q.split(/\s+/).every((word) => row.text.includes(word));
}

export const tally = (rows) => ({ total: rows.length, aye: rows.filter((r) => r.vote.voted_aye).length, no: rows.filter((r) => !r.vote.voted_aye).length });

// The subject areas this MP has voted in, most votes first.
export function subjects(rows) {
  const by = new Map();
  for (const row of rows) {
    if (!row.subject) continue;
    if (!by.has(row.subject.label)) by.set(row.subject.label, { ...row.subject, rows: [] });
    by.get(row.subject.label).rows.push(row);
  }
  return [...by.values()].map(({ rows: own, label, color }) => ({ label, color, ...tally(own) })).sort((a, b) => b.total - a.total || a.label.localeCompare(b.label));
}

// The everyday words that would find something in this record.
export const topicsIn = (rows) => TOPICS.map((t) => ({ key: t.key, count: rows.filter((r) => t.words.test(r.text)).length })).filter((t) => t.count > 0);

// officialText.js
//
// Picks the part of an official document that says, in the authors' own words, what something is about:
//   reportSummary   the "Summary" at the front of a select committee report
//   memoSummary     "What does the legislation do?" in a statutory instrument's Explanatory Memorandum
//   clauseNote      the commentary on one clause in a bill's Explanatory Notes
// Each takes the document's text as lines (pdfText.js) and returns a short piece of text, or null when the part cannot be found. Pure, so it can be tested.

const PAGE_FURNITURE = /^(\f|\s*\d{1,3}\s*|CO\/EM\/.*|\s*These Explanatory Notes relate to.*|.*\(HL Bill \d+\)\s*)$/;

// Lines into prose: page numbers and running footers dropped, words split over a line end rejoined, paragraph numbers and footnote marks removed.
export function prose(lines) {
  return lines
    .filter((l) => l.trim() && !PAGE_FURNITURE.test(l))
    .map((l) => l.trim().replace(/^(\d{1,2}\.\d{1,3}|\d{1,4}\.?)\s+(?=[A-Z“"‘(])/, ""))
    .join(" ")
    .replace(/(\w)- (\w)/g, "$1-$2")
    .replace(/([a-z”"’)][.,])\d{1,3}(?=\s|$)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

// Cut at the last full stop inside the limit, so a sentence is never left half said.
export function toSentence(text, limit) {
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit);
  const stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf(".” "));
  return stop > limit * 0.35 ? cut.slice(0, stop + 1) : `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

function section(lines, start, isEnd, limit) {
  const out = [];
  let size = 0;
  for (let i = start; i < lines.length && size < limit * 1.6; i++) {
    if (isEnd(lines[i], i)) break;
    out.push(lines[i]);
    size += lines[i].length;
  }
  const text = prose(out);
  return text.length >= 80 ? toSentence(text, limit) : null;
}

export function reportSummary(lines, limit = 900) {
  const at = lines.findIndex((l) => /^\s*(Report |Executive )?Summary\s*$/i.test(l));
  // Short reports have no summary. Their first numbered paragraphs say what was looked at and why, so those are used instead.
  if (at < 0) {
    const first = lines.findIndex((l) => /^\s*1\.\s+[A-Z][a-z’']*\s/.test(l));
    return first < 0 ? null : section(lines, first, (l) => /^\s*[2-9] [A-Z][a-z]+/.test(l), Math.min(limit, 650));
  }
  // A summary may number its own paragraphs, so "1." ends it only once some of it has been read: that is where the report proper starts.
  return section(lines, at + 1, (l, i) => /^\s*(\d+\s+)?(Introduction|Contents|Conclusions?( and recommendations)?|Background)\s*$/i.test(l) || (i > at + 5 && /^\s*1\.?\s+[A-Z][a-z]+/.test(l)), limit);
}

const MEMO_STARTS = [/^\s*(\d{1,2}\.\s*)?What does the legislation do\?\s*$/i, /^\s*(\d\.\s*)?Purpose of the instrument\s*$/i, /^\s*(\d\.\s*)?Summary of the instrument\s*$/i, /^\s*(\d\.\s*)?Overview of the instrument\s*$/i];

export function memoSummary(lines, limit = 800) {
  for (const start of MEMO_STARTS) {
    const at = lines.findIndex((l) => start.test(l));
    if (at < 0) continue;
    const text = section(lines, at + 1, (l) => /^\s*Where does the legislation/i.test(l) || /^\s*\d{1,2}\.\s+[A-Z]/.test(l) || /^\s*What (is|was) the reason/i.test(l), limit);
    if (text) return text;
  }
  return null;
}

export const headingKey = (s) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const HEADING = /^(Clauses?|Schedule) (\d+[A-Z]?)[^:]*:\s*(.*)$/;

// The commentary under "Clause 6: Appeals from magistrates' courts". Found by the clause's heading, not its number, because numbers move as a bill is amended.
// The contents page lists every heading too, so the last match is the commentary itself. A clause that only says "introduces Schedule 2" runs on into the schedule.
export function clauseNote(lines, heading, limit = 900) {
  const want = headingKey(heading);
  if (!want) return null;
  let at = -1;
  lines.forEach((l, i) => {
    const m = /^Clauses? \d+[A-Z]?[^:]*:\s*(.*)$/.exec(l.trim());
    if (m && (headingKey(m[1]) === want || (want.length > 24 && headingKey(m[1]) && want.startsWith(headingKey(m[1]))))) at = i;
  });
  if (at < 0) return null;
  return section(lines, at + 1, (l) => /^Clauses? \d+[A-Z]?[^:]*:/.test(l.trim()), limit)
    ?? section(lines.filter((l) => !HEADING.test(l.trim())), at + 1, () => false, limit);
}

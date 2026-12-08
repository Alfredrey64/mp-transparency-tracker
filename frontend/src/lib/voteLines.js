// A vote in plain words, for every page that shows one: what voting FOR it meant, who proposed it, and how big a decision it was.
// Best source first: a line written from Parliament's text (data/voteHeadlines.js), then the proposer's own explanation (data/voteNotes.json,
// refreshed daily), then a plain line built from the kind of vote. That last one cannot say what a change contains, so it is marked "vague".
import { COMMONS_LINES, LORDS_LINES } from "../data/voteHeadlines";
import NOTES from "../data/voteNotes.json";
import { explainDivision } from "./divisionExplainer";
import { backwards } from "./lineDirection";

// How big a decision: the whole of a bill or motion, one change within it, or how the House runs its day.
const MAIN = new Set(["second-reading", "third-reading", "reasoned-amendment", "opposition-day", "statutory-instrument", "draft-code", "estimates", "humble-address"]);
const PROCEDURE = new Set(["programme", "closure", "private-sitting", "adjournment", "business"]);

export function voteSize(title) {
  const t = String(title ?? "");
  const e = explainDivision(t);
  if (/carry-over|closure motion|sit in private/i.test(t) || PROCEDURE.has(e?.kind)) return "procedure";
  if (MAIN.has(e?.kind) || /budget resolution|10 minute rule|government amendment/i.test(t)) return "main";
  return "detail";
}

function fallback(title) {
  const t = String(title ?? "").replace(/\s+/g, " ").trim();
  const e = explainDivision(t);
  const bill = e?.billName ? `the ${e.billName}` : "the bill";
  const clause = t.match(/clause (\d+\w*) stand part/i)?.[1];
  if (clause) return [`Keep section ${clause} in ${bill}`, true];
  if (/carry-over/i.test(t)) return [`Give ${bill} more time to get through Parliament`, false];
  if (/10 minute rule/i.test(t)) return [`Allow a bill to be brought in: ${t.split(":")[0]}`, false];
  if (/^government amendment/i.test(t)) return ["Replace an opposition motion with the government’s wording", true];
  const budget = t.match(/^budget resolution[^:]*:\s*(.+)$/i)?.[1];
  if (budget) return [`Approve a Budget tax measure: ${budget.charAt(0).toLowerCase()}${budget.slice(1)}`, false];
  switch (e?.kind) {
    case "second-reading": return [`Let ${bill} go ahead`, false];
    case "third-reading": return [`Pass ${bill}`, false];
    case "reasoned-amendment": return [`Stop ${bill} going ahead`, false];
    case "new-clause":
    case "new-schedule": return [`Add a new section to ${bill}`, true];
    case "amendment": return [`Make a change to ${bill}`, true];
    case "lords-amendment": return [`${/disagree/i.test(t) ? "Reject" : "Accept"} a change the Lords made to ${bill}`, true];
    case "programme": return [`Set the timetable for debating ${bill}`, false];
    case "money-resolution": return [`Allow the spending in ${bill}`, false];
    case "closure": return ["End the debate and make a decision straight away", false];
    case "opposition-day": return [e.topic ? `Back an opposition party’s motion on ${e.topic}` : "Back an opposition party’s motion", true];
    case "statutory-instrument": return [`Approve new rules: ${e.subject}`, false];
    case "draft-code": return [`Approve ${t.replace(/^draft /i, "the ")}`, false];
    case "private-sitting": return ["Close the sitting to the public", false];
    case "adjournment": return ["End the sitting", false];
    default: return [`Back the motion: ${t}`, true];
  }
}

// { line, by, vague } for a Commons vote ({ division_id, title }).
export function commonsLine(vote) {
  const written = COMMONS_LINES[vote?.division_id];
  const hit = written && !backwards(vote?.title, written[1]) ? written : NOTES.commons?.[vote?.division_id];
  if (hit) return { by: hit[0], line: hit[1], vague: false };
  const [line, vague] = fallback(vote?.title);
  return { by: "", line, vague };
}

// The same for a Lords vote ({ id, title, note }). Null where nothing plainer than the Lords' own note can be said.
export function lordsLine(d) {
  const hit = LORDS_LINES[d?.id] ?? NOTES.lords?.[d?.id];
  if (hit) return { by: hit[0], line: hit[1], vague: false };
  const note = String(d?.note ?? "").replace(/\s*The House divided:?\s*$/i, "");
  const regret = note.match(/\bregrets that (.+?)\.?$/i)?.[1];
  if (regret) return { by: "", line: `Record regret that ${regret.length > 140 ? `${regret.slice(0, regret.lastIndexOf(" ", 140))}…` : regret}`, vague: false };
  const left = note.match(/to leave out clause (\d+\w*)\b/i)?.[1];
  if (left) return { by: "", line: `Take section ${left} out of the bill`, vague: true };
  const added = note.match(/insert the (?:following )?new clause[—\s:-]*["“]?([A-Z][^"”.]{8,110})/)?.[1];
  if (added) return { by: "", line: `Add a new section on: ${added.trim()}`, vague: false };
  return null;
}

// "Passed 288 to 146", from the official totals.
export function outcome(ayes, noes) {
  if (!Number.isFinite(ayes) || !Number.isFinite(noes) || ayes + noes === 0) return "";
  return `${ayes > noes ? "Passed" : "Defeated"} ${ayes} to ${noes}`;
}

// One sentence on what sort of decision it was, for the "More about this vote" fold.
const KIND_NOTES = {
  "second-reading": "The first main vote on a bill: whether its overall idea goes any further.",
  "third-reading": "The last Commons vote on the whole bill, after the changes made to it.",
  "reasoned-amendment": "An attempt to stop a bill at its first main vote.",
  "new-clause": "A vote on one change to a bill, not on the bill as a whole.",
  "new-schedule": "A vote on one change to a bill, not on the bill as a whole.",
  amendment: "A vote on one change to a bill, not on the bill as a whole.",
  "lords-amendment": "Both Houses must agree a bill’s wording. This was about a change the Lords had made.",
  "opposition-day": "A motion chosen by an opposition party. It shows where MPs stand but does not change the law.",
  "statutory-instrument": "Detailed rules made by ministers under an earlier law. This vote decides whether they stand.",
  "draft-code": "Official guidance that needs MPs’ approval before it applies.",
};

export function kindNote(title) {
  const t = String(title ?? "");
  if (/stand part/i.test(t)) return "A vote on whether one section stays in the bill.";
  if (/budget resolution/i.test(t)) return "A Budget vote that lets a tax change go ahead while the full tax bill is debated.";
  if (/10 minute rule/i.test(t)) return "Asks permission to bring in a bill. Winning does not make it law.";
  if (/^government amendment/i.test(t)) return "The government rewrote an opposition party’s motion. Motions do not change the law.";
  if (voteSize(t) === "procedure") return "About how the debate is run, not about the policy itself.";
  return KIND_NOTES[explainDivision(t)?.kind] ?? "A recorded vote in the House of Commons.";
}

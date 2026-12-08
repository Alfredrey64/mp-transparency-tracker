// voteNotes.js
//
// Pure helpers for fetch-vote-notes.js, which explains votes on proposed changes to bills using the proposer's own explanatory statement from
// Parliament's Bills API. Nothing about a vote's content is made up: a vote with no usable statement gets no note.

const KIND = { "new clause": "NC", "new schedule": "NS", amendment: "" };

// "Finance Bill Committee: New Clause 24" -> { bill: "Finance Bill", number: "NC24" }. Votes on the other House's amendments are left alone: a number
// there means something else, and so does which way "Aye" cuts.
export function commonsAmendment(title) {
  const t = String(title ?? "").replace(/\s+/g, " ").trim();
  if (/lords amendment|reasoned|opposition day|government amendment/i.test(t)) return null;
  const bill = t.match(/^(.*?\bBill\b(?: \[Lords\])?)/)?.[1];
  const m = t.match(/\b(New Clause|New Schedule|Amendment)\s+(\d+[A-Z]*)\b/i);
  return bill && m ? { bill: bill.replace(/\s*\[Lords\]/i, ""), number: `${KIND[m[1].toLowerCase()]}${m[2]}` } : null;
}

// The Lords describe each vote in a note: "Lord Wolfson of Tredegar moved amendment 40, to leave out clause 16."
export function lordsAmendment(title, note) {
  const m = String(note ?? "").match(/\bmoved amendment (\d+[A-Z]*)\b/);
  return m ? { bill: String(title ?? "").replace(/\s*\[(HL|Lords)\]/i, "").trim(), number: m[1] } : null;
}

export const billKey = (name) => String(name ?? "").toLowerCase().replace(/\[(hl|lords)\]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

const strip = (html) => String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&rsquo;|&#8217;|&#x2019;/g, "’").replace(/&[lr]dquo;/g, '"').replace(/&#?\w+;/g, " ").replace(/\s+/g, " ").trim();

const VERBS = {
  requires: "require", ensures: "ensure", places: "place", removes: "remove", creates: "create", extends: "extend", links: "link", inserts: "insert",
  implements: "implement", provides: "provide", allows: "allow", prevents: "prevent", amends: "amend", sets: "set", gives: "give", makes: "make",
  adds: "add", reinstates: "reinstate", enables: "enable", ties: "tie", disapplies: "disapply", introduces: "introduce", limits: "limit", imposes: "impose", establishes: "establish", clarifies: "clarify", seeks: "seek",
};
const BASE = new Set(Object.values(VERBS).concat(["stop", "ban", "change", "reduce", "increase", "restore", "protect", "move", "keep", "apply", "exempt", "include", "exclude", "delay", "repeal", "retain", "replace", "bring", "put", "define"]));
// Long enough for a statement that lists several changes: cutting one off would drop some of them.
const MAX = 360;

// The first sentence of a statement, turned to read after "Voted for": "This amendment would remove X." -> "Remove X". A next sentence that adds a second
// change ("It also…") is kept. A statement that only says the change is technical, or that depends on another one, tells a reader nothing, so it gives "".
export function plainStatement(html) {
  const text = strip(html);
  if (!text || /\b(consequential|drafting (change|amendment)|paving amendment)\b/i.test(text)) return "";
  let first = text.match(/^.*?[.!?](?=\s+[A-Z]|$)/)?.[0] ?? text;
  // "This amendment, and others in the name of Lord X, would remove…" keeps only what comes after the "would".
  const m = first.match(/^(?:This|The) (?:new clause|new schedule|amendment)\b[^.]{0,160}?\b(?:would|seeks to|is intended to|aims to) (\w+)(.*)$/i)
    ?? first.match(/^(?:This|The) (?:new clause|new schedule|amendment)(?: will)?\s+(\w+)(.*)$/i);
  if (m) {
    const word = m[1].toLowerCase();
    const verb = VERBS[word] ?? (BASE.has(word) ? word : null);
    if (verb) first = `${verb[0].toUpperCase()}${verb.slice(1)}${m[2]}`.replace(/^Seek to (\w)/, (_, c) => c.toUpperCase()).replace(/ and sets out /, " and set out ");
  }
  first = first.replace(/[.\s]+$/, "");
  const more = text.slice((text.match(/^.*?[.!?](?=\s+[A-Z]|$)/)?.[0] ?? text).length).trim().match(/^((?:It|They) (?:would )?also\b.*?)[.!?](?=\s+[A-Z]|$)/)?.[1];
  if (more) first = `${first}; ${more[0].toLowerCase()}${more.slice(1)}`;
  if (first.length <= MAX) return first;
  return `${first.slice(0, first.lastIndexOf(" ", MAX)).replace(/[,;:]+$/, "")}…`;
}

export function proposer(sponsors) {
  const lead = (sponsors ?? []).find((s) => s.isLead) ?? sponsors?.[0];
  const party = lead?.party;
  if (!party) return "";
  if (/^(independent|non-affiliated|crossbench)/i.test(party)) return lead.house === "Lords" ? "A peer with no party" : "An independent MP";
  return `A ${party.replace(/ \(Co-op\)/, "")} ${lead.house === "Lords" ? "peer" : "MP"}`;
}

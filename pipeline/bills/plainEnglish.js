// plainEnglish.js
//
// The parts of the plain-English rewriting step that need no network, so they can be tested: what text each record is rewritten from, the instruction given to the model, the
// checks a rewrite must pass before the site shows it, and the cache that stops the same text being sent twice. The step itself is write-plain-english.js.
//
// The model only ever sees the official wording Parliament or the Government published (the committee's description of an inquiry, the Explanatory Note of an instrument), and it is
// told to use nothing else. A rewrite that adds a figure the source does not contain, includes a link, or is the wrong length is thrown away and the page keeps the official wording.

import { createHash } from "crypto";
import { isLay } from "../../frontend/src/lib/lay.js";

export const MODEL = "claude-haiku-5-5";
export const GEMINI_MODEL = "gemini-3.5-flash-lite";
// Google retires models, and serves some old ones only to keys that used them before; either way the answer is "404 Not Found". The step then moves on to the next name
// here, ending with the alias Google keeps pointed at its newest Flash model, so a retirement does not stop the rewrites.
export const GEMINI_FALLBACKS = ["gemini-3.1-flash-lite", "gemini-flash-latest"];
export const NOT_ENOUGH = "NOT_ENOUGH";

const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

// What a report is rewritten from: the report's own Summary where it has been read (fetch-official-text.js), otherwise the committee's description of the inquiry it came out
// of. A report with neither has nothing to rewrite, so it is left alone.
export function reportSource(r, official) {
  const summary = clean(official?.t);
  const text = summary || clean((r.about ?? []).join(" "));
  if (!text) return null;
  return { key: `report:${r.id}`, kind: summary ? "summary" : "report", title: clean(r.title), by: clean(r.committee), text };
}

// What an instrument is rewritten from: what the government's Explanatory Memorandum says it does, or else the sentences of its Explanatory Note picked out for the page.
export function instrumentSource(r, official) {
  const text = clean(official?.t) || clean((r.summary ?? []).join(" "));
  if (!text) return null;
  return { key: `si:${r.id}`, kind: "instrument", title: clean(r.name), by: clean(r.department), text };
}

// What a Lords vote is rewritten from: the change that was proposed, the reason its proposers gave, and what the bill's notes say about that part of the bill.
export function voteSource(id, title, record, clause) {
  const text = [record?.does && `The change: ${record.does}`, record?.why && `The reason given by those proposing it: ${record.why}`, clause?.t && `What that part of the bill does: ${clause.t}`]
    .filter(Boolean).map(clean).join(" ");
  if (!text) return null;
  return { key: `vote:${id}`, kind: "vote", title: clean(title), by: "", text };
}

// What a vote on one change to a bill is explained from, in three parts: how things stand, what would change and who it affects. Only a vote whose text says
// something beyond its number is worth sending.
export function explainSource(house, id, title, record, clause) {
  const parts = [record?.wording && `The wording put down: ${record.wording}`, record?.why && `The reason given by those proposing it: ${record.why}`, clause?.t && `What that part of the bill does: ${clause.t}`].filter(Boolean);
  if (!parts.length) return null;
  const text = [record.does && `The change: ${record.does}`, ...parts].filter(Boolean).map(clean).join(" ");
  return { key: `explain:${house}:${id}`, kind: "explain", title: clean(title), by: "", text };
}

// An audit report, a consultation, a motion or a standards report that nobody has put into plain English by hand: one line from its own official wording. `id` is the key the
// line is kept under in plainEntriesAuto.json.
export function entrySource(kind, id, title, by, text) {
  const body = clean(text);
  return body ? { key: `${kind}:${id}`, kind, title: clean(title), by: clean(by), text: body } : null;
}

export const hash = (source) => createHash("sha1").update(`${source.kind}|${source.title}|${source.by}|${source.text}`).digest("hex").slice(0, 16);

const RULES = [
  "Write in plain British English that a 12-year-old could follow. Use short, common words. Spell out or explain any jargon, abbreviation or legal term the first time it appears.",
  "Use only facts that are in the text you are given. Do not add background, causes, opinions, dates, figures or names that it does not contain, and do not guess what the result was.",
  "Keep every number, date and name exactly as given.",
  "Write one short paragraph of two or three sentences, no more than 70 words, with no heading, list, quotation marks or links.",
  `If the text does not say enough to explain it plainly, reply with exactly ${NOT_ENOUGH} and nothing else.`,
];

export const SYSTEM = {
  report: [
    "You rewrite a UK parliamentary select committee's own description of an inquiry so that anyone can understand what the report is about.",
    "Say what the committee looked into and why it matters, in the past tense. Do not say what the committee concluded or recommended, and do not say whether the government agreed: the text does not tell you.",
    ...RULES,
  ].join("\n"),
  summary: [
    "You rewrite the summary of a UK parliamentary select committee report so that anyone can understand what the report found.",
    "Say what the committee looked into and its main finding, and whether it affects people in daily life, only as far as the text says. Do not say whether the government agreed.",
    ...RULES,
  ].join("\n"),
  vote: [
    "You explain a proposed change to a UK bill that the House of Lords voted on, so that anyone can understand what would be different if it passed.",
    "Say what the change would do in everyday terms and who it would affect, using only the text given. Do not say whether it passed, and do not say whether it is good or bad.",
    ...RULES,
  ].join("\n"),
  explain: [
    "You explain one vote in the UK Parliament on a change to a bill, for someone who does not know what a clause or an amendment is.",
    "Reply with exactly three lines, each starting with the label shown and nothing before or after them:",
    "NOW: how things stand without this change (leave it empty after the label if the text does not say)",
    "CHANGE: what would be different if the change were made",
    "WHO: who it would affect in everyday life",
    "Each line is one sentence of no more than 35 words, in plain British English that a 12-year-old could follow, with no quotation marks or links.",
    "Use only facts that are in the text you are given. Do not add background, opinions, figures or names that it does not contain. Do not say whether the change was made, or whether it is good or bad.",
    `If the text does not say enough to explain the change and who it affects, reply with exactly ${NOT_ENOUGH} and nothing else.`,
  ].join("\n"),
  audit: [
    "You rewrite what a UK National Audit Office report says about itself so that anyone can understand what the auditors looked at and, only if the text says, what they found.",
    "Do not soften or sharpen the findings.",
    ...RULES,
  ].join("\n"),
  consultation: [
    "You rewrite the description of a UK government consultation so that anyone can understand what the public is being asked.",
    "Start with the question being asked, in everyday words. Do not say what the government will decide, and do not say whether the idea is good or bad.",
    ...RULES,
  ].join("\n"),
  motion: [
    "You rewrite a UK early day motion, a statement an MP puts down for other MPs to sign, so that anyone can understand what it asks for.",
    "Start with a verb such as Asks, Congratulates or Regrets, so it reads as what the motion does, not as fact. Do not say the claims in it are true.",
    ...RULES,
  ].join("\n"),
  privatebill: [
    "You explain what a UK private member's bill, a proposed law brought in by an MP or peer who is not a government minister, would do, using only its official title.",
    "Start with the words This bill would. Name each main thing it would change. If the title does not say what would change, say that the official title gives no detail. Do not say whether it is good or bad.",
    ...RULES,
  ].join("\n"),
  standards: [
    "You rewrite what the House of Commons Committee on Standards said about one MP so that anyone can understand what happened and what followed.",
    "Do not add blame, motive or detail, and do not turn an allegation into a finding. Keep every finding and penalty exactly as strong as the text has it.",
    ...RULES,
  ].join("\n"),
  instrument: [
    "You rewrite the government's explanation of a UK statutory instrument (a law made by a minister under powers Parliament gave them) so that anyone can understand what it does.",
    "Say what changes, who or what it affects and, if the text says, when. Describe the effect in everyday terms. Do not say whether it is good or bad.",
    ...RULES,
  ].join("\n"),
};

const LABELS = { audit: ["Audit report", "Department"], consultation: ["Consultation", "Department"], motion: ["Early day motion", "Tabled by"], standards: ["Standards report", "Committee"], privatebill: ["Private member's bill", "Brought in by"] };

export function userMessage(source) {
  const report = source.kind === "report" || source.kind === "summary";
  const [what, who] = LABELS[source.kind] ?? [report ? "Report" : source.kind === "vote" || source.kind === "explain" ? "Bill" : "Instrument", report ? "Committee" : "Laid by"];
  return [
    `${what}: ${source.title}`,
    source.by && `${who}: ${source.by}`,
    "",
    "Official text:",
    source.text,
  ].filter((l) => l !== false && l !== undefined && l !== null).join("\n");
}

const numbersIn = (s) => String(s).match(/\d[\d,.]*/g)?.map((n) => n.replace(/[,.]+$/, "").replace(/,/g, "")) ?? [];

// Plain words only, with no link, markup or figure that the source does not have.
function fits(text, source) {
  if (/https?:|www\.|@|\n|[#*_`]/.test(text)) return false;
  const known = new Set(numbersIn(`${source.title} ${source.by} ${source.text}`));
  if (numbersIn(text).some((n) => !known.has(n))) return false;
  if (/\b(as an ai|i cannot|i can't|i'm unable|here is|here's)\b/i.test(text)) return false;
  // A rewrite that is still in legal language ("section 44", "makes provision") is no use to a lay reader; the page then builds its own summary from the title.
  return isLay(text, { maxSentence: 60 });
}

// Returns the tidied rewrite if it is fit to show, otherwise null.
export function checkRewrite(output, source) {
  const text = clean(output).replace(/^["“]+|["”]+$/g, "");
  if (!text || text.includes(NOT_ENOUGH)) return null;
  if (text.length < 40 || text.length > 520 || text.split(/\s+/).length > 85) return null;
  return fits(text, source) ? text : null;
}

// The three labelled lines of a vote explanation as {now?, change, who}, or null when the change or who it affects is missing or unfit. An unfit "now" is left out.
export function checkExplained(output, source) {
  if (String(output).includes(NOT_ENOUGH)) return null;
  const part = (label) => {
    const text = clean(new RegExp(`^\\s*${label}:[ \\t]*(.*)$`, "m").exec(String(output))?.[1]);
    return text.length >= 10 && text.length <= 300 && fits(text, source) ? text : null;
  };
  const [now, change, who] = ["NOW", "CHANGE", "WHO"].map(part);
  return change && who ? { ...(now ? { now } : {}), change, who } : null;
}

// The cache is { [key]: { h: hash of the source, t: the rewrite } }. A rewrite is reused while the source text it came from is unchanged.
export function fromCache(cache, source) {
  const hit = cache?.[source.key];
  return hit && hit.h === hash(source) ? hit.t : undefined;
}

export function toCache(cache, source, text) {
  return { ...cache, [source.key]: { h: hash(source), t: text } };
}

// watchingExamples.js
//
// Pure helpers for fetch-watching-examples.js, which finds a recent real example of each thing the "Watching Parliament, decoded" page explains, in Hansard and in the Commons
// votes records. Words are only ever cut short (marked with …), never changed. Anything that reads as being about death, violence or abuse is passed over, so that a page
// explaining how Parliament talks never lifts a line out of somebody's tragedy.

const SENSITIVE = /\b(dead|deaths?|die[ds]?|dying|kill\w*|murder\w*|suicid\w*|abuse[ds]?|abusive|rape[ds]?|sexual\w*|groom\w*|terror\w*|violen\w*|victims?|attack\w*|stabb?\w*|shot|shooting|tragic\w*|tragedy|bereave\w*|mourn\w*|funeral|condolences?|genocide|hostages?|massacre|bomb\w*|racis\w*|antisemit\w*|islamophobi\w*)\b/i;
export const sensitive = (...texts) => texts.some((t) => SENSITIVE.test(String(t ?? "")));

export const plain = (html) => String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, "’").replace(/\s+/g, " ").trim();

// Whole sentences up to `max` characters; if the first is longer than that, as many words of it as fit. A full stop after "hon", "Mr", "Dr" and the like does not end one.
export function clip(text, max) {
  const t = plain(text);
  if (t.length <= max) return t;
  const ends = [...t.matchAll(/[.?!](?=\s+[A-Z“"(])/g)].map((m) => m.index + 1).filter((i) => !/\b(hon|rt|Mr|Mrs|Ms|Dr|St|No)\.$/.test(t.slice(0, i)));
  const whole = ends.filter((i) => i <= max).at(-1);
  if (whole && whole >= Math.min(24, max / 3)) return t.slice(0, whole);
  return `${t.slice(0, max - 1).replace(/[\s,;:]+\S*$/, "")}…`;
}

const sentences = (text) => plain(text).split(/(?<=[.?!])(?<!\b(?:hon|rt|Mr|Mrs|Ms|Dr|St|No)\.)\s+/);
const GREETING = /^(thank you|thanks|merry christmas|happy (christmas|new year)|a (very )?(happy|merry))\b/i;
// Leaves out the pleasantries a speech opens with, or (for a question) everything before the question itself. Anything left out is marked with …
export function toThePoint(text, question = false) {
  const all = sentences(text);
  let from = all.findIndex((s) => !GREETING.test(s));
  if (question) {
    const asked = all.findIndex((s) => s.endsWith("?"));
    if (asked >= 0) from = asked;
  }
  return from > 0 ? `…${all.slice(from).join(" ")}` : all.join(" ");
}

// A line of the record, ready to show: `words` for the caption and `short` for the speech bubble. `as` says which figure in the picture says it.
export const line = (as, who, text) => ({ as, who: who.replace(/\s*\[[A-Z]\]/g, "").trim(), words: clip(text, 180), short: clip(text, 58) });

// The things actually said in a debate, in order.
export const spoken = (debate) => (debate?.Items ?? []).filter((i) => i.ItemType === "Contribution" && i.HRSTag !== "hs_ColumnNumber")
  .map((i) => ({ who: i.AttributedTo ?? "", tag: i.HRSTag, text: plain(i.Value) })).filter((c) => c.text);

const isChair = (who) => /Speaker|in the Chair/.test(who);
// "The Prime Minister (Bea Bold)" and "Bea Bold (Town) (Lab)" are both Bold.
const surname = (who) => ((/^The .*?\(([^)]+)\)/.exec(who)?.[1] ?? who.replace(/\s*\(.*$/, "")).trim().split(" ").at(-1)) ?? "";
const same = (a, b) => surname(a) !== "" && a.includes(surname(b));

// Prime Minister's Questions: the first two questions from whoever the Speaker calls for the Opposition, and their answers.
export function pmqsLines(debate) {
  const all = spoken(debate);
  const called = all.findIndex((c) => isChair(c.who) && /Leader of the Opposition/.test(c.text));
  if (called < 0) return null;
  const rest = all.slice(called + 1).filter((c) => !isChair(c.who));
  const [q1, a1, q2, a2] = rest;
  if (!a2 || !same(q2.who, q1.who) || !same(a2.who, a1.who)) return null;
  return [line("loto", q1.who, toThePoint(q1.text, true)), line("pm", a1.who, toThePoint(a1.text)), line("loto", q1.who, toThePoint(q2.text, true)), line("pm", a1.who, toThePoint(a2.text))];
}

// A question to a minister: the printed question, the answer, and the follow-up from the same MP.
export function oralLines(debate) {
  const all = spoken(debate);
  const asked = all.find((c) => c.tag === "Question" && /^\d+\./.test(c.text));
  if (!asked) return null;
  const after = all.filter((c) => c.tag !== "Question" && !isChair(c.who));
  const [answer, follow] = after;
  if (!follow || !same(follow.who, asked.who)) return null;
  return [line("mp", asked.who, asked.text), line("minister", answer.who, toThePoint(answer.text)), line("mp", asked.who, toThePoint(follow.text, true))];
}

export function urgentLines(debate) {
  const all = spoken(debate);
  const at = all.findIndex((c) => c.text.startsWith("(Urgent Question)"));
  const answer = at < 0 ? null : all.slice(at + 1).find((c) => !isChair(c.who));
  return answer ? [line("mp", all[at].who, all[at].text.replace(/^\(Urgent Question\):\s*/, "")), line("minister", answer.who, toThePoint(answer.text))] : null;
}

export function pointLines(debate) {
  const all = spoken(debate);
  const at = all.findIndex((c) => /^On a point of order/i.test(c.text));
  const reply = at < 0 ? null : all.slice(at + 1).find((c) => isChair(c.who));
  return reply ? [line("mp", all[at].who, all[at].text), line("speaker", reply.who, reply.text)] : null;
}

// The Speaker calling for order, in few words.
export function orderLines(debate) {
  const hit = spoken(debate).find((c) => isChair(c.who) && /^Order[.!]/.test(c.text) && c.text.length <= 110 && !sensitive(c.text));
  return hit ? [line("speaker", hit.who, hit.text)] : null;
}

// The sentence in which an MP calls somebody "my hon. Friend", and one in which another calls somebody "the hon. Member", "Gentleman" or "Lady".
export function friendLines(debate) {
  const all = spoken(debate).filter((c) => !isChair(c.who));
  const sentence = (pattern) => {
    for (const c of all) {
      const s = c.text.split(/(?<=[.?!])(?<!\b(?:hon|rt|Mr|Mrs|Ms|Dr|St|No)\.)\s+/).find((x) => pattern.test(x) && x.length <= 200 && !sensitive(x));
      if (s) return line("mp", c.who, s);
    }
    return null;
  };
  const friend = sentence(/\bmy (right )?hon\. (and \w+ )?Friend\b/i), other = sentence(/\bthe (right )?hon\. (and \w+ )?(Member for|Gentleman|Lady)\b/i);
  return friend && other ? [friend, other] : null;
}

// Half an hour at the end of the day: the motion, and how the MP who asked for it began.
export function adjournLines(debate) {
  const all = spoken(debate);
  if (!all.some((c) => /That this House do now adjourn/.test(c.text))) return null;
  const first = all.find((c) => c.who && !isChair(c.who));
  return first ? [line("speaker", "The motion", "That this House do now adjourn."), line("mp", first.who, first.text)] : null;
}

// How the record shows something agreed on the voices.
export const agreedOnVoices = (debate) => spoken(debate).some((c) => /Question put and agreed to/.test(c.text));

// The votes worth showing, best first: both sides turned up and it was walked through the lobbies (a "deferred" vote is on paper, with no tellers). Those with more Ayes than
// Noes come first, so that they fit the picture's two sides.
export function likelyDivisions(list) {
  const real = list.filter((d) => !d.IsDeferred && d.AyeCount >= 40 && d.NoCount >= 40 && !sensitive(d.Title));
  return [...real.filter((d) => d.AyeCount > d.NoCount), ...real.filter((d) => d.AyeCount <= d.NoCount)];
}

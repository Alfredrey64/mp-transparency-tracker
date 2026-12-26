// Real examples of the opposition's front bench at work, for the Shadow cabinet page: what a shadow asked at question time and what the minister answered, and the motions
// the official opposition pushed to a vote on its own days with what each one called for. All of it is word for word from Hansard. Pure (no network), so the rules can be tested.
// Nothing is rewritten or summarised. Words are only left off (greetings at the start, or the end of a long passage), and the page says so with a "…".

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…", pound: "£" };

export function plainText(html) {
  return String(html ?? "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (all, name) => ENTITIES[name.toLowerCase()] ?? all)
    .replace(/\s+/g, " ")
    .trim();
}

// Whole sentences up to `max` characters. { text, cut } where cut means something was left off the end.
export function clip(text, max) {
  if (text.length <= max) return { text, cut: false };
  const sentences = text.split(/(?<=[.?!][”’"']?)\s+(?=[A-Z“‘"'(£0-9])/);
  let out = "";
  for (const s of sentences) {
    if (`${out} ${s}`.trim().length > max) break;
    out = `${out} ${s}`.trim();
  }
  if (out.length >= max * 0.3) return { text: out, cut: true };
  const words = text.slice(0, max);
  return { text: words.slice(0, words.lastIndexOf(" ")).replace(/[,;:–—-]+$/, ""), cut: true };
}

// Question numbers ("T1.") and the greetings some questions open with say nothing about the subject.
const GREETING = /^(?:thank you|mr speaker|madam deputy speaker|a (?:very )?(?:happy|merry)|may i (?:start|begin|also|first)|let me (?:start|begin)|can i (?:start|begin)|i (?:would like|want) to (?:wish|thank|pay tribute)|i am sure (?:that )?(?:the thoughts|the whole house|all)|i join|happy)\b[^.?!]*[.?!]\s*/i;

export function tidyOpening(text) {
  let out = text.replace(/^T\d+\.\s*/, "");
  let greeted = false;
  while (GREETING.test(out) && out.replace(GREETING, "").length > 60) {
    out = out.replace(GREETING, "");
    greeted = true;
  }
  return { text: out, greeted };
}

// Pleasantries left in the middle of a quote make it a poorer example, not a wrong one.
const PLEASANTRY = /\b(christmas|thank you|congratulat|tribute|indulge|birthday|pleasure to see)/i;

const CHAIR = /\b(speaker|chairman|chair)\b/i;
const MINISTER = /^(the )?((parliamentary under-secretary|minister|secretary of state|chancellor|prime minister|attorney general|solicitor general|paymaster general|leader of the house|chief secretary|economic secretary|financial secretary|exchequer secretary|first secretary|deputy prime minister)\b)/i;

// The contributions of a debate in order, the paragraphs of one speech joined together.
export function speeches(items) {
  const titles = new Map();
  const out = [];
  for (const item of [...(items ?? [])].sort((a, b) => (a.OrderInSection ?? 0) - (b.OrderInSection ?? 0))) {
    if (item.ItemType !== "Contribution" || !item.MemberId) continue;
    const text = plainText(item.Value);
    if (!text) continue;
    const attributed = plainText(item.AttributedTo);
    const office = attributed.replace(/\s*\([^()]*\)\s*$/, "").trim();
    if (MINISTER.test(office) && !titles.has(item.MemberId)) titles.set(item.MemberId, office.replace(/^the /i, ""));
    const last = out.at(-1);
    if (last && last.member === item.MemberId) last.text += ` ${text}`;
    else out.push({ member: item.MemberId, chair: CHAIR.test(attributed), text, contribution: item.ExternalId });
  }
  return { list: out, titles };
}

// The shadow's first speech in a debate and the minister's reply straight after it, or null.
export function findExchange(items, shadowId, ministers = new Set()) {
  const { list, titles } = speeches(items);
  const at = list.findIndex((s) => s.member === shadowId && !s.chair);
  if (at < 0) return null;
  const reply = list.slice(at + 1).find((s) => !s.chair);
  if (!reply || reply.member === shadowId || !(titles.has(reply.member) || ministers.has(reply.member))) return null;
  return { asked: list[at], reply, replyTitle: titles.get(reply.member) ?? null };
}

const topicOf = (title) => (/^engagements$/i.test(title) ? "Prime Minister’s Questions" : title);

export const hansardLink = (date, debate, title, contribution) =>
  `https://hansard.parliament.uk/Commons/${date}/debates/${debate}/${encodeURIComponent(String(title).replace(/[^A-Za-z0-9]+/g, ""))}${contribution ? `#contribution-${contribution}` : ""}`;

// How long each side may run before it is cut.
const LIMITS = { q: 520, a: 620 };

// One exchange from a question-time debate, or null.
export function exampleFrom({ overview, items }, shadow, ministers) {
  if (!/question/i.test(overview?.HRSTag ?? "")) return null;
  const found = findExchange(items, shadow.id, ministers);
  if (!found) return null;
  const opening = tidyOpening(found.asked.text);
  const q = clip(opening.text, LIMITS.q);
  const a = clip(found.reply.text.replace(/^T\d+\.\s*/, ""), LIMITS.a);
  // it has to ask something, and both sides have to say enough to make sense on their own
  if (q.text.length < 90 || a.text.length < 90 || !q.text.includes("?")) return null;
  const date = String(overview.Date).slice(0, 10);
  const title = plainText(overview.Title);
  return {
    shadow,
    reply: { id: found.reply.member, title: found.replyTitle },
    date,
    topic: topicOf(title),
    question: q.text,
    questionCut: q.cut,
    greeted: opening.greeted,
    answer: a.text,
    answerCut: a.cut,
    url: hansardLink(date, overview.ExtId, title, found.asked.contribution),
  };
}

// A quote that opens by pointing back at something left unsaid ("She is very welcome to…") is hard to follow on its own.
const BACKWARD = /^(she|he|it|that|this|they|so|and|but|well)\b/i;

// The best of what was found: one for each shadow, never one that cannot stand on its own; quoted whole and to the point first, then newest.
export function choose(found, most = 8) {
  const score = (e) => (PLEASANTRY.test(`${e.question} ${e.answer}`) ? 0 : 4) + (e.questionCut ? 0 : 1) + (e.answerCut ? 0 : 1);
  const best = new Map();
  for (const e of found.filter((x) => !BACKWARD.test(x.question)).sort((a, b) => score(b) - score(a) || b.date.localeCompare(a.date))) {
    if (!best.has(e.shadow.id)) best.set(e.shadow.id, e);
  }
  return [...best.values()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, most);
}

// A division the opposition forced on one of its own days: { id, date, title, ayes, noes } or null when it was somebody else's.
export function oppositionMotion(division, party) {
  const title = String(division?.Title ?? "");
  if (!/^opposition day\b/i.test(title) || /amendment/i.test(title)) return null;
  const tellers = division.AyeTellers ?? [];
  if (!tellers.length || !tellers.every((t) => t.Party === party)) return null;
  const subject = title.replace(/^opposition day( motion)?\s*[:–—-]?\s*/i, "").replace(/\s*[:–—-]?\s*opposition (day )?motion$/i, "").trim();
  if (!subject) return null;
  return { id: division.DivisionId, date: String(division.Date).slice(0, 10), title: subject.charAt(0).toUpperCase() + subject.slice(1), ayes: division.AyeCount, noes: division.NoCount };
}

// The motion's own wording in a debate: who moved it, and each thing it called on the Government to do, in its words. A motion that only states a view has no
// such call, so what it asked the House to say is given instead. { mover, asks, says, contribution } or null.
export function motionWording(items) {
  const item = (items ?? []).find((i) => i.ItemType === "Contribution" && i.MemberId && /That this House/.test(i.Value ?? ""));
  if (!item) return null;
  const from = item.Value.slice(item.Value.indexOf("That this House"));
  const motion = plainText(from.split(/\r?\n\s*\r?\n|<\/p>|<br\s*\/?>\s*<br\s*\/?>/i)[0]);
  const asks = [...motion.matchAll(/\bcalls (?:on|upon) (?:the |His Majesty’s |His Majesty's )?Government ((?:not )?to [^;]+?)(?=;|\.?$|\. [A-Z])/g)]
    .map((m) => m[1].replace(/[,;.]?\s*(and)?$/, "").trim())
    .map((ask) => { const short = clip(ask, 210); return short.cut ? `${short.text}…` : ask; })
    .slice(0, 3);
  const short = (text) => { const cut = clip(text, 210); return cut.cut ? `${cut.text}…` : text; };
  const says = asks.length ? [] : motion.replace(/^That this House\s+/, "").split(/;\s*(?:and\s+)?/).map((c) => c.replace(/^(further|also)\s+/, "").replace(/[.,]$/, "").trim()).filter(Boolean).slice(0, 3).map(short);
  return { mover: item.MemberId, asks, says, contribution: item.ExternalId };
}

// edms.js
//
// Early day motions: how many each sitting MP has signed, and how many they have tabled, over the last 12 months, from Parliament's Early Day Motions API
// (oralquestionsandmotions-api.parliament.uk). An early day motion is a message to the government put down by an MP for other MPs to sign: it is almost never debated, so the
// number of signatures shows what backbenchers want to be seen supporting, not what will happen. Ministers, their aides and the Speaker's team do not sign them by convention.
// Pure functions, no network, so they can be tested.

// What a motion asks, in one short line, taken from its own wording. A motion is one long sentence: "That this House congratulates ...; notes ...; and calls on the Government to
// do X." The last part says what is wanted, so that is the line shown ("Asks the government to do X."). A motion that asks for nothing is introduced by its first part instead
// ("Congratulates ..."). Nothing is added to the words; they are only picked out and shortened.
const SAY_MAX = 230;
const ASKS = /^(?:calls? (?:on|upon|for)|urges|asks|requests|demands)\b/i;
const LEADING = /^(?:that this house|and|but|also|further|therefore|so|it)\b[\s,]*/i;

const trimLeading = (part) => {
  let out = part.trim();
  while (LEADING.test(out)) out = out.replace(LEADING, "");
  return out;
};

const clip = (s) => {
  const line = s.replace(/\s+/g, " ").replace(/[\s.;,:]+$/, "");
  if (line.length <= SAY_MAX) return `${line}.`;
  const cut = line.slice(0, SAY_MAX);
  const at = cut.lastIndexOf(", ") > 130 ? cut.lastIndexOf(", ") : cut.lastIndexOf(" ");
  return `${cut.slice(0, at).replace(/[\s.;,:]+$/, "")}…`;
};

export function motionSay(m) {
  const text = String(m?.MotionText ?? "").replace(/\s+/g, " ").trim();
  if (!text) return null;
  if (/\bbe annulled\b/i.test(text)) return clip(m.StatutoryInstrumentTitle ? `Asks for a law made by ministers to be cancelled: ${m.StatutoryInstrumentTitle}` : "Asks for a law made by ministers to be cancelled");
  if (/\bbe disapproved\b/i.test(text)) return /immigration rules/i.test(text) ? "Asks for a set of changes to the immigration rules to be rejected." : "Asks for a change put forward by ministers to be rejected.";
  const parts = text.split(/;\s*|\.\s+(?=(?:And|Further|Therefore|Calls|Urges)\b)/).map(trimLeading).filter(Boolean);
  const ask = parts.filter((p) => ASKS.test(p)).at(-1);
  let line = ask ?? parts[0];
  if (!line) return null;
  line = line
    .replace(/^(?:calls? (?:on|upon)|urges|requests) /i, "Asks ")
    .replace(/^calls? for /i, "Calls for ")
    .replace(/\bthe Government of the United Kingdom of Great Britain and Northern Ireland\b/gi, "the UK government")
    .replace(/\b(the|The) (UK |Scottish |Welsh )?Government\b/g, (_, the, which) => `${the} ${which ?? ""}government`)
    .replace(/\b([Hh])is Majesty's government\b/g, "the government");
  return clip(line.charAt(0).toUpperCase() + line.slice(1));
}

// The members' own key in the file is their Parliament member id (as a string).
const isMotion = (m) => m && m.AmendmentToMotionId == null;

// A list entry -> the few fields the site shows.
export function shapeMotion(m) {
  if (!isMotion(m) || !Number.isInteger(m.Id) || !m.Title) return null;
  return { id: m.Id, uin: m.UIN ?? null, title: String(m.Title).trim(), date: typeof m.DateTabled === "string" ? m.DateTabled.slice(0, 10) : null, signers: Number.isInteger(m.SponsorsCount) ? m.SponsorsCount : null, by: m.PrimarySponsor?.MnisId ?? m.MemberId ?? null, say: motionSay(m), text: String(m.MotionText ?? "").replace(/\s+/g, " ").trim() || null };
}

// The signers on one motion (detail response) -> member ids, leaving out anyone who withdrew their name.
export function signerIds(detail) {
  const list = detail?.Sponsors;
  if (!Array.isArray(list)) return null;
  return list.filter((s) => s && !s.IsWithdrawn && Number.isInteger(s.MemberId)).map((s) => s.MemberId);
}

export const median = (values) => {
  const v = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : Math.round((v[mid - 1] + v[mid]) / 2);
};

// motions: shaped motions; signed: Map of motion id -> member ids; currentIds: ids of sitting MPs.
// -> { from, to, motions, median, members: { id: { signed, tabled, latest: [{ id, uin, title, date, signers }] } } } with an entry for every sitting MP (zeros included).
export function buildEdms(motions, signed, currentIds, { from, to }) {
  const members = {};
  const entry = (id) => (members[id] ??= { signed: 0, tabled: 0, latest: [] });
  for (const id of currentIds) entry(id);
  for (const m of motions) {
    const ids = signed.get(m.id);
    if (!ids) continue;
    for (const id of new Set(ids)) if (members[id]) members[id].signed += 1;
    if (m.by != null && members[m.by]) {
      members[m.by].tabled += 1;
      members[m.by].latest.push({ id: m.id, uin: m.uin, title: m.title, date: m.date, signers: m.signers, ...(m.say && { say: m.say }) });
    }
  }
  for (const e of Object.values(members)) {
    e.latest.sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.id - a.id);
    e.latest = e.latest.slice(0, 3);
  }
  return { from, to, motions: motions.length, median: median(currentIds.map((id) => members[id].signed)), members };
}

// The full wording of the motions the site shows (each MP's latest), kept apart from the counts so the page does not download it. write-plain-english.js rewrites from it.
export function shownTexts(motions, file) {
  const shown = new Set(Object.values(file.members).flatMap((e) => e.latest.map((x) => x.id)));
  return Object.fromEntries(motions.filter((m) => shown.has(m.id) && m.text).map((m) => [m.id, { title: m.title, text: m.text }]));
}

export function windowTo(today) {
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCFullYear(d.getUTCFullYear() - 1);
  return { from: d.toISOString().slice(0, 10), to: today };
}

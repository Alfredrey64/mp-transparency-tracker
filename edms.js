// edms.js
//
// Early day motions: how many each sitting MP has signed, and how many they have tabled, over the last 12 months, from Parliament's Early Day Motions API
// (oralquestionsandmotions-api.parliament.uk). An early day motion is a message to the government put down by an MP for other MPs to sign: it is almost never debated, so the
// number of signatures shows what backbenchers want to be seen supporting, not what will happen. Ministers, their aides and the Speaker's team do not sign them by convention.
// Pure functions, no network, so they can be tested.

// The members' own key in the file is their Parliament member id (as a string).
const isMotion = (m) => m && m.AmendmentToMotionId == null;

// A list entry -> the few fields the site shows.
export function shapeMotion(m) {
  if (!isMotion(m) || !Number.isInteger(m.Id) || !m.Title) return null;
  return { id: m.Id, uin: m.UIN ?? null, title: String(m.Title).trim(), date: typeof m.DateTabled === "string" ? m.DateTabled.slice(0, 10) : null, signers: Number.isInteger(m.SponsorsCount) ? m.SponsorsCount : null, by: m.PrimarySponsor?.MnisId ?? m.MemberId ?? null };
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
      members[m.by].latest.push({ id: m.id, uin: m.uin, title: m.title, date: m.date, signers: m.signers });
    }
  }
  for (const e of Object.values(members)) {
    e.latest.sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.id - a.id);
    e.latest = e.latest.slice(0, 3);
  }
  return { from, to, motions: motions.length, median: median(currentIds.map((id) => members[id].signed)), members };
}

export function windowTo(today) {
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCFullYear(d.getUTCFullYear() - 1);
  return { from: d.toISOString().slice(0, 10), to: today };
}

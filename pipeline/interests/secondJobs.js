// secondJobs.js
//
// Outside work and payments MPs have declared in the Register of Members' Financial Interests (category 1, "Employment and earnings"), summed up across all sitting MPs.
// Two kinds of entry matter here:
//   - ad hoc payments: one-off payments, each with the day it was received and an amount ("Payment received on 13 May 2026 - £5,000.00"), and
//   - ongoing paid employment: a standing paid job or agreement, which the register does not give a single comparable amount for, so it is counted but never added up.
// A payment is counted only if it was received in the 12 months to the day the file was built. The register is what MPs have declared: a payment below the threshold, or one not yet
// registered, is not here. Pure functions, no network, so they can be tested.

export const ADHOC = "Employment and earnings - Ad hoc payments";
export const ONGOING = "Employment and earnings - Ongoing paid employment";

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

// "Payment received on 13 May 2026 - £555.72" -> "2026-05-13", or null.
export function receivedOn(summary) {
  const m = /received on (\d{1,2}) (\w+) (\d{4})/i.exec(String(summary ?? ""));
  const month = m ? MONTHS.indexOf(m[2].toLowerCase()) : -1;
  if (month < 0) return null;
  return `${m[3]}-${String(month + 1).padStart(2, "0")}-${String(Number(m[1])).padStart(2, "0")}`;
}

export const windowTo = (today) => {
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCFullYear(d.getUTCFullYear() - 1);
  return { from: d.toISOString().slice(0, 10), to: today };
};

export const median = (values) => {
  const v = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : Math.round((v[mid - 1] + v[mid]) / 2);
};

// Labour (Co-op) MPs are Labour MPs who are also members of the Co-operative Party; they are counted with Labour.
const partyOf = (p) => (/^Labour \(Co-op\)$/i.test(String(p ?? "")) ? "Labour" : p);

// The Parliament member number in a thumbnail address (".../Members/4212/Thumbnail"): it names the portrait files kept on the site, and is not the same as the database id. Null when there is none.
export const faceOf = (url) => /\/Members\/(\d+)\/Thumbnail/i.exec(String(url ?? ""))?.[1] ?? null;

const fieldOf = (entry, name) => {
  const v = entry?.fields?.find((f) => f.name === name)?.value;
  return v === "" || v === null || v === undefined ? null : v;
};
const tidy = (s) => (s === null ? null : String(s).replace(/\s+/g, " ").replace(/[\s,;]+$/, "").trim() || null);

// Who paid, and for what, behind the counted payments. ids: the register's numbers for those payments; entries: Map(number -> the register's own entry), holding the payments and the
// job entries they hang from. A payment made through an agent (a speakers' bureau, a publisher's agent) is listed under whoever ultimately paid, with the agent in `via`. Where the
// register keeps the client's name confidential, `name` is null. Throws if a counted payment has no entry, so a list that does not match its total is never written.
export function payersOf(ids, entries) {
  const groups = new Map();
  for (const id of ids) {
    const e = entries.get(id);
    if (!e) throw new Error(`The register entry ${id} could not be read.`);
    const job = e.parentInterestId ? entries.get(e.parentInterestId) : null;
    const both = (name) => tidy(fieldOf(e, name)) ?? tidy(fieldOf(job, name));
    const other = fieldOf(e, "IsUltimatePayerDifferent") === true;
    let name = other ? tidy(fieldOf(e, "UltimatePayerName")) : both("PayerName");
    if (name && /^confidential$/i.test(name)) name = null;
    const via = other ? both("PayerName") : null;
    const key = `${(name ?? "").toLowerCase()}|${(via ?? "").toLowerCase()}`;
    const g = groups.get(key) ?? { name, via, work: both("JobTitle"), business: other ? tidy(fieldOf(e, "UltimatePayerNatureOfBusiness")) : both("PayerNatureOfBusiness"), total: 0, payments: [] };
    const amount = Number(fieldOf(e, "Value")) || 0;
    g.total = Math.round((g.total + amount) * 100) / 100;
    g.payments.push({ on: fieldOf(e, "ReceivedDate"), amount, hours: Number(fieldOf(e, "HoursWorked")) || null, note: tidy(fieldOf(e, "PaymentDescription")) ?? tidy(fieldOf(e, "HoursDetails")) });
    groups.set(key, g);
  }
  for (const g of groups.values()) g.payments.sort((a, b) => String(b.on).localeCompare(String(a.on)));
  return [...groups.values()].sort((a, b) => b.total - a.total || String(a.name).localeCompare(String(b.name)));
}

// The summary with each of the top MPs' `ids` turned into the list of who paid them.
export const withPayers = (summary, entries) => ({ ...summary, top: summary.top.map(({ ids, ...m }) => ({ ...m, payers: payersOf(ids, entries) })) });

// mps: [{ id, name, party, party_colour, constituency, thumbnail_url }]; interests: [{ politician_id, category, summary, value_amount, parliament_interest_id }]; window: { from, to }.
export function buildSecondJobs(mps, interests, { from, to }) {
  const byId = new Map(mps.map((m) => [m.id, m]));
  const paid = new Map(); // mp id -> { total, payments }
  const ongoing = new Set();
  for (const r of interests) {
    if (!byId.has(r.politician_id)) continue;
    if (r.category === ONGOING) ongoing.add(r.politician_id);
    if (r.category !== ADHOC || !(r.value_amount > 0)) continue;
    const day = receivedOn(r.summary);
    if (!day || day < from || day > to) continue;
    const e = paid.get(r.politician_id) ?? { total: 0, payments: 0, ids: [] };
    e.total += r.value_amount;
    e.payments += 1;
    e.ids.push(r.parliament_interest_id);
    paid.set(r.politician_id, e);
  }
  const round = (v) => Math.round(v * 100) / 100;
  const totals = [...paid.values()].map((e) => e.total);
  const parties = new Map();
  for (const m of mps) {
    const party = partyOf(m.party);
    const p = parties.get(party) ?? { party, colour: m.party_colour ?? null, mps: 0, withOutside: 0, total: 0 };
    p.mps += 1;
    if (paid.has(m.id) || ongoing.has(m.id)) p.withOutside += 1;
    p.total += paid.get(m.id)?.total ?? 0;
    parties.set(party, p);
  }
  const top = [...paid.entries()]
    .map(([id, e]) => ({ id, name: byId.get(id).name, party: byId.get(id).party, colour: byId.get(id).party_colour ?? null, constituency: byId.get(id).constituency ?? null, face: faceOf(byId.get(id).thumbnail_url), total: round(e.total), payments: e.payments, ids: e.ids }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name))
    .slice(0, 15);
  const anyOutside = new Set([...paid.keys(), ...ongoing]);
  // Everyone with outside pay of either kind, for the seat picture on the page (each bright seat names its MP). `total` is 0 for an MP with only an ongoing job, whose amount the register does not give.
  const members = [...anyOutside]
    .map((id) => ({ id, name: byId.get(id).name, party: byId.get(id).party ?? null, colour: byId.get(id).party_colour ?? null, constituency: byId.get(id).constituency ?? null, face: faceOf(byId.get(id).thumbnail_url), total: round(paid.get(id)?.total ?? 0), payments: paid.get(id)?.payments ?? 0, ongoing: ongoing.has(id) }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
  return {
    from,
    to,
    mps: mps.length,
    anyOutside: anyOutside.size,
    ongoing: { mps: ongoing.size },
    adHoc: { mps: paid.size, payments: [...paid.values()].reduce((a, e) => a + e.payments, 0), total: round(totals.reduce((a, b) => a + b, 0)), median: median(totals) },
    top,
    members,
    byParty: [...parties.values()].filter((p) => p.mps >= 3).map((p) => ({ ...p, total: round(p.total) })).sort((a, b) => b.mps - a.mps),
  };
}

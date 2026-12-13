// What the saved rows cannot say for themselves, worked out daily from the registers: how often a regular payment is paid, which
// payments are only expected or were passed on, which donations a party received for an MP, and which saved records the two
// registers no longer publish (corrected or withdrawn), so the site stops counting them. Pure, so it can be tested.

import { field } from "./interestRows.js";
import { CATEGORY_KINDS, TOTAL_KINDS, entryIdOf, kindOf } from "../../frontend/src/lib/moneyKinds.js";
import { typeOfStatus } from "../../frontend/src/lib/donorTypes.js";

// One-off entries leave the published register after twelve months. Anything gone sooner was taken out or replaced.
export const RECENT_DAYS = 330;
// More than this gone at once is a fault in the fetch, not a set of corrections.
export const MOST_WITHDRAWN = 60;
export const MOST_WITHDRAWN_DONATIONS = 100;
// Donations reported while the run was going are not a fault.
export const MOST_UNSAVED_DONATIONS = 15;

const truth = (v) => v === true || v === "True";
const falsehood = (v) => v === false || v === "False";

export function factsOf(item) {
  return {
    per: kindOf(item.category?.name) === "regularPay" ? ({ Monthly: "M", Quarterly: "Q", Yearly: "Y" })[field(item, "RegularityOfPayment")] ?? null : null,
    expected: falsehood(field(item, "PaymentReceived")),
    donated: truth(field(item, "IsPaymentDonated")),
    viaParty: String(field(item, "DonationSource") ?? "").startsWith("(a)"),
  };
}

const daysBefore = (today, n) => new Date(Date.parse(today) - n * 86400000).toISOString().slice(0, 10);

// The saved money entries the register no longer publishes: the ones whose facts have to be read one at a time.
export function entriesToLookUp(saved, register, previous) {
  const published = new Set(register.map((item) => item.id));
  const known = new Set([...(previous?.looked ?? []), ...Object.keys(previous?.per ?? {}).map(Number), ...(previous?.expected ?? []), ...(previous?.donated ?? []), ...(previous?.viaParty ?? [])]);
  const wanted = saved.filter((r) => Number(r.value_amount) > 0 && ["donation", "pay", "regularPay"].includes(kindOf(r.category)));
  return [...new Set(wanted.map(entryIdOf))].filter((id) => id && !published.has(id) && !known.has(id));
}

// register: every published entry. saved / savedDonations: the rows in the two tables. looked: entries read by number.
// commissionIds: the ids of every donation the Electoral Commission lists from `commissionFrom` on (null if it could not be read).
export function buildFacts({ register, saved, looked = [], savedDonations = [], commissionIds = null, commissionFrom = null, previous = null, today }) {
  const problems = [];
  const published = new Map(register.map((item) => [item.id, item]));
  const savedIds = new Set(saved.map(entryIdOf).filter(Boolean));

  const per = {};
  const sets = { expected: new Set(), donated: new Set(), viaParty: new Set() };
  const note = (id, facts) => {
    if (facts.per) per[id] = facts.per;
    for (const key of Object.keys(sets)) if (facts[key]) sets[key].add(id);
  };
  // What was learnt before about entries that have since left the register.
  for (const id of savedIds) {
    if (published.has(id)) continue;
    note(id, { per: previous?.per?.[id], expected: previous?.expected?.includes(id), donated: previous?.donated?.includes(id), viaParty: previous?.viaParty?.includes(id) });
  }
  for (const item of looked) if (item && savedIds.has(item.id)) note(item.id, factsOf(item));
  for (const item of register) if (savedIds.has(item.id)) note(item.id, factsOf(item));

  const unknown = [...new Set(register.map((item) => item.category?.name).filter((name) => !(name in CATEGORY_KINDS)))];
  if (unknown.length) problems.push(`The register has a kind of entry the site does not know: ${unknown.join(", ")}`);
  const noRate = register.filter((item) => kindOf(item.category?.name) === "regularPay" && !factsOf(item).per);
  if (noRate.length) problems.push(`${noRate.length} regular payments do not say how often they are paid, for example entry ${noRate[0].id}`);

  const newTypes = [...new Set([...register.map((item) => field(item, "DonorStatus")), ...savedDonations.map((r) => r.donor_status)].filter((s) => s && !typeOfStatus(s)))];
  if (newTypes.length) problems.push(`The registers use a type of donor the site does not know: ${newTypes.join(", ")}. Add it to frontend/src/lib/donorTypes.js`);

  // Gone from the register before their time. An MP with nothing left published has left Parliament, which is not a correction.
  const stillThere = new Set(saved.filter((r) => published.has(entryIdOf(r))).map((r) => r.politician_id));
  const cutoff = daysBefore(today, RECENT_DAYS);
  let withdrawn = [...new Set(saved
    .filter((r) => Number(r.value_amount) > 0 && TOTAL_KINDS.includes(kindOf(r.category)))
    .filter((r) => entryIdOf(r) && !published.has(entryIdOf(r)) && String(r.date_registered ?? "").slice(0, 10) >= cutoff && stillThere.has(r.politician_id))
    .map(entryIdOf))].sort((a, b) => a - b);
  if (withdrawn.length > MOST_WITHDRAWN) {
    problems.push(`${withdrawn.length} recent entries are missing from the register, which looks like a fault, so the earlier list was kept`);
    withdrawn = previous?.withdrawn ?? [];
  }

  let withdrawnDonations = previous?.withdrawnDonations ?? [];
  if (commissionIds) {
    const listed = new Set(commissionIds);
    const gone = savedDonations.filter((r) => r.accepted_date && r.accepted_date.slice(0, 10) > commissionFrom && !listed.has(r.id)).map((r) => r.id).sort();
    if (gone.length > MOST_WITHDRAWN_DONATIONS) problems.push(`${gone.length} saved party donations are missing from the Electoral Commission's list, which looks like a fault, so the earlier list was kept`);
    else withdrawnDonations = gone;
    const have = new Set(savedDonations.map((r) => r.id));
    const unsaved = commissionIds.filter((id) => !have.has(id)).length;
    if (unsaved > MOST_UNSAVED_DONATIONS) problems.push(`${unsaved} donations on the Electoral Commission's list are not saved`);
  } else {
    problems.push("The Electoral Commission could not be read, so party donations were not checked");
  }

  const sorted = (set) => [...set].sort((a, b) => a - b);
  return {
    facts: {
      built: today,
      per,
      expected: sorted(sets.expected),
      donated: sorted(sets.donated),
      viaParty: sorted(sets.viaParty),
      withdrawn,
      withdrawnDonations,
      looked: [...new Set([...(previous?.looked ?? []), ...looked.filter(Boolean).map((i) => i.id)])].filter((id) => savedIds.has(id)).sort((a, b) => a - b),
    },
    problems,
  };
}

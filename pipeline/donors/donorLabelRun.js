// Labels every donor and payer in both registers, once each: all the spellings of one donor share one label, so the MPs' pages and the
// party pages cannot disagree about who someone is. Kept apart from the script that fetches, so it can be run on saved rows.

import { isDonorName } from "../../frontend/src/lib/donorNameRules.js";

// One entry per donor, under the spelling the registers use most. Public money is not from a donor.
// `others`: further names, such as the payers named in the register itself.
export function everyDonor(interestRows, partyRows, keyOf, others = []) {
  const donors = new Map();
  const add = (raw) => {
    const name = (raw ?? "").trim();
    const key = name && isDonorName(name) ? keyOf(name) : "";
    if (!key) return;
    if (!donors.has(key)) donors.set(key, new Map());
    donors.get(key).set(name, (donors.get(key).get(name) ?? 0) + 1);
  };
  for (const row of interestRows) add(row.donor_name);
  for (const row of partyRows) if (row.donor_status !== "Public Fund") add(row.donor_name);
  for (const name of others) add(name);
  return [...donors]
    .map(([key, names]) => ({ key, name: [...names].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0] }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

// label(name, evidence) is labelDonor with its Companies House lookup. previous: the saved file.
// Gives { labels, tagged, people, failed: [names] }.
export async function labelEveryDonor(donors, known, { label, keyOf, previous = {}, stillAllowed, log = () => {} }) {
  const before = new Map(Object.entries(previous).map(([name, tag]) => [keyOf(name), tag]));
  const labels = {};
  const failed = [];
  let people = 0;
  for (const [i, donor] of donors.entries()) {
    const at = `[${i + 1}/${donors.length}] "${donor.name}"`;
    try {
      const { tag, skip } = await label(donor.name, known(donor.name));
      if (tag) {
        labels[donor.name] = tag;
        log(`${at} → ${tag.sector} (${tag.companyName ?? tag.source})`);
      } else {
        if (/person/.test(skip)) people++;
        log(`${at}: ${skip}`);
      }
    } catch (err) {
      // Not looked up today, so the label it had stays, if it passes today's rules.
      log(`${at}: error: ${err.message}`);
      failed.push(donor.name);
      const old = before.get(donor.key);
      if (old && stillAllowed(old)) labels[donor.name] = old;
    }
  }
  const tagged = Object.values(labels).filter((t) => t.sector !== "Other / Uncategorised").length;
  return { labels, tagged, people, failed };
}

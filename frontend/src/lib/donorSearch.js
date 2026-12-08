// The donor search: both registers, one result for each donor.
import { supabase } from "../supabaseClient";
import { donorKey, bestSpelling, searchWord, otherSearchWords } from "./donorIdentity";
import { uniqueEntries } from "./registerRows";

// Merges matches from two registers that never otherwise touch — MPs'
// personal financial interests and the Electoral Commission's record of
// party donations — into one result for each donor (lib/donorIdentity.js).
function groupDonors(interestRows, donationRows) {
  const map = new Map();

  function entryFor(rawName) {
    const key = donorKey(rawName);
    if (!key) return null;
    if (!map.has(key)) map.set(key, { key, spellings: [], mpRows: [], partyRows: [] });
    const entry = map.get(key);
    entry.spellings.push(rawName);
    return entry;
  }

  for (const r of interestRows) {
    if (!r.politicians) continue;
    entryFor(r.donor_name)?.mpRows.push(r);
  }
  for (const r of donationRows) entryFor(r.donor_name)?.partyRows.push(r);

  return [...map.values()]
    .map((e) => {
      const mpTotal = e.mpRows.reduce((s, r) => s + (r.value_amount ?? 0), 0);
      const partyTotal = e.partyRows.reduce((s, r) => s + (r.value ?? 0), 0);
      return { ...e, displayName: bestSpelling(e.spellings), mpTotal, partyTotal, grandTotal: mpTotal + partyTotal };
    })
    .sort((a, b) => b.grandTotal - a.grandTotal);
}

// Both registers, for rows whose donor name matches.
async function searchRegisters(filter) {
  const [interests, donations] = await Promise.all([
    filter(supabase.from("financial_interests").select("donor_name, value_amount, date_registered, category, source_url, politicians(id, name, party, party_colour, constituency)").not("value_amount", "is", null)).limit(1000),
    filter(supabase.from("party_donations").select("id, donor_name, value, party_name, company_registration_number, accepted_date, donation_type").not("value", "is", null)).limit(1000),
  ]);
  if (interests.error || donations.error) throw new Error("search failed");
  return { interests: interests.data ?? [], donations: donations.data ?? [] };
}

// Every word typed has to be somewhere in the donor's name, in any of its spellings: "Heather Craven" finds "Ms Heather J Craven".
function matches(result, query) {
  const names = [result.key, ...result.spellings].join(" ").toLowerCase();
  return query.toLowerCase().split(/[^a-z0-9]+/).every((word) => names.includes(word));
}

export async function findDonorResults(query) {
  const word = searchWord(query);
  if (!word) return [];
  const first = await searchRegisters((q) => q.ilike("donor_name", `%${word}%`));
  const found = groupDonors(uniqueEntries(first.interests), first.donations).filter((r) => matches(r, query));
  const keys = new Set(found.map((r) => r.key));
  const others = otherSearchWords(keys, word);
  if (!others.length) return found;

  // The same donors under names that do not contain the word searched for.
  const more = await searchRegisters((q) => q.or(others.map((w) => `donor_name.ilike.%${w}%`).join(",")));
  const known = new Set(first.donations.map((r) => r.id));
  return groupDonors(uniqueEntries([...first.interests, ...more.interests]), [...first.donations, ...more.donations.filter((r) => !known.has(r.id))]).filter((r) => keys.has(r.key));
}

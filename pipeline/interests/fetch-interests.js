// fetch-interests.js
//
// What this does, in plain terms:
// 1. Fetches EVERY current MP from the Members API (paged, since there are ~650)
// 2. For each MP, fetches their biography, current cabinet/government post,
//    parliamentary contact details, and declared financial interests
// 3. Saves/updates all of it into Supabase — safely re-runnable, no duplicates
//
// Run it with: node pipeline/interests/fetch-interests.js

import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { fetchRetry, mapLimit, tooManyFailed } from "../shared/httpFetch.js";
import { memberInterests, oneInterest } from "./interestsApi.js";
import { entryRows, entryDonor, extraRowId, spareCopies, namesToMend } from "./interestRows.js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function stripHtml(text) {
  if (!text) return text;
  return text
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .trim();
}

// ---- Step 1: fetch every current MP, one page at a time ----
async function fetchAllCurrentMembers() {
  const members = [];
  let skip = 0;
  const take = 20;
  let total = Infinity;

  while (skip < total) {
    const url = `https://members-api.parliament.uk/api/Members/Search?House=1&IsCurrentMember=true&skip=${skip}&take=${take}`;
    const res = await fetchRetry(url);
    if (!res.ok) throw new Error(`Members API error: ${res.status}`);
    const data = await res.json();

    total = data.totalResults ?? 0;
    for (const item of data.items ?? []) {
      const v = item.value;
      members.push({
        memberId: v.id,
        name: v.nameDisplayAs,
        party: v.latestParty?.name ?? null,
        partyAbbreviation: v.latestParty?.abbreviation ?? null,
        partyColour: v.latestParty?.backgroundColour ?? null,
        constituency: v.latestHouseMembership?.membershipFrom ?? null,
        gender: v.gender ?? null,
        thumbnailUrl: v.thumbnailUrl ?? null,
        membershipStartDate: v.latestHouseMembership?.membershipStartDate
          ? v.latestHouseMembership.membershipStartDate.slice(0, 10)
          : null,
      });
    }

    skip += take;
    console.log(`  fetched ${Math.min(skip, total)} / ${total} MPs...`);
    await sleep(150);
  }

  return members;
}

// ---- Step 2: save/update a politician record ----
async function upsertPolitician(member) {
  const { data, error } = await supabase
    .from("politicians")
    .upsert(
      {
        parliament_member_id: member.memberId,
        name: member.name,
        party: member.party,
        party_abbreviation: member.partyAbbreviation,
        party_colour: member.partyColour,
        constituency: member.constituency,
        gender: member.gender,
        thumbnail_url: member.thumbnailUrl,
        membership_start_date: member.membershipStartDate,
      },
      { onConflict: "parliament_member_id" }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ---- Step 3: fetch a short official biography (Synopsis) ----
async function fetchSynopsis(memberId) {
  try {
    const res = await fetchRetry(`https://members-api.parliament.uk/api/Members/${memberId}/Synopsis`);
    if (!res.ok) return null;
    const data = await res.json();
    if (typeof data.value === "string") {
      const clean = stripHtml(data.value);
      return clean || null;
    }
    return null;
  } catch {
    return null;
  }
}

// ---- Step 4: fetch parliamentary office contact details ----
async function fetchContact(memberId) {
  try {
    const res = await fetchRetry(`https://members-api.parliament.uk/api/Members/${memberId}/Contact`);
    if (!res.ok) return null;
    const data = await res.json();
    const office = (data.value ?? []).find((c) => c.type === "Parliamentary office");
    if (!office) return null;
    const address = [office.line1, office.line2, office.line3, office.line4, office.line5, office.postcode]
      .filter(Boolean)
      .join(", ");
    return {
      address: address || null,
      phone: office.phone ?? null,
      email: office.email ?? null,
    };
  } catch {
    return null;
  }
}

// ---- Step 5: fetch current cabinet/government post, if any ----
async function fetchCabinetRole(memberId) {
  try {
    const res = await fetchRetry(`https://members-api.parliament.uk/api/Members/${memberId}/Biography`);
    if (!res.ok) return null;
    const data = await res.json();
    const posts = data.value?.governmentPosts ?? [];
    const current = posts.find((p) => p.endDate === null);
    if (!current) return null;
    return {
      role: current.name ?? null,
      startDate: current.startDate ? current.startDate.slice(0, 10) : null,
    };
  } catch {
    return null;
  }
}

async function saveBiographyContactAndCabinet(politicianRowId, memberId) {
  const [biography, contact, cabinet] = await Promise.all([
    fetchSynopsis(memberId),
    fetchContact(memberId),
    fetchCabinetRole(memberId),
  ]);
  const { error } = await supabase
    .from("politicians")
    .update({
      biography,
      parliamentary_address: contact?.address ?? null,
      parliamentary_phone: contact?.phone ?? null,
      parliamentary_email: contact?.email ?? null,
      cabinet_role: cabinet?.role ?? null,
      cabinet_role_start_date: cabinet?.startDate ?? null,
    })
    .eq("id", politicianRowId);
  if (error) throw error;
}

// Each entry's own row first, then the rows for a visit's other funders, so trouble with the second can never lose the first.
// (The daily check fails if any are missing.)
async function saveRows(rows) {
  for (const own of [true, false]) {
    const batch = rows.filter((r) => (r.parliament_interest_id > 0) === own);
    if (!batch.length) continue;
    const { error } = await supabase.from("financial_interests").upsert(batch, { onConflict: "parliament_interest_id" });
    if (error) throw error;
  }
}

// ---- Step 7: fetch and save one MP's financial interests ----
async function fetchAndSaveInterests(politicianRowId, memberId) {
  const items = await memberInterests(memberId);
  if (items.length === 0) return 0;

  // A payment for work takes the payer's name from the job it belongs to, which may have left the published register.
  const byId = new Map(items.map((item) => [item.id, item]));
  for (const item of items) {
    if (item.parentInterestId && !byId.has(item.parentInterestId)) byId.set(item.parentInterestId, await oneInterest(item.parentInterestId));
  }
  const rows = items.flatMap((item) => entryRows(item, politicianRowId, byId.get(item.parentInterestId)));

  await saveRows(rows);

  // A visit corrected to list fewer funders must not keep the rows for the ones taken out.
  const kept = new Set(rows.map((r) => r.parliament_interest_id));
  const gone = items
    .filter((item) => item.fields?.some((f) => f.name === "Donors"))
    .flatMap((item) => Array.from({ length: 11 }, (_, i) => extraRowId(item.id, i + 2)))
    .filter((id) => !kept.has(id));
  if (gone.length) {
    const removed = await supabase.from("financial_interests").delete().in("parliament_interest_id", gone);
    if (removed.error) throw removed.error;
  }
  return items.length;
}

// ---- Step 8: put right what an earlier version saved ----
// Entries no longer in the published register are not fetched above, but each can still be read by its number.
async function mendSavedRows() {
  const saved = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("financial_interests")
      .select("id, politician_id, parliament_interest_id, category, donor_name, value_amount, source_url")
      .order("id")
      .range(from, from + 999);
    if (error) throw error;
    saved.push(...data);
    if (data.length < 1000) break;
  }

  const spare = spareCopies(saved);
  if (spare.length) {
    const { error } = await supabase.from("financial_interests").delete().in("id", spare);
    if (error) throw error;
  }

  let mended = 0;
  const parents = new Map();
  await mapLimit(namesToMend(saved), 3, async (row) => {
    const item = await oneInterest(row.parliament_interest_id);
    if (!item) return;
    const parentId = item.parentInterestId;
    if (parentId && !parents.has(parentId)) parents.set(parentId, await oneInterest(parentId));
    const donor = entryDonor(item, parents.get(parentId));
    const { error } = await supabase.from("financial_interests").update({ donor_name: donor }).eq("id", row.id);
    if (error) throw error;
    mended += 1;
  }, { pauseMs: 100 });

  // Visits that left the register before their funding was collected.
  let visits = 0;
  const unpriced = saved.filter((r) => r.category === "Visits outside the UK" && r.value_amount == null && r.parliament_interest_id > 0 && !spare.includes(r.id));
  await mapLimit(unpriced, 3, async (row) => {
    const item = await oneInterest(row.parliament_interest_id);
    if (!item) return;
    const rows = entryRows(item, row.politician_id);
    if (rows.every((r) => r.value_amount == null)) return;
    await saveRows(rows);
    visits += 1;
  }, { pauseMs: 100 });

  console.log(`Removed ${spare.length} second copies, corrected ${mended} donor names and added the funding of ${visits} older visits.`);
}

// ---- Run everything ----
async function main() {
  console.log("Fetching list of all current MPs...");
  const members = await fetchAllCurrentMembers();
  console.log(`Found ${members.length} current MPs.\n`);

  // Three MPs at a time (one at a time took about 45 minutes). An MP who fails keeps what is already saved for them; the run is reported as failed only if more
  // than one in ten fail.
  let totalInterests = 0;
  let failed = 0;
  await mapLimit(members, 3, async (member, i) => {
    try {
      const politicianRow = await upsertPolitician(member);
      await saveBiographyContactAndCabinet(politicianRow.id, member.memberId);
      const count = await fetchAndSaveInterests(politicianRow.id, member.memberId);
      totalInterests += count;
      console.log(`[${i + 1}/${members.length}] ${member.name} — ${count} interest(s)`);
    } catch (err) {
      failed += 1;
      console.error(`  ⚠ Failed for ${member.name}: ${err.message}`);
    }
  }, { pauseMs: 100 });

  console.log(`\nDone. ${members.length} MPs processed, ${totalInterests} interests saved/updated, ${failed} failed.`);
  await mendSavedRows();
  if (tooManyFailed(failed, members.length)) throw new Error(`${failed} of ${members.length} MPs failed`);
}

main().catch((err) => {
  console.error("Something went wrong:", err.message);
  process.exit(1);
});

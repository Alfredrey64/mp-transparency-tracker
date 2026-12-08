// fetch-votes.js
//
// What this does, in plain terms:
// 1. Fetches the Commons divisions (votes) back to the oldest one already saved
// 2. For each division, fetches the full result — which lists every MP
//    and how they voted (Aye/No), including tellers
// 3. Works out, for each MP, whether they voted with or against the
//    majority of their own party in that division (our best available
//    proxy for "followed the whip", since actual whip instructions
//    are never published)
// 4. Matches each voting MP against your `politicians` table and saves
//    their vote — safely re-runnable, no duplicates
//
// Run it with: node fetch-votes.js

import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { fetchRetry } from "./httpFetch.js";
import { partyLine } from "./partyLine.js";
import { recentDivisionIds } from "./divisionPages.js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ---- Step 1: every division back to the oldest one already saved, so that all of them are worked out by the same rules ----
async function fetchDivisionPage(skip) {
  const url = `https://commonsvotes-api.parliament.uk/data/divisions.json/search?queryParameters.take=25&queryParameters.skip=${skip}`;
  const res = await fetchRetry(url);
  if (!res.ok) throw new Error(`Divisions list API error: ${res.status}`);
  const data = await res.json();
  return data.map((d) => d.DivisionId);
}

async function oldestSavedDivision() {
  const { data, error } = await supabase.from("voting_records").select("division_id").order("division_id", { ascending: true }).limit(1);
  if (error) throw error;
  return data?.[0]?.division_id ?? null;
}

// ---- Step 2: get the full detail (including Ayes/Noes) for one division ----
async function fetchDivisionDetail(divisionId) {
  const url = `https://commonsvotes-api.parliament.uk/data/division/${divisionId}.json`;
  const res = await fetchRetry(url);
  if (!res.ok) throw new Error(`Division detail API error for ${divisionId}: ${res.status}`);
  return res.json();
}

// ---- Step 3: turn a division's Ayes/Noes/Tellers into vote rows, with party-majority flag ----
function buildVoteRows(division, memberIdToPolitician) {
  const votesByMember = new Map(); // parliament_member_id -> true (aye) / false (no)
  const partyThen = new Map(); // parliament_member_id -> party when the vote was held, so a later switch changes nothing
  const bothWays = new Set(); // voting in both lobbies is how an MP records an abstention: it takes no side

  for (const [list, aye] of [[division.Ayes, true], [division.AyeTellers, true], [division.Noes, false], [division.NoTellers, false]]) {
    for (const m of list ?? []) {
      if (votesByMember.has(m.MemberId) && votesByMember.get(m.MemberId) !== aye) bothWays.add(m.MemberId);
      votesByMember.set(m.MemberId, aye);
      partyThen.set(m.MemberId, m.Party);
    }
  }
  const withParty = partyLine(
    division.DivisionId,
    [...votesByMember].filter(([memberId]) => !bothWays.has(memberId)).map(([memberId, aye]) => [partyThen.get(memberId), aye]),
    [...(division.NoVoteRecorded ?? []).map((m) => m.Party), ...[...bothWays].map((memberId) => partyThen.get(memberId))]
  );

  const rows = [];
  for (const [parliamentMemberId, votedAye] of votesByMember.entries()) {
    const politician = memberIdToPolitician.get(parliamentMemberId);
    if (!politician) continue; // not a current MP we track
    rows.push({
      politician_id: politician.id,
      division_id: division.DivisionId,
      title: division.Title ?? null,
      date: division.Date ? division.Date.slice(0, 10) : null,
      voted_aye: votedAye,
      aye_count: division.AyeCount ?? null,
      no_count: division.NoCount ?? null,
      voted_with_party_majority: bothWays.has(parliamentMemberId) ? null : withParty(partyThen.get(parliamentMemberId), votedAye),
      source_url: `https://commonsvotes-api.parliament.uk/data/division/${division.DivisionId}.json`,
    });
  }
  return rows;
}

async function main() {
  // Build a lookup: parliament_member_id -> { id (our row id) }
  const { data: politicians, error } = await supabase
    .from("politicians")
    .select("id, parliament_member_id");
  if (error) throw error;

  const memberIdToPolitician = new Map(
    politicians.map((p) => [p.parliament_member_id, p])
  );
  console.log(`Loaded ${politicians.length} known MPs.\n`);

  console.log("Fetching list of recent divisions...");
  const divisionIds = await recentDivisionIds(fetchDivisionPage, await oldestSavedDivision());
  console.log(`Found ${divisionIds.length} recent divisions.\n`);

  let totalVoteRows = 0;
  for (const [i, divisionId] of divisionIds.entries()) {
    try {
      const division = await fetchDivisionDetail(divisionId);
      const rows = buildVoteRows(division, memberIdToPolitician);

      if (rows.length > 0) {
        const { error: upsertError } = await supabase
          .from("voting_records")
          .upsert(rows, { onConflict: "politician_id,division_id" });
        if (upsertError) throw upsertError;
      }

      totalVoteRows += rows.length;
      console.log(`[${i + 1}/${divisionIds.length}] "${division.Title}" — ${rows.length} MP votes saved`);
    } catch (err) {
      console.error(`  ⚠ Failed for division ${divisionId}: ${err.message}`);
    }
    await sleep(150);
  }

  console.log(`\nDone. ${divisionIds.length} divisions processed, ${totalVoteRows} total vote records saved/updated.`);
}

main().catch((err) => {
  console.error("Something went wrong:", err.message);
  process.exit(1);
});

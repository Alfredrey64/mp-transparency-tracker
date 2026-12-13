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
//    their vote — safely re-runnable, no duplicates. An MP who voted both
//    ways abstained, so no vote is kept for them (see voteRows.js)
//
// Run it with: node pipeline/votes/fetch-votes.js

import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { fetchRetry } from "../shared/httpFetch.js";
import { recentDivisionIds } from "./divisionPages.js";
import { voteRows } from "./voteRows.js";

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
  let abstentions = 0;
  const trouble = [];
  for (const [i, divisionId] of divisionIds.entries()) {
    try {
      const division = await fetchDivisionDetail(divisionId);
      const { rows, abstained, problem } = voteRows(division, memberIdToPolitician);
      if (problem) throw new Error(`record held back because ${problem}`);

      if (rows.length > 0) {
        const { error: upsertError } = await supabase
          .from("voting_records")
          .upsert(rows, { onConflict: "politician_id,division_id" });
        if (upsertError) throw upsertError;
      }

      if (abstained.length > 0) {
        const { error: deleteError } = await supabase
          .from("voting_records")
          .delete()
          .eq("division_id", divisionId)
          .in("politician_id", abstained.map((a) => a.politicianId));
        if (deleteError) throw deleteError;
        for (const a of abstained) console.log(`  Voted both ways (an abstention), so no vote saved: ${a.name} (${a.memberId}), division ${divisionId}`);
        abstentions += abstained.length;
      }

      totalVoteRows += rows.length;
      console.log(`[${i + 1}/${divisionIds.length}] "${division.Title}" — ${rows.length} MP votes saved`);
    } catch (err) {
      trouble.push(divisionId);
      console.error(`  ⚠ Failed for division ${divisionId}: ${err.message}`);
    }
    await sleep(150);
  }

  console.log(`\nDone. ${divisionIds.length} divisions processed, ${totalVoteRows} total vote records saved/updated, ${abstentions} both-ways abstentions left out.`);
  // Everything that could be saved has been. Ending with an error marks the step as failed, which is what raises the alarm if it keeps happening.
  if (trouble.length) {
    console.error(`${trouble.length} division(s) could not be saved: ${trouble.join(", ")}`);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("Something went wrong:", err.message);
  process.exit(1);
});

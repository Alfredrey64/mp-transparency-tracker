// check-records.js
//
// Run by the daily refresh after the votes and bills fetches. Reads back every saved Commons vote and bill and compares it with Parliament's own records, so a fetch that went wrong
// quietly is noticed. It changes nothing. It ends with an error when anything differs, which marks the step as failed on the site's data page and, two days running, opens an issue.
//
// Run it with: node pipeline/checks/check-records.js   (SUPABASE_URL and SUPABASE_SERVICE_KEY, or the site's public address and key, which can read but not change anything)

import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { fetchRetry, mapLimit } from "../shared/httpFetch.js";
import { billDetail, recentBills, sessionBills } from "../bills/billsApi.js";
import { currentSession } from "../bills/billRows.js";
import { recentDivisionIds } from "../votes/divisionPages.js";
import { billProblems, voteProblems } from "./recordChecks.js";

const supabase = createClient(process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY ?? process.env.SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY);

// The database returns at most 1,000 rows a request.
async function all(table, columns, order) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from(table).select(columns).order(order).range(from, from + 999);
    if (error) throw new Error(error.message);
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

const COMMONS = "https://commonsvotes-api.parliament.uk/data";
async function json(url) {
  const res = await fetchRetry(url);
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.json();
}

async function checkBills() {
  const saved = await all("bills", "*", "bill_id");
  const session = currentSession(await recentBills());
  const listed = new Set(saved.map((b) => b.bill_id));
  const missing = (session ? await sessionBills(session) : []).filter((b) => !listed.has(b.billId));
  const found = await mapLimit(saved, 3, async (bill) => {
    try { return billProblems(bill, await billDetail(bill.bill_id), { session }); } catch (err) { return [`Bill ${bill.bill_id} could not be checked: ${err.message}`]; }
  }, { pauseMs: 150 });
  return { checked: saved.length, problems: [...missing.map((b) => `Bill ${b.billId} (${b.shortTitle}) is before Parliament but not on the site`), ...found.flat()] };
}

async function checkVotes() {
  const politicians = await all("politicians", "id, parliament_member_id", "id");
  const memberIdToPolitician = new Map(politicians.map((p) => [p.parliament_member_id, p]));
  const { data: first, error } = await supabase.from("voting_records").select("division_id").order("division_id").limit(1);
  if (error) throw new Error(error.message);
  const ids = await recentDivisionIds(async (skip) => (await json(`${COMMONS}/divisions.json/search?queryParameters.take=25&queryParameters.skip=${skip}`)).map((d) => d.DivisionId), first?.[0]?.division_id ?? null);
  const found = await mapLimit(ids, 3, async (id) => {
    try {
      const { data, error: readError } = await supabase.from("voting_records").select("politician_id, voted_aye, voted_with_party_majority, aye_count, no_count, title, date").eq("division_id", id).limit(1000);
      if (readError) throw new Error(readError.message);
      return voteProblems(await json(`${COMMONS}/division/${id}.json`), data, memberIdToPolitician);
    } catch (err) {
      return [`Division ${id} could not be checked: ${err.message}`];
    }
  }, { pauseMs: 150 });
  return { checked: ids.length, problems: found.flat() };
}

const [bills, votes] = [await checkBills(), await checkVotes()];
const problems = [...bills.problems, ...votes.problems];
console.log(`Checked ${bills.checked} bills and ${votes.checked} Commons votes against Parliament's records: ${problems.length} difference(s).`);
for (const p of problems) console.log(`  ${p}`);
if (problems.length) {
  console.error(`${problems.length} difference(s) from Parliament's records, first: ${problems.slice(0, 3).join("; ")}`);
  process.exitCode = 1;
}

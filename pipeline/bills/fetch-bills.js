// fetch-bills.js
//
// What this does, in plain terms:
// 1. Works out which bills to look at: every one already saved, every one in the session of Parliament now sitting, and the most recently updated
// 2. For each one, fetches full detail — long title, sponsor, department,
//    current stage, and the next scheduled sitting date (if any)
// 3. Saves/updates all of it into Supabase — safely re-runnable, no duplicates.
//    Withdrawn bills and ones that ran out of time are marked as such, and one
//    Parliament has deleted is marked so the site stops listing it
//
// Looking at every saved bill matters: one that is withdrawn drops out of the
// recent list, and used to sit on the site as still going through.
//
// Run it with: node pipeline/bills/fetch-bills.js

import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { billDetail, recentBills, sessionBills } from "./billsApi.js";
import { MOST_REMOVED, billRow, currentSession } from "./billRows.js";
import { tableBillIds } from "./billList.js";
import { REMOVED } from "../../frontend/src/lib/billStatus.js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  console.log("Working out which bills to look at...");
  const recent = await recentBills();
  const session = currentSession(recent);
  const inSession = session ? await sessionBills(session) : [];
  const saved = await tableBillIds(supabase);
  const billIds = [...new Set([...saved, ...inSession.map((b) => b.billId), ...recent.map((b) => b.billId)])];
  console.log(`Found ${billIds.length} bills (${saved.length} already saved, ${inSession.length} in session ${session}).\n`);

  const today = new Date().toISOString().slice(0, 10);
  const alreadySaved = new Set(saved);
  const gone = [];
  const failed = [];
  let written = 0;
  for (const [i, billId] of billIds.entries()) {
    try {
      const bill = await billDetail(billId);
      if (!bill) {
        if (alreadySaved.has(billId)) gone.push(billId);
        continue;
      }
      const row = billRow(bill, { session, today });
      const { error } = await supabase.from("bills").upsert(row, { onConflict: "bill_id" });
      if (error) throw error;

      written++;
      console.log(`[${i + 1}/${billIds.length}] ${row.short_title} — ${row.current_stage ?? "no stage"}`);
    } catch (err) {
      failed.push(billId);
      console.error(`  ⚠ Failed for bill ${billId}: ${err.message}`);
    }
    await sleep(150);
  }

  if (gone.length > MOST_REMOVED) {
    failed.push(...gone);
    console.error(`${gone.length} saved bills were "not found", which looks like a fault at Parliament's end, so none was marked as deleted.`);
  } else if (gone.length) {
    const { error } = await supabase.from("bills").update({ current_stage: REMOVED, next_sitting_date: null }).in("bill_id", gone);
    if (error) throw error;
    console.log(`Marked as deleted by Parliament: ${gone.join(", ")}`);
  }

  console.log(`\nDone. ${billIds.length} bills looked at, ${written} saved/updated.`);
  // What could be saved has been. Ending with an error marks the step as failed, which is what raises the alarm if it keeps happening.
  if (failed.length) {
    console.error(`${failed.length} bill(s) could not be updated: ${failed.join(", ")}`);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("Something went wrong:", err.message);
  process.exit(1);
});

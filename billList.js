// billList.js
//
// Which bills the stage and amendment files must cover. The Bills page lists every bill in the database, which fetch-bills.js adds to and never removes from, while the Bills API
// is only asked for the most recently updated ones. So a bill that has dropped off the API's recent list is still on the page and still needs its journey.

import { createClient } from "@supabase/supabase-js";

// The database returns at most 1,000 rows a request, so read in pages.
export async function tableBillIds(client) {
  const supabase = client ?? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
  const ids = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from("bills").select("bill_id").order("bill_id").range(from, from + 999);
    if (error) throw new Error(error.message);
    ids.push(...data.map((r) => r.bill_id));
    if (data.length < 1000) return ids;
  }
}

// The recently updated bills, every bill already in the file, and every bill in the database, each once. If the database cannot be read the first two still stand,
// so a bad day never takes a journey away.
export async function billIdsToCover(recentIds, previous, readTable = tableBillIds) {
  let listed = [];
  try {
    listed = await readTable();
  } catch (err) {
    console.warn(`The bills table could not be read, so only recent bills and those already in the file are covered: ${err.message}`);
  }
  return [...new Set([...recentIds, ...Object.keys(previous).map(Number), ...listed])];
}

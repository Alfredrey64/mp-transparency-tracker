// Read only: checks the saved register of MPs' interests against Parliament's own, and fails the step if they differ.
//
// Run it with: node pipeline/donors/check-donors.js (SUPABASE_URL and a key that can read; the public one is enough)

import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { allInterests } from "../interests/interestsApi.js";
import { donorProblems } from "./donorChecks.js";

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function all(table, columns) {
  const out = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from(table).select(columns).order("id").range(from, from + 999);
    if (error) throw error;
    out.push(...data);
    if (data.length < 1000) return out;
  }
}

const register = await allInterests();
if (register.length < 1000) throw new Error(`The register returned only ${register.length} entries, so nothing was checked.`);
const mps = new Map((await all("politicians", "id, parliament_member_id")).map((p) => [p.parliament_member_id, p.id]));
const saved = await all("financial_interests", "id, parliament_interest_id, politician_id, donor_name, value_amount, source_url");
const problems = donorProblems(saved, register, mps);
console.log(`Checked ${saved.length} saved entries against ${register.length} in the register.`);
for (const problem of problems) console.error(`  ✗ ${problem}`);
if (problems.length) process.exit(1);
console.log("  ✓ They match.");

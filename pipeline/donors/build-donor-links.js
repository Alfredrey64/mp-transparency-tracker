// Works out which spellings in the two donation registers are one donor, from what the registers themselves say (see donorLinks.js),
// and writes frontend/src/data/donorLinks.json. Reads only: the register of MPs' interests, and the saved party donations.
//
// Run it with: node pipeline/donors/build-donor-links.js

import "dotenv/config";
import fs from "fs";
import { createClient } from "@supabase/supabase-js";
import { allInterests } from "../interests/interestsApi.js";
import { donorRecords } from "../interests/interestRows.js";
import { buildDonorLinks } from "./donorLinks.js";

const OUTPUT = "frontend/src/data/donorLinks.json";

async function partyRecords() {
  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
  const out = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from("party_donations").select("donor_name, donor_status, company_registration_number").order("id").range(from, from + 999);
    if (error) throw error;
    out.push(...data.map((d) => ({ name: d.donor_name, individual: d.donor_status === "Individual", companyNumber: d.company_registration_number })));
    if (data.length < 1000) return out;
  }
}

const interests = await allInterests();
const records = [...interests.flatMap(donorRecords), ...(await partyRecords())];
const links = buildDonorLinks(records);

// A short answer from either source would quietly split donors apart again, so the old file is kept.
const before = fs.existsSync(OUTPUT) ? Object.keys(JSON.parse(fs.readFileSync(OUTPUT, "utf8"))).length : 0;
if (records.length < 2000 || Object.keys(links).length < before * 0.7) {
  throw new Error(`Only ${records.length} names and ${Object.keys(links).length} links (there were ${before}), so ${OUTPUT} was left as it is.`);
}
fs.writeFileSync(OUTPUT, `${JSON.stringify(links, null, 1)}\n`);
console.log(`${records.length} names read, ${Object.keys(links).length} links written (there were ${before}).`);

// check-lines.js
//
// What needs a person: run it from the repository root (the Monday data task does). It writes nothing.
// 1. Bills in the site's list with no plain line, or whose official title has changed since the line was written.
// 2. Commons votes with no written line, and any written line that reads the wrong way round.
// 3. Possible free votes: a party split badly, or the record says "free vote", and freeVotes.js does not list the vote.
//
//   node pipeline/checks/check-lines.js             the report
//   node pipeline/checks/check-lines.js --stamp 12  the fingerprint to store with bill 12's line
//
// 4. Committee reports, laws made by ministers and Lords votes with no plain account written for them (they show the authors' own wording until one is).
//
// It needs only the site's public database settings (SUPABASE_URL and SUPABASE_ANON_KEY, or those in frontend/.env).

import { existsSync, readFileSync } from "fs";
import { fetchRetry } from "../shared/httpFetch.js";
import { BILL_LINES } from "../../frontend/src/data/billLines.js";
import { COMMONS_LINES } from "../../frontend/src/data/voteHeadlines.js";
import { NO_PARTY_LINE } from "../../frontend/src/data/freeVotes.js";
import { fingerprint } from "../../frontend/src/lib/billText.js";
import { backwards } from "../../frontend/src/lib/lineDirection.js";
import { billProblems, splitParties } from "./lineChecks.js";

const VOTES = "https://commonsvotes-api.parliament.uk/data";
const NEWEST = 100;

function setting(name) {
  if (process.env[name]) return process.env[name];
  const file = "frontend/.env";
  const line = existsSync(file) && readFileSync(file, "utf8").split("\n").find((l) => l.startsWith(`VITE_${name}=`));
  return line ? line.slice(line.indexOf("=") + 1).trim().replace(/^"|"$/g, "") : null;
}

async function getJson(url, headers = {}) {
  const res = await fetchRetry(url, { headers: { Accept: "application/json", ...headers } });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return res.json();
}

async function listedBills() {
  const [url, key] = [setting("SUPABASE_URL"), setting("SUPABASE_ANON_KEY")];
  if (!url || !key) throw new Error("Set SUPABASE_URL and SUPABASE_ANON_KEY (the public ones) to check the bills.");
  return getJson(`${url}/rest/v1/bills?select=bill_id,short_title,long_title&order=bill_id.desc&limit=1000`, { apikey: key });
}

async function main() {
  const bills = await listedBills();
  const stamp = process.argv.indexOf("--stamp");
  if (stamp > 0) {
    const bill = bills.find((b) => b.bill_id === Number(process.argv[stamp + 1]));
    console.log(bill ? fingerprint(bill.long_title) : "No bill with that number in the list.");
    return;
  }

  const { missing, changed } = billProblems(bills, BILL_LINES, fingerprint);
  console.log(`Bills with no line: ${missing.length}`);
  for (const b of missing) console.log(`  ${b.bill_id} ${b.short_title}: ${b.long_title}`);
  console.log(`Bills whose official title has changed: ${changed.length}`);
  for (const b of changed) console.log(`  ${b.bill_id} ${b.short_title} (fingerprint now ${fingerprint(b.long_title)}): ${b.long_title}`);

  const divisions = [];
  for (let skip = 0; skip < NEWEST; skip += 25) divisions.push(...(await getJson(`${VOTES}/divisions.json/search?queryParameters.take=25&queryParameters.skip=${skip}`)));
  const unwritten = divisions.filter((d) => !COMMONS_LINES[d.DivisionId]);
  console.log(`\nVotes with no written line: ${unwritten.length}`);
  for (const d of unwritten) console.log(`  ${d.DivisionId} ${String(d.Date).slice(0, 10)} ${d.Title}`);
  const wrong = divisions.filter((d) => COMMONS_LINES[d.DivisionId] && backwards(d.Title, COMMONS_LINES[d.DivisionId][1]));
  console.log(`Written lines that read the wrong way round: ${wrong.length}`);
  for (const d of wrong) console.log(`  ${d.DivisionId} ${d.Title}: ${COMMONS_LINES[d.DivisionId][1]}`);

  const data = (name) => JSON.parse(readFileSync(`frontend/src/data/${name}.json`, "utf8"));
  const without = (rows, plain) => rows.filter((id) => !plain[id]);
  console.log("\nEntries with no plain account yet:");
  console.log(`  committee reports (plainReports.json): ${without(data("committeeReports").reports.map((r) => r.id), data("plainReports")).join(" ") || "none"}`);
  console.log(`  laws made by ministers (plainInstruments.json): ${without(data("statutoryInstruments").recent.map((r) => r.id), data("plainInstruments")).join(" ") || "none"}`);
  console.log(`  Lords votes (plainVotes.json): ${without(data("lordsVotes").list.map((r) => r.id), data("plainVotes")).join(" ") || "none"}`);
  const explained = data("voteExplained");
  console.log(`  Lords votes with no three-part explanation by hand (voteExplained.json): ${without(data("lordsVotes").list.map((r) => r.id), explained.lords).join(" ") || "none"}`);
  console.log(`  Commons votes with no three-part explanation by hand (voteExplained.json): ${without(divisions.map((d) => d.DivisionId), explained.commons).join(" ") || "none"}`);
  const stale = data("backbenchBills").bills.filter((b) => data("backbenchLines")[b.id]?.[0] !== fingerprint(b.longTitle));
  console.log(`  backbench bills of last session (backbenchLines.json): ${stale.map((b) => b.id).join(" ") || "none"}`);
  const entries = data("plainEntries");
  console.log(`  audit reports (plainEntries.json): ${without(data("auditReports").reports.map((r) => r.id), entries.audit).join(" ") || "none"}`);
  console.log(`  open consultations (plainEntries.json): ${without(data("consultations").items.map((c) => c.url), entries.consultations).join(" ") || "none"}`);
  console.log(`  Acts this year (plainActs.json): ${without(data("acts").thisYear.map((a) => a.title), data("plainActs")).join("; ") || "none"}`);

  console.log("\nPossible free votes not in freeVotes.js (read that day's Hansard before adding one):");
  for (const d of divisions.filter((x) => !NO_PARTY_LINE[x.DivisionId])) {
    const split = splitParties(await getJson(`${VOTES}/division/${d.DivisionId}.json`));
    if (split.length) console.log(`  ${d.DivisionId} ${String(d.Date).slice(0, 10)} ${d.Title}: ${split.join(", ")}`);
  }
}

main().catch((err) => {
  console.error("Check failed:", err.message);
  process.exit(1);
});

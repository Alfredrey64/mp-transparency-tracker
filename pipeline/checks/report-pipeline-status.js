// report-pipeline-status.js
//
// The daily fetch-data workflow runs 25 independent scripts with
// continue-on-error set on every one of them (deliberately — see that
// workflow's own comment for why), which means the workflow run itself can
// show green even when several of those scripts silently failed. Nothing
// surfaced that anywhere except by opening the Actions tab and reading
// every step by hand.
//
// This runs as the workflow's last step (with `if: always()`, so it runs
// whether earlier steps failed or not) and turns each step's outcome
// (passed in as a `STATUS_<id>` env var — see fetch-data.yml) into a
// small JSON file the live site can read directly, the same way the
// donor-sector tagger's own generated JSON already works.
//
// Run it with: node pipeline/checks/report-pipeline-status.js (normally only from CI)

import { appendFileSync, writeFileSync } from "fs";

// id (matches each step's `id:` in fetch-data.yml) -> a short, page-ready
// label. Order here is the order the status list renders in.
const SCRIPTS = [
  { id: "fetch_interests", label: "Financial interests" },
  { id: "remove_departed_mps", label: "MPs who have left removed from the MPs table" },
  { id: "fetch_votes", label: "Voting records" },
  { id: "fetch_bills", label: "Bills" },
  { id: "check_records", label: "Votes and bills checked against Parliament's own records" },
  { id: "fetch_mp_news", label: "MP news" },
  { id: "fetch_donor_sectors", label: "Donor sector tagging" },
  { id: "fetch_company_records", label: "Company donors' records" },
  { id: "fetch_company_register", label: "Who controls the news publishers" },
  { id: "fetch_party_donations", label: "Party donations" },
  { id: "build_donor_links", label: "Which donor spellings are the same donor" },
  { id: "build_register_facts", label: "Which money records to count, and how" },
  { id: "check_donors", label: "Donations checked against Parliament's register" },
  { id: "fetch_former_mps", label: "Former MPs" },
  { id: "fetch_by_elections", label: "By-elections" },
  { id: "fetch_by_election_results", label: "By-election results" },
  { id: "fetch_on_this_day", label: "On this day" },
  { id: "fetch_peers", label: "House of Lords peers" },
  { id: "fetch_mp_activity", label: "MP activity" },
  { id: "fetch_ipsa_expenses", label: "IPSA business cost claims" },
  { id: "fetch_petitions", label: "Petitions" },
  { id: "fetch_ministerial_gifts", label: "Ministerial gifts & hospitality" },
  { id: "fetch_committees", label: "Select committees" },
  { id: "fetch_written_questions", label: "Written questions" },
  { id: "fetch_standards_reports", label: "Standards reports" },
  { id: "fetch_bill_stages", label: "The stages each bill has been through" },
  { id: "fetch_standards_details", label: "What happened and the outcome, read from each standards report" },
  { id: "fetch_constituencies", label: "Constituency results & petitions" },
  { id: "fetch_constituency_history", label: "Constituency history (former MPs)" },
  { id: "fetch_mp_careers", label: "MP careers (terms, posts, party changes)" },
  { id: "fetch_lords_careers", label: "Lords careers (arrival, former MPs, posts)" },
  { id: "fetch_lords_now", label: "Who is in the House of Lords" },
  { id: "fetch_committee_about", label: "What the timeline committees were" },
  { id: "fetch_lords_amendments", label: "What the amendments voted on were" },
  { id: "build_benchmarks", label: "MP benchmarks (how each MP compares)" },
  { id: "fetch_representatives", label: "Other elected representatives (police, mayors, devolved members)" },
  { id: "fetch_party_leaders", label: "Party leaders and portraits (Party History page)" },
  { id: "fetch_registered_leaders", label: "Registered party leaders (Electoral Commission)" },
  { id: "fetch_councils", label: "Councils (councillors, make-up, election dates)" },
  { id: "build_councillors", label: "Councillor list (searchable, every council)" },
  { id: "fetch_lords_votes", label: "Lords votes (how every peer voted)" },
  { id: "fetch_vote_notes", label: "What each vote on a change to a bill was for (Bills API)" },
  { id: "fetch_parliament_calendar", label: "Parliament calendar (what is coming up)" },
  { id: "fetch_entry_notes", label: "Background notes for calendar entries (committee purposes, earlier debates)" },
  { id: "fetch_latest_budget", label: "The newest Budget or fiscal statement" },
  { id: "fetch_committee_reports", label: "Committee reports and government replies" },
  { id: "fetch_statutory_instruments", label: "Statutory instruments" },
  { id: "fetch_backbench", label: "Backbench bills and early day motions" },
  { id: "fetch_frontbench", label: "Government and opposition posts" },
  { id: "fetch_frontbench_examples", label: "What the opposition asked and voted on" },
  { id: "fetch_audit_reports", label: "National Audit Office reports" },
  { id: "fetch_charities", label: "Think tank charity register entries" },
  { id: "fetch_mp_speaking", label: "How often MPs speak (Hansard)" },
  { id: "fetch_edms", label: "Early day motions MPs signed" },
  { id: "fetch_consultant_lobbyists", label: "Register of consultant lobbyists" },
  { id: "fetch_lobbyist_profiles", label: "Lobbying firms' profiles" },
  { id: "fetch_mp_costs", label: "What MPs cost (IPSA total spend)" },
  { id: "fetch_second_jobs", label: "MPs' outside payments summary" },
  { id: "fetch_bill_amendments", label: "Bill amendments" },
  { id: "fetch_treaties", label: "Treaties before Parliament" },
  { id: "fetch_special_advisers", label: "Special advisers report" },
  { id: "fetch_payWork", label: "Minimum wage and zero-hours figures (GOV.UK and ONS)" },
  { id: "fetch_shareholdings", label: "Shares and investments (Commons and Lords registers)" },
  { id: "fetch_holding_companies", label: "Companies House records for companies members hold shares in" },
  { id: "fetch_register_details", label: "Register entry details and end dates" },
  { id: "fetch_ministers_interests", label: "Ministers' interests (GOV.UK list)" },
  { id: "fetch_ministerial_meetings", label: "Ministers' meetings and trips abroad (departments' returns)" },
  { id: "fetch_consultations", label: "Open government consultations" },
  { id: "fetch_local_economy", label: "Constituency jobs and pay (Nomis)" },
  { id: "fetch_house_prices", label: "House prices by council (UK House Price Index)" },
  { id: "fetch_road_casualties", label: "Road casualties by council (Department for Transport)" },
  { id: "fetch_acts", label: "Acts of Parliament made law this year (legislation.gov.uk)" },
  { id: "fetch_official_text", label: "What each report, instrument and amended clause says it is about (from the authors' own documents)" },
  { id: "write_plain_english", label: "Plain-English rewrites of reports, instruments, votes on changes to bills, consultations and motions (AI, from the official wording)" },
  { id: "fetch_fullfact_tracker", label: "Full Fact pledge list" },
  { id: "fetch_ons", label: "ONS statistics (economy, prices, jobs, health, population)" },
  { id: "fetch_regional_breakdowns", label: "Regional breakdowns (jobs, housing, crime by place)" },
  { id: "check_saved_data", label: "Sanity check on rebuilt data (a broken or emptied file is put back)" },
];

// Outside the workflow none of the outcomes are set, and writing "every source failed" over the real status (which a local run of this file once did) would be wrong.
if (!SCRIPTS.some(({ id }) => process.env[`STATUS_${id}`] !== undefined)) {
  console.log("No step outcomes are set (this runs inside the daily refresh), so the status file is left as it is.");
  process.exit(0);
}

// GitHub Actions step `outcome` is "success", "failure", "cancelled", or
// "skipped" — anything not explicitly "success" counts as failed here,
// same as continue-on-error already treats it for the workflow's own
// purposes.
const results = SCRIPTS.map(({ id, label }) => ({
  label,
  succeeded: process.env[`STATUS_${id}`] === "success",
}));

const output = {
  generatedAt: new Date().toISOString(),
  succeededCount: results.filter((r) => r.succeeded).length,
  totalCount: results.length,
  sources: results,
};

writeFileSync("frontend/src/data/pipelineStatus.json", JSON.stringify(output, null, 2) + "\n");
console.log(`Pipeline status: ${output.succeededCount}/${output.totalCount} sources succeeded.`);
if (output.succeededCount < output.totalCount) {
  console.log("Failed:", results.filter((r) => !r.succeeded).map((r) => r.label).join(", "));
}

// The same, as a table on the run's summary page, so a failing source can be seen without opening a log.
if (process.env.GITHUB_STEP_SUMMARY) {
  const lines = [
    `## Data refresh: ${output.succeededCount} of ${output.totalCount} sources succeeded`,
    "",
    "| Source | Result |",
    "| --- | --- |",
    ...results.map((r) => `| ${r.label} | ${r.succeeded ? "Succeeded" : "**Failed or did not run**"} |`),
    "",
  ];
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n"));
}

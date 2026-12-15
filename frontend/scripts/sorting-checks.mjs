// The weekly question for every label the site works out by itself: is there anything new that nobody has looked at, or that the rules cannot place?
// Pure: the audit fetches the records and passes them in, so the rules are tested without a network.
import { billKey, categoriseBill } from "../src/lib/bills.js";
import { explainDivision } from "../src/lib/divisionExplainer.js";
import { committeeColour } from "../src/lib/committeeColour.js";
import { inferArea } from "../src/lib/cabinetArea.js";
import { mpGiftKind, partyGiftKind } from "../src/lib/giftPurpose.js";

// A donor spelt two ways ("J C Bamford" and "JC Bamford Excavators Ltd") must count once, so spaces, punctuation and company endings are dropped.
export const donorWord = (name) => String(name ?? "").toLowerCase().replace(/&/g, "and").replace(/\([^)]*\)/g, "").replace(/\b(the|ltd|limited|plc|llp|uk)\b/g, "").replace(/[^a-z0-9]/g, "");
const NOT_A_TRADE = new Set(["Individual", "Public Fund", "Unincorporated Association", "Registered Political Party", "Trade Union"]);
const LOOKS_LIKE_A_BODY = /\b(ltd|limited|plc|llp|group|holdings?|trust|foundation|society|association|club|company|partners|capital|investments?|co-?operative|fund|corporation|council)\b/i;

// The money the industry views leave out is the money that matters: a donor left "Other" at 600,000 pounds hides more than a hundred small ones. This adds each
// donor's gifts across both registers and names those at the threshold with no industry. `donations`: [{ name, value, status }] (status from the party register; MPs'
// register rows carry none, so only names that read as a business or body are counted there). `labels`: the saved donor-to-tag file.
// `keyOf` says which spellings are one donor; the audit passes the site's own rule, so a register typo is not listed as a second donor with no label.
export function bigDonorsWithoutIndustry(donations, labels, reviewedNames = [], threshold = 50000, keyOf = donorWord) {
  const tagged = new Map(Object.entries(labels).map(([name, tag]) => [keyOf(name), tag]));
  const passed = new Set(reviewedNames.map(keyOf));
  const total = new Map();
  for (const d of donations) {
    if (!d.name || NOT_A_TRADE.has(d.status) || (!d.status && !LOOKS_LIKE_A_BODY.test(d.name))) continue;
    const key = keyOf(d.name);
    if (!key) continue;
    const row = total.get(key) ?? { name: d.name, sum: 0 };
    row.sum += Number(d.value) || 0;
    total.set(key, row);
  }
  return [...total]
    .filter(([key, r]) => r.sum >= threshold && !passed.has(key) && (!tagged.has(key) || tagged.get(key).sector === "Other / Uncategorised"))
    .sort((a, b) => b[1].sum - a[1].sum)
    .map(([, r]) => `${r.name} (£${Math.round(r.sum).toLocaleString("en-GB")})`);
}

const unique = (list) => [...new Set(list.filter(Boolean))];
const several = (list, most = 15) => (list.length > most ? `${list.slice(0, most).join("; ")}; and ${list.length - most} more` : list.join("; "));
const finding = (name, items, what) => (items.length ? [{ name, problem: `${items.length} to look at. ${what} They are: ${several(items)}.` }] : []);

// Donors searched for with nothing published to go on are left alone for six months, then listed again in case something has appeared since.
export function searchedRecently(reviewed, kind, now = new Date()) {
  const entry = reviewed.donorsNothingPublished;
  const age = entry ? (now - new Date(`${entry.looked}T12:00:00Z`)) / 86400000 : Infinity;
  return age <= 183 ? entry[kind] ?? [] : [];
}

// Each of bills, standards, divisions, committees, offices, categories and donationTypes is a list, and is skipped if missing.
export function sortingFindings({ bills = [], reviewedBills: ledger = {}, standards = [], standardsEntries = {}, divisions = [], committees = [], offices = [], categories = [], donationTypes = [], reviewed = {}, donations = [], donorLabels = {}, donorKey, now = new Date() }) {
  // The ledger is written with bill titles as Parliament writes them.
  const reviewedBills = Object.fromEntries(Object.entries(ledger).map(([title, subject]) => [billKey(title), subject]));
  const newBills = unique(bills.filter((b) => !(billKey(b.short_title) in reviewedBills)).map((b) => `${b.short_title} (now shown as ${categoriseBill(b).label})`));
  const moved = unique(bills.filter((b) => billKey(b.short_title) in reviewedBills && categoriseBill(b).label !== reviewedBills[billKey(b.short_title)]).map((b) => `${b.short_title} (checked as ${reviewedBills[billKey(b.short_title)]}, now ${categoriseBill(b).label})`));

  const noSummary = new Set((reviewed.standardsWithoutSummary?.ids ?? []).map(String));
  const unchecked = standards.filter((r) => !standardsEntries[String(r.id)] && !noSummary.has(String(r.id))).map((r) => `${r.extracted_name}, ${String(r.publication_date).slice(0, 10)} (report ${r.id})`);

  const unknownVotes = unique(divisions.filter((title) => {
    const e = explainDivision(title);
    return !e || e.kind === "other" || (e.kind === "lords-amendment" && !e.stance);
  }));

  const plain = committeeColour("");
  const greyCommittees = unique(committees.filter((n) => committeeColour(n) === plain && !(reviewed.committeesWithoutSubject ?? []).includes(n)));
  const looseOffices = unique(offices.filter((o) => inferArea(o) === "Other Cabinet Roles" && !(reviewed.officesWithoutDepartment ?? []).includes(o)));
  const newKinds = unique([
    ...categories.filter((c) => c && mpGiftKind(c).key === "other" && !/^Miscellaneous/i.test(c)),
    ...donationTypes.filter((t) => t && partyGiftKind(t).key === "party-other"),
  ]);

  const settled = [...(reviewed.donorsWithoutIndustry ?? []), ...searchedRecently(reviewed, "businesses", now)];
  const blankDonors = bigDonorsWithoutIndustry(donations, donorLabels, settled, 50000, donorKey);

  return [
    ...finding("Bill subjects that have moved", moved, "A rule change has altered a bill that was checked. Put the rule right, or change scripts/reviewed-bills.json if the new subject is the better one."),
    ...finding("New bills whose subject is unchecked", newBills, "Read each bill's long title on bills.parliament.uk. If the subject is right, add the title (without the word Bill) and its subject to scripts/reviewed-bills.json; if not, add a rule or a SET_BY_HAND line in src/lib/bills.js and record the right subject."),
    ...finding("Standards reports with no checked summary", unchecked, "Read each report (pipeline/parliament/fetch-standards-details.js reads them through the Committees API) and add what happened, the outcome in words and the outcome key to src/data/standardsReportDetails.json. Say only what the Committee itself found."),
    ...finding("Votes the site cannot explain", unknownVotes, "Add the kind of vote to src/lib/divisionExplainer.js with a test using the real title. Check which way round Aye points."),
    ...finding("Large donors with no industry", blankDonors, "Each has given 50,000 pounds or more across the two registers and shows as Other. Look up what the business does; if a published account says, add it to pipeline/donors/donorIndustriesChecked.js with the page as evidence. If it is a campaign, think tank or holding vehicle with no trade, add its name to donorsWithoutIndustry in scripts/reviewed-sorting.json."),
    ...finding("Committees with no subject colour", greyCommittees, "Add a word to src/lib/committeeColour.js, or list the committee in scripts/reviewed-sorting.json if it has no one subject."),
    ...finding("Ministerial offices with no department", looseOffices, "Add a rule to src/lib/cabinetArea.js, or list the office in scripts/reviewed-sorting.json."),
    ...finding("New kinds of register entry or donation", newKinds, "Name each one in src/lib/giftPurpose.js."),
  ];
}

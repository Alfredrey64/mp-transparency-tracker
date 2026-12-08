// Which Commons votes tested a 2024 manifesto promise, and which way of voting kept to it. Used by the Manifesto tab on an MP's page.
//
// Rules for adding one:
//   1. The promise must clearly cover what was voted on. "Related to" is not enough: if a fair person could argue either way, leave it out.
//   2. Read the page of the manifesto itself, and give that page of the PDF (as partyMatchEvidence.js does).
//   3. The value is the way of voting that matches the promise ("for" or "against"), checked against the line in voteHeadlines.js.
// Plaid Cymru has no entries: its manifesto PDF could not be read to check a page.
//
// Format, by party key (partyMatchEvidence.js MANIFESTO_SOURCES): { promise, page, votes: { divisionId: "for" | "against" } }
export const VOTE_PLEDGES = {
  labour: [
    { promise: "Give 16 and 17 year olds the vote", page: 105, votes: { 2416: "for" } },
    { promise: "Tighten the rules on donations to political parties", page: 109, votes: { 2416: "for" } },
    { promise: "Issue no new licences to explore new oil and gas fields", page: 52, votes: { 2517: "for", 2516: "against" } },
    { promise: "Do not return to the EU single market or customs union", page: 117, votes: { 2514: "against" } },
    { promise: "Seek a deal with the EU on food and animal checks", page: 118, votes: { 2519: "for", 2518: "against" } },
    { promise: "Protect newly built social homes from being sold off", page: 39, votes: { 2425: "against" } },
    { promise: "Repeal and replace the Northern Ireland Troubles Legacy Act", page: 113, votes: { 2458: "for" } },
    { promise: "Stay in the European Convention on Human Rights", page: 119, votes: { 2443: "against" } },
  ],
  conservative: [
    { promise: "Hold yearly licensing rounds for North Sea oil and gas", page: 50, votes: { 2517: "against", 2516: "for" } },
    { promise: "Protect tenants’ Right to Buy their council home at a discount", page: 55, votes: { 2425: "for" } },
    { promise: "Ban the private supply of puberty blockers for gender-related treatment", page: 44, votes: { 2421: "for" } },
    { promise: "Give NHS patients a right to ask for single-sex accommodation", page: 44, votes: { 2422: "for" } },
    { promise: "Save £12 billion a year on welfare", page: 24, votes: { 2478: "for", 2479: "against" } },
  ],
  "liberal-democrat": [
    { promise: "Give 16 and 17 year olds the vote", page: 99, votes: { 2416: "for" } },
    { promise: "Cap donations to political parties", page: 9, votes: { 2415: "for" } },
    { promise: "Seek to join the EU single market in time", page: 112, votes: { 2514: "for" } },
    { promise: "Agree a deal with the EU on food, animal and plant checks", page: 66, votes: { 2519: "for", 2518: "against" } },
    { promise: "Put an extra £1 billion a year into farming", page: 66, votes: { 2462: "for" } },
    { promise: "Oppose the expansion of Heathrow", page: 82, votes: { 2505: "against" } },
    { promise: "End the treatment of patients in hospital corridors", page: 34, votes: { 2420: "for" } },
  ],
  "reform-uk": [
    { promise: "Fast-track North Sea oil and gas licences", page: 10, votes: { 2517: "against", 2516: "for" } },
    { promise: "Scrap net zero", page: 4, votes: { 2392: "against", 2393: "against", 2394: "against" } },
    { promise: "Leave the European Convention on Human Rights", page: 5, votes: { 2443: "for" } },
  ],
  green: [
    { promise: "Give 16 and 17 year olds the vote", page: 19, votes: { 2416: "for" } },
    { promise: "Allow no new oil and gas licences", page: 8, votes: { 2517: "for", 2516: "against" } },
    { promise: "Stop any expansion of airports", page: 19, votes: { 2505: "against" } },
    { promise: "End the Right to Buy social homes", page: 6, votes: { 2425: "against" } },
    { promise: "Join the EU customs union", page: 24, votes: { 2514: "for" } },
    { promise: "Change the law to allow assisted dying", page: 5, votes: { 2428: "for" } },
  ],
  snp: [
    { promise: "Rejoin the EU and its single market", page: 6, votes: { 2514: "for" } },
    { promise: "Lower the voting age to 16", page: 28, votes: { 2416: "for" } },
  ],
};

// One loader per data file that more than one place draws on, so they share a single fetch and a single cached copy (see useDataFile).
import { withPlainLines } from "./backbenchList";
import { withMeanings, withVoteMeanings } from "./meaning";

export const companyPeople = () => import("../data/companyPeople.json");
export const lobbyistProfiles = () => import("../data/lobbyistProfiles.json");
export const councilsIndex = () => import("../data/councilsIndex.json");
export const constituencies = () => import("../data/constituencies.json");
export const crimePeople = () => import("../data/crimePeople.json");
export const deprivationNations = () => import("../data/deprivationNations.json");
export const lordsVotes = () => import("../data/lordsVotes.json");
// Three of these arrive with the words that explain them already on each entry (lib/meaning.js), so a page never shows one wording and then swaps it for another.
export const lordsAmendments = () => Promise.all([import("../data/lordsAmendments.json"), import("../data/plainVotes.json"), import("../data/officialClauses.json")])
  .then(([a, plain, clauses]) => ({ default: withVoteMeanings(a.default, plain.default, clauses.default) }));
// Last session's backbench bills with their plain lines (lib/backbenchList.js).
export const backbenchBills = () => Promise.all([import("../data/backbenchBills.json"), import("../data/backbenchLines.json"), import("../data/plainEntriesAuto.json")])
  .then(([list, hand, auto]) => ({ default: withPlainLines(list.default.bills, hand.default, auto.default.bills) }));
// Explanations written by hand stand over the ones the daily job writes for votes nobody has got to yet.
export const voteDetails = () => Promise.all([import("../data/voteExplained.json"), import("../data/voteExplainedAuto.json"), import("../data/commonsAmendments.json")])
  .then(([hand, auto, a]) => ({ default: { explained: { lords: { ...auto.default.lords, ...hand.default.lords }, commons: { ...auto.default.commons, ...hand.default.commons } }, commons: a.default.votes } }));
export const lordsPeerVotes = () => import("../data/lordsPeerVotes.json");
export const committeeReports = () => Promise.all([import("../data/committeeReports.json"), import("../data/plainReports.json"), import("../data/officialReports.json")])
  .then(([r, plain, official]) => ({ default: withMeanings(r.default, "reports", plain.default, official.default) }));
export const statutoryInstruments = () => Promise.all([import("../data/statutoryInstruments.json"), import("../data/plainInstruments.json"), import("../data/officialInstruments.json")])
  .then(([s, plain, official]) => ({ default: withMeanings(s.default, "recent", plain.default, official.default) }));
export const parliamentCalendar = () => import("../data/parliamentCalendar.json");
export const regionalBreakdowns = () => import("../data/regionalBreakdowns.json");
export const backbench = () => import("../data/backbench.json");
// Audit reports, consultations and motions arrive with their plain-English line already on each one, as `plain`: the line written by hand stands over the one the daily job writes
// (plainEntriesAuto.json) for entries nobody has got to yet.
const plainEntries = () => Promise.all([import("../data/plainEntries.json"), import("../data/plainEntriesAuto.json")])
  .then(([hand, auto]) => (kind) => ({ ...auto.default[kind], ...hand.default[kind] }));
export const auditReports = () => Promise.all([import("../data/auditReports.json"), plainEntries()])
  .then(([a, plain]) => ({ default: { ...a.default, reports: a.default.reports.map((r) => ({ ...r, plain: plain("audit")[r.id] })) } }));
export const specialAdvisers = () => import("../data/specialAdvisers.json");
export const ministersInterests = () => import("../data/ministersInterests.json");
export const ministerialTravel = () => import("../data/ministerialTravel.json");
export const shareholdings = () => import("../data/shareholdings.json");
export const holdingCompanies = () => import("../data/holdingCompanies.json");
export const payWork = () => import("../data/payWork.json");
export const mpSpeaking = () => import("../data/mpSpeaking.json");
export const boundaryChanges = () => import("../data/boundaryChanges.json");
// A motion with no rewrite yet keeps `say`, the part of its own wording that says what it asks (pipeline/parliament/edms.js).
export const edms = () => Promise.all([import("../data/edms.json"), plainEntries()]).then(([e, plain]) => {
  const lines = plain("edms");
  return { default: { ...e.default, members: Object.fromEntries(Object.entries(e.default.members).map(([id, m]) => [id, { ...m, latest: m.latest.map((x) => ({ ...x, plain: lines[x.id] })) }])) } };
});
export const mpCosts = () => import("../data/mpCosts.json");
export const secondJobs = () => import("../data/secondJobs.json");
export const thinkTankCharities = () => import("../data/thinkTankCharities.json");
export const treaties = () => import("../data/treaties.json");
export const consultations = () => Promise.all([import("../data/consultations.json"), plainEntries()])
  .then(([c, plain]) => ({ default: { ...c.default, items: c.default.items.map((x) => ({ ...x, plain: plain("consultations")[x.url] })) } }));
export const councilComplaints = () => import("../data/councilComplaints.json");
export const aeNearYou = () => import("../data/aeNearYou.json");
export const bathingWater = () => import("../data/bathingWater.json");
export const localEconomy = () => import("../data/localEconomy.json");
export const councilServices = () => import("../data/councilServices.json");
export const rttWaits = () => import("../data/rttWaits.json");
export const healthMeta = () => import("../data/healthMeta.json");
export const roadCasualties = () => import("../data/roadCasualties.json");
export const housePrices = () => import("../data/housePrices.json");
export const localHealth = () => import("../data/localHealth.json");
export const asylumSupport = () => import("../data/asylumSupport.json");
export const homelessness = () => import("../data/homelessness.json");
export const housingSupply = () => import("../data/housingSupply.json");
export const childPoverty = () => import("../data/childPoverty.json");
export const privateRents = () => import("../data/privateRents.json");
export const wasteRecycling = () => import("../data/wasteRecycling.json");
export const gpAppointments = () => import("../data/gpAppointments.json");
export const frontBench = () => import("../data/frontBench.json");
export const frontBenchExamples = () => import("../data/frontBenchExamples.json");

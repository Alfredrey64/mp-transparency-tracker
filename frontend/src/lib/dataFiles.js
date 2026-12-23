// One loader per data file that more than one place draws on, so they share a single fetch and a single cached copy (see useDataFile).
import { withMeanings, withVoteMeanings } from "./meaning";

export const councilsIndex = () => import("../data/councilsIndex.json");
export const constituencies = () => import("../data/constituencies.json");
export const crimePeople = () => import("../data/crimePeople.json");
export const deprivationNations = () => import("../data/deprivationNations.json");
export const lordsVotes = () => import("../data/lordsVotes.json");
// Three of these arrive with the words that explain them already on each entry (lib/meaning.js), so a page never shows one wording and then swaps it for another.
export const lordsAmendments = () => Promise.all([import("../data/lordsAmendments.json"), import("../data/plainVotes.json"), import("../data/officialClauses.json")])
  .then(([a, plain, clauses]) => ({ default: withVoteMeanings(a.default, plain.default, clauses.default) }));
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
export const auditReports = () => import("../data/auditReports.json");
export const specialAdvisers = () => import("../data/specialAdvisers.json");
export const ministersInterests = () => import("../data/ministersInterests.json");
export const ministerialTravel = () => import("../data/ministerialTravel.json");
export const shareholdings = () => import("../data/shareholdings.json");
export const payWork = () => import("../data/payWork.json");
export const mpSpeaking = () => import("../data/mpSpeaking.json");
export const boundaryChanges = () => import("../data/boundaryChanges.json");
export const edms = () => import("../data/edms.json");
export const mpCosts = () => import("../data/mpCosts.json");
export const secondJobs = () => import("../data/secondJobs.json");
export const thinkTankCharities = () => import("../data/thinkTankCharities.json");
export const treaties = () => import("../data/treaties.json");
export const consultations = () => import("../data/consultations.json");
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

// The government's pledges and how they are going, as assessed by Full Fact's independent,
// non-partisan Government Tracker (fullfact.org/government-tracker), which looks at Labour's
// 2024 manifesto pledges plus later commitments. We did not judge these ourselves: we cite Full
// Fact's verdicts as of when we last checked. This is a curated subset of their ~94 tracked
// pledges, chosen to span every major policy area rather than cherry-pick a flattering sample.
//
// The verdict (status) of every pledge with a `slug` is taken from Full Fact's feed (fullFactPledges.json, refreshed daily), so a change of verdict shows here the same
// day; the `status` written below is only the fallback if the feed lacks the pledge. The explanation (`reality`) is written by hand.
//
// Shared by the Promises tracker page and the Britain in numbers pages, which show the
// pledges that go with each set of figures.

export const LAST_CHECKED = "December 2026";
// The day the "reality" sentences below were last read against Full Fact's pages. Full Fact moves a verdict or rewrites its explanation after that day and the
// weekly content check says which pledge to re-read (scripts/audit-content.mjs).
export const EXPLANATIONS_READ = "2026-12-06";
export const SOURCE_URL = "https://fullfact.org/government-tracker/";

import fullFact from "./fullFactPledges.json";
import { STATUS_KEY } from "../lib/pledgeList";

export const STATUS = {
  achieved: { label: "Achieved", color: "#2F6F4E", icon: "check" },
  on_track: { label: "On track", color: "#0D8A7A", icon: "check" },
  in_progress: { label: "In progress", color: "#B08A2E", icon: "clock" },
  wait_see: { label: "Too early to tell", color: "#6B7280", icon: "clock" },
  off_track: { label: "Off track", color: "#C1622E", icon: "warning" },
  not_kept: { label: "Not kept", color: "#9C3B3B", icon: "cross" },
  disputed: { label: "Disputed", color: "#6B5B95", icon: "question" },
};

const CURATED = [
  {
    name: "Economy & Tax",
    pledges: [
      {
        promise: "No tax rises on \"working people\" (income tax, NI, VAT)",
        slug: "taxes-on-working-people",
        rates: ["incomeTax.basic", "ni.employee", "ni.employer", "vat.standard"],
        status: "not_kept",
        reality: "Employer National Insurance was raised in the October 2024 Budget. Income tax and employee NI rates themselves haven't risen, and VAT wasn't raised, but Full Fact rates the broad promise as not kept overall.",
      },
      {
        promise: "Cap Corporation Tax at 25% for the parliament",
        slug: "corporation-tax-cap",
        rates: ["corp.main"],
        status: "on_track",
        reality: "The rate has been held at 25% throughout.",
      },
      {
        promise: "Set up a National Wealth Fund capitalised with £7.3bn",
        slug: "national-wealth-fund-capital",
        status: "not_kept",
        reality: "The fund itself was established and is investing, but its capital came in below the promised £7.3bn figure. Full Fact rates the funding pledge specifically as not kept.",
      },
      {
        promise: "Abolish non-dom tax status",
        slug: "non-dom-status",
        status: "achieved",
        reality: "The regime was abolished and replaced with a new residence-based tax scheme, as promised.",
      },
    ],
  },
  {
    name: "Health & Social Care",
    pledges: [
      {
        promise: "40,000 additional NHS appointments every week",
        slug: "40000-nhs-appointments-per-week",
        status: "achieved",
        reality: "Full Fact confirms this numerical target has been met.",
      },
      {
        promise: "Meet the NHS 18-week waiting time standard",
        slug: "cut-waiting-times-18-week-standard",
        status: "in_progress",
        reality: "Performance is improving gradually but the standard itself has not yet been met.",
      },
      {
        promise: "Double the number of NHS CT and MRI scanners",
        slug: "double-mri-ct-scanners",
        status: "off_track",
        reality: "New scanner capacity is being added, but slower than the pace originally promised.",
      },
      {
        promise: "700,000 more urgent dental appointments",
        slug: "700000-dental-appointments",
        status: "in_progress",
        reality: "Appointment slots are being added but the full total isn't reached yet.",
      },
      {
        promise: "A National Care Service for England",
        slug: "national-care-service-nhs",
        status: "in_progress",
        reality: "Full Fact rates this in progress. An independent commission under Baroness Casey is due to report in summer 2027, and the government says the service will be introduced in phases in the next Parliament.",
      },
      {
        promise: "Recruit 8,500 additional mental health staff",
        slug: "mental-health-8500-additional-staff",
        status: "achieved",
        reality: "Full Fact rates this achieved: the full-time mental health workforce in England grew by 8,550 between June 2024 and August 2026, above the 8,500 target. It will review the rating if the rise falls below 8,500.",
      },
    ],
  },
  {
    name: "Immigration & Borders",
    pledges: [
      {
        promise: "Create a Border Security Command",
        slug: "border-security-command",
        status: "achieved",
        reality: "The command has been established with the promised counter-terror-style powers against smuggling gangs.",
      },
      {
        promise: "End the Rwanda removals partnership",
        slug: "ending-rwanda-agreement",
        status: "achieved",
        reality: "The scheme was cancelled, as promised, shortly after taking office.",
      },
      {
        promise: "Close hotels used to house asylum seekers",
        slug: "asylum-hotels",
        status: "in_progress",
        reality: "At the end of September 2026, 13,185 asylum seekers were in hotels, about 55% fewer than the 29,561 in June 2024. The government said in November 2026 that around 140 hotels were in use, down from 213 in July 2024. The manifesto set no date; Full Fact reports the aim is to end hotel use by 2029.",
      },
      {
        promise: "Add 1,000 returns-enforcement staff",
        slug: "1000-additional-returns-enforcement-staff",
        status: "not_kept",
        reality: "Staffing levels for this specific pledge fell short of the target.",
      },
      {
        promise: "Reduce net migration",
        slug: "net-migration-fall-labour-government",
        status: "on_track",
        reality: "The ONS's provisional figure for the year to June 2026 is 77,000, down from 204,000 a year earlier. The manifesto set no target level or date, and the figures may be revised.",
      },
    ],
  },
  {
    name: "Energy & Environment",
    pledges: [
      {
        promise: "Set up Great British Energy, a publicly-owned energy company",
        slug: "great-british-energy",
        status: "achieved",
        reality: "The company has been legally established and is operational.",
      },
      {
        promise: "Capitalise Great British Energy with £8.3bn",
        slug: "gb-energy-8-3-billion",
        status: "in_progress",
        reality: "Funding is being phased in over the parliament rather than delivered upfront.",
      },
      {
        promise: "No new North Sea oil and gas exploration licences",
        slug: "new-oil-gas-field-licences",
        status: "on_track",
        reality: "The last new exploration licence was issued on 24 May 2024. This pledge is about new licences, not fields that already have one. The government gave Jackdaw the go-ahead in October 2026, but that field was licensed years ago and consented in 2022, so Full Fact does not count it. Rosebank, which also already holds a licence, has not been decided: the decision is not expected before January 2027. The Energy Independence Bill, introduced in November 2026, would end the regulator's power to grant new exploration licences.",
      },
      {
        promise: "Halve sewage pollution from water companies",
        slug: "sewage-rivers-discharges-pollution",
        status: "wait_see",
        reality: "This is a decade-long target, too early in the parliament for a meaningful assessment.",
      },
    ],
  },
  {
    name: "Housing",
    pledges: [
      {
        promise: "Build 1.5 million new homes in England",
        slug: "1-5-million-homes",
        status: "off_track",
        reality: "Planning rules were reformed as promised, but actual housebuilding numbers are running behind the pace needed to hit the target.",
      },
      {
        promise: "Restore mandatory local housing targets",
        slug: "national-planning-policy-framework",
        status: "achieved",
        reality: "The planning policy framework was updated to reinstate mandatory targets.",
      },
      {
        promise: "Abolish Section 21 \"no-fault\" evictions",
        slug: "section-21-no-fault-evictions",
        status: "achieved",
        reality: "The relevant legislation has passed, banning this eviction method.",
      },
      {
        promise: "End rough sleeping",
        slug: "end-rough-sleeping",
        status: "wait_see",
        reality: "Programme is in its early stages; too soon for Full Fact to assess delivery.",
      },
    ],
  },
  {
    name: "Education",
    pledges: [
      {
        promise: "Add VAT and business rates to private school fees",
        slug: "vat-business-rates-private-schools",
        status: "achieved",
        reality: "VAT and business rates relief were removed from private schools, with revenue earmarked for state education.",
      },
      {
        promise: "Recruit 6,500 new expert teachers",
        slug: "6500-new-expert-teachers",
        status: "on_track",
        reality: "Hiring is progressing toward this target.",
      },
      {
        promise: "Free breakfast clubs in every primary school",
        slug: "breakfast-clubs-primary-schools",
        status: "in_progress",
        reality: "Rollout is underway but not yet universal.",
      },
    ],
  },
  {
    name: "Democracy & Constitution",
    pledges: [
      {
        promise: "Remove the right of hereditary peers to sit in the Lords",
        slug: "house-of-lords-hereditary-peers",
        status: "achieved",
        reality: "The House of Lords (Hereditary Peers) Act passed on 18 March 2026, and the right ceased when the session ended on 29 April 2026. In May 2026 the government announced that 26 former hereditary members would receive life peerages.",
      },
      {
        promise: "Votes at 16 for UK elections",
        slug: "votes-16-17-year-olds",
        status: "on_track",
        reality: "The legislative framework is being put in place.",
      },
      {
        promise: "No income tax rate increases",
        slug: "income-tax-rates",
        rates: ["incomeTax.basic", "incomeTax.top"],
        status: "disputed",
        reality: "Full Fact flags this as disputed. It depends on a technical reading of frozen thresholds versus headline rates, which different sides interpret differently.",
      },
    ],
  },
];


const LIVE = new Map(fullFact.pledges.map((p) => [p.slug, p]));
const withLive = (p) => {
  const live = p.slug ? LIVE.get(p.slug) : null;
  return { ...p, status: (live && STATUS_KEY[live.status]) || p.status, updated: live?.updated ?? null };
};

export const CATEGORIES = CURATED.map((c) => ({ ...c, pledges: c.pledges.map(withLive) }));

// Every pledge with the area it was filed under.
export const ALL_PLEDGES = CATEGORIES.flatMap((c) => c.pledges.map((p) => ({ ...p, category: c.name })));

export const pledgeByPromise = (text) => ALL_PLEDGES.find((p) => p.promise === text) ?? null;

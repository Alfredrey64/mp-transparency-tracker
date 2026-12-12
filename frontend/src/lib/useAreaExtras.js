import { useEffect, useState } from "react";
import { seatKey } from "./constituency";
import { seatDeprivation, regionSnapshot, yearsOfPay } from "./seatLocal";
import { loadSector } from "./onsData";
import { findContests } from "./ballots";
import { regionKeyOf } from "./areaFigures";
import { loadCouncilDetail } from "./councilDetail";
import { planningAt } from "./planningRules";
import { supabase } from "../supabaseClient";
import { doingFromRows } from "./mpDoing";
import { historyRows } from "./councils";
import { policeFor, mayorFor, devolvedFor, holyroodSeatAt } from "./areaReps";
import { seatProfile, councilTaxProfile, neighbourhoodRank, censusFacts, placeFacts, whoDoesWhat, responsibilities, nextContests, seatMapProfile, councilYears, ageProfile, homesAndCrime } from "./areaProfile";
import { stillListed } from "./billStatus";
import { uniqueEntries } from "./registerRows";
import { markEntries } from "./registerDetails";

const soft = (p) => Promise.resolve(p).catch(() => null);

const load = (file) => soft(file.then((m) => m.default));

// Everything the sections need, loaded once the postcode lookup has answered. It arrives in four stages so each card can fill in as soon as its own files
// are here, instead of every card waiting for the largest: the small files first, then the 2024 results and history, then the elections lookup and what the MP has been doing. A field is
// `undefined` while it is still on its way, and `null` or empty once it is known that there is nothing to show.
export function useAreaExtras(data) {
  const [x, setX] = useState(null);
  const { result: r, council, county, mp } = data;
  useEffect(() => {
    let alive = true;
    const put = (patch) => { if (alive) setX((prev) => ({ ...prev, ...patch })); };
    const key = seatKey(r.parliamentary_constituency);
    const regionKey = regionKeyOf(r);

    // Stage 1: small files.
    Promise.all([
      load(import("../data/regionalBreakdowns.json")), load(import("../data/councilTaxByCouncil.json")), load(import("../data/deprivationConstituencies.json")), load(import("../data/deprivationNations.json")),
      load(import("../data/deprivation.json")), load(import("../data/regionalProfile.json")), load(import("../data/councilsIndex.json")),
      soft(loadSector("housing")), soft(loadSector("jobs")), soft(loadSector("regions")),
      council ? soft(loadCouncilDetail(council.id)) : null,
    ]).then(([breakdowns, taxFile, depSeats, depNations, depAreas, census, councilIndex, housing, jobs, regions, councilDetail]) => {
      const sectors = { housing, jobs, regions };
      const tax = councilTaxProfile(taxFile, council?.name, county?.name);
      const snapshot = regionKey && housing ? regionSnapshot(regionKey, (ref) => sectors[ref.sector]?.series?.[ref.id] ?? null) : [];
      const sources = depSeats && depNations ? { england: depSeats.seats, wales: depNations.wales?.seats, scotland: depNations.scotland?.seats, northernireland: depNations.northernireland?.seats } : null;
      put({
        tax, regionKey, snapshot, pay: yearsOfPay(snapshot), census: censusFacts(census, regionKey), ages: ageProfile(census, regionKey),
        nb: neighbourhoodRank(r), homes: homesAndCrime(breakdowns, regionKey),
        seatDep: sources ? seatDeprivation(r.parliamentary_constituency, sources) : null,
        seatDomains: depSeats?.seats?.find((z) => seatKey(z.name) === key)?.domains ?? null,
        councilDep: depAreas?.areas && council ? (() => { const a = depAreas.areas.find((z) => z.code === council.id); return a ? { rank: a.rank, of: depAreas.areas.length, worst10: a.worst10 } : null; })() : null,
        facts: placeFacts(r), who: whoDoesWhat({ council, county, taxType: tax?.type }), topics: council ? responsibilities({ council, county, result: r }) : [],
        years: councilIndex && councilDetail ? councilYears(historyRows(councilDetail, councilIndex.historyColumns)) : [],
      });
    });

    // Stage 2: the 2024 results, who won before, and the map.
    Promise.all([
      soft(import("../data/constituencies.json").then((m) => m.default.constituencies)), load(import("../data/constituencySummary.json")),
      soft(import("../data/constituencyHistory.json").then((m) => m.default.bySeat)), load(import("../data/electionHistory.json")),
      soft(import("../data/seatHexes.json").then((m) => m.default.hexes)),
    ]).then(([seats, summary, history, elections, hexes]) => {
      put({ seat: seats ? seatProfile({ key, seats, summary, history, elections }) : null, map: hexes && seats ? seatMapProfile({ hexes, seats, key }) : null });
    });

    // Stage 3: the elections coming up, which need the network.
    soft(findContests(r.postcode)).then((contests) => put({ contests: contests ? nextContests(contests) : null }));

    // Stage 3b: the other elected people for this postcode: police, regional mayor, and the devolved parliament if there is one.
    Promise.all([load(import("../data/representatives.json")), soft(import("../data/repPortraits.json").then((m) => m.default.people)), soft(import("../data/repLinks.json").then((m) => m.default))]).then(async ([reps, portraits, siteLinks]) => {
      if (!reps) return put({ reps: null });
      const seat = r.country === "Scotland" ? await holyroodSeatAt(r.longitude, r.latitude) : null;
      put({
        reps: {
          checked: reps.checked,
          portraits: portraits ?? null,
          links: siteLinks?.links ?? null,
          linksChecked: siteLinks?.checked ?? null,
          police: policeFor({ pfa: r.pfa, country: r.country }, reps),
          mayor: mayorFor({ country: r.country, districtCode: r.codes?.admin_district }, reps),
          devolved: devolvedFor({ country: r.country, senedd: r.senedd_constituency, westminster: r.parliamentary_constituency, holyroodSeat: seat }, reps),
          scotlandLookupFailed: r.country === "Scotland" && !seat,
        },
      });
    });

    // Stage 3c: planning designations at the postcode. The service covers England only.
    soft(r.country === "England" ? planningAt(r.latitude, r.longitude) : { outside: true }).then((planning) => put({ planning }));

    // Stage 4: what their MP has been doing, from the tables the MP's own page uses.
    if (mp) {
      Promise.all([
        soft(supabase.from("voting_records").select("division_id, title, date, voted_aye, voted_with_party_majority, source_url, aye_count, no_count").eq("politician_id", mp.id).order("date", { ascending: false }).limit(6)),
        soft(supabase.from("bills").select("bill_id, short_title, long_title, current_stage, current_house, sponsoring_department, is_act, is_defeated, source_url, last_updated").eq("sponsor_member_id", mp.parliament_member_id).order("last_updated", { ascending: false }).limit(5)),
        soft(supabase.from("committees").select("id, name, members")),
      ]).then(([votes, bills, committees]) => put({ doing: doingFromRows({ mp, votes: votes?.data, bills: stillListed(bills?.data), committees: committees?.data }) }));
      soft(supabase.from("financial_interests").select("category, donor_name, value_amount, date_registered, source_url").eq("politician_id", mp.id)).then(async (res) => put({ interests: res?.error ? null : res?.data ? await markEntries(uniqueEntries(res.data)) : null }));
    } else put({ doing: null, interests: null });
    return () => { alive = false; };
  }, [r, council, county, mp]);
  return x;
}

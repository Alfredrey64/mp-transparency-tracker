/** @jsxImportSource react */
import { useMemo } from "react";
import { CardShell } from "./MpCards";
import FoldList from "./FoldList";
import TripDetail from "./story/TripDetail";
import { useDataFile } from "../lib/useDataFile";
import { useMpFaces } from "../lib/memberLookup";
import { ministerialTravel, ministersInterests } from "../lib/dataFiles";
import { tripsFrom, tripsOf, fellowTravellers, nameKey, poundsExact, tripDates, span } from "../lib/tripsView";
import { dayParts, shortDepartment } from "../lib/meetingsView";

// "Trips abroad" on a minister's profile (an MP or a peer): each trip they reported to their department, with the reason in plain words, how they travelled and who else was there. Nothing is drawn
// for anyone with no trip in the returns. A peer is matched only when no other minister shares their short name ("Baroness Smith" is three people), since a wrong match is worse than none.
export default function MinisterTripsBox({ name }) {
  const { data } = useDataFile(ministerialTravel);
  const { data: ministers } = useDataFile(ministersInterests);
  const all = useMemo(() => (data ? tripsFrom(data) : []), [data]);
  const peer = /^(lord|baroness|lady)\b/i.test(String(name).trim().replace(/^(rt hon\.? )/i, ""));
  const shared = peer && ministers ? ministers.ministers.filter((m) => nameKey(m.name) === nameKey(name)).length > 1 : false;
  const rows = useMemo(() => (shared ? [] : tripsOf(all, name)).map((trip) => ({ trip, others: fellowTravellers(trip, all) })), [all, name, shared]);
  const names = useMemo(() => [...new Set(rows.flatMap((r) => [r.trip.minister, ...r.others.map((o) => o.minister)]))], [rows]);
  const found = useMpFaces(names);
  if (!data || !rows.length) return null;
  const total = rows.reduce((n, r) => n + r.trip.cost, 0);
  const period = span(data);
  return (
    <CardShell title="Trips abroad">
      <p className="mtb-intro">
        <b>{rows.length} {rows.length === 1 ? "trip" : "trips"} abroad</b> in the returns their {rows.length === 1 ? "department has" : "departments have"} published, costing <b>{poundsExact(total)}</b> in all. The returns cover {period.text}.
        Each says where they went, why, how and what it cost; the explanations in plain words are ours.
      </p>
      <FoldList as="ul" count={3} noun="trips" style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 18 }}>
        {rows.map(({ trip, others }) => {
          const { day } = dayParts(trip.start);
          const month = new Date(trip.start).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
          return (
            <li key={trip.id} className="mtb-trip">
              <div className="mtb-head">
                <time className="mtb-day" dateTime={trip.start}>{day}<small>{month}</small></time>
                <div>
                  <h3>{trip.where}</h3>
                  <p>{shortDepartment(trip.department)}. {tripDates(trip.start, trip.end)}.</p>
                </div>
                <span className="mtb-cost">{poundsExact(trip.cost)}</span>
              </div>
              <TripDetail trip={trip} others={others} found={found} />
              <a className="mtb-src" href={trip.url} target="_blank" rel="noreferrer">Read the official return<span className="sr-only"> (opens in a new tab)</span></a>
            </li>
          );
        })}
      </FoldList>
      <p className="mtb-links"><a href="#/ministerialMeetings">Every minister's trips and meetings</a></p>
    </CardShell>
  );
}

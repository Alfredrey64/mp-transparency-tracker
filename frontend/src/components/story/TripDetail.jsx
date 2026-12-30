/** @jsxImportSource react */
import { useState } from "react";
import "../../tripdetail.css";
import FaceImg from "../FaceImg";
import { portraitUrl } from "../../lib/portrait";
import { partyColour } from "../../lib/format";
import { shortDepartment } from "../../lib/meetingsView";
import { howPlain, termsIn, eventNotes } from "../../lib/tripsView";

const count = (n) => n.toLocaleString("en-GB");
const initialsOf = (name) => String(name).replace(/^(The )?(Rt Hon |Dr |Lord |Baroness |Lady |Sir |Dame )+/i, "").replace(/ of .*$/, "").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

// One person who went: their sharpest picture (their initials where there is none, as for most peers), their name as a link to their profile when they are an MP the site holds, and their department.
function Person({ name, department, found }) {
  const hit = found?.[name];
  const [bad, setBad] = useState(false);
  const colour = partyColour(hit?.colour, "#9AA3B5");
  return (
    <li className="tdet-person">
      <span className="tdet-face" aria-hidden="true" style={{ "--pc": colour }}>
        {hit?.photo && !bad ? <FaceImg src={portraitUrl(hit.photo)} size={56} loading="lazy" onError={() => setBad(true)} /> : initialsOf(name)}
      </span>
      <span>
        <b>{hit?.id ? <a href={`#/mp/${hit.id}`}>{name}</a> : name}</b>
        <small>{shortDepartment(department)}</small>
      </span>
    </li>
  );
}

// The three plain-English answers for a trip: why, how and who. `others` is fellowTravellers(trip, all); `found` is what useMpFaces returned for every name shown.
export default function TripDetail({ trip, others, found }) {
  const terms = termsIn(trip.why);
  const notes = eventNotes(trip.why);
  return (
    <dl className="tdet">
      <div className="tdet-why">
        <dt>Why they went</dt>
        <dd>
          <p>{trip.why ? trip.why : "The return gives no reason."}</p>
          {notes.map((n) => <p key={n} className="tdet-says">{n}</p>)}
          {terms.length > 0 && <p className="tdet-terms">{terms.map(([k, v]) => <span key={k}><b>{k}</b> means {v}</span>)}</p>}
          <p className="tdet-note">{notes.length || terms.length ? "The first line is the department's own words in its return. The explanations are ours." : "These are the department's own words in its return."}</p>
        </dd>
      </div>
      <div className="tdet-how">
        <dt>How they got there</dt>
        <dd>
          <p>{howPlain(trip)}</p>
        </dd>
      </div>
      <div className="tdet-who">
        <dt>Who went</dt>
        <dd>
          <ul className="tdet-people">
            <Person name={trip.minister} department={trip.department} found={found} />
            {others.map((o) => <Person key={o.minister} name={o.minister} department={o.department} found={found} />)}
          </ul>
          <p>
            {others.length > 0
              ? "The others are ministers whose own returns give the same place on the same days. The returns do not say who travelled together."
              : "No other minister's return gives this place on these days."}
            {trip.officials > 0 && ` ${count(trip.officials)} ${trip.officials === 1 ? "official" : "officials"} went too.`}
            {trip.spouse && " A spouse or partner travelled at public expense."}
          </p>
        </dd>
      </div>
    </dl>
  );
}

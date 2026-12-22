/** @jsxImportSource react */
import { useState } from "react";

// The ways into the House of Lords, one at a time, as a line of stations.
const ROUTES = [
  {
    key: "party",
    label: "Put forward by a party",
    steps: [
      ["A leader names someone", "The leader of each party can nominate people to sit for that party."],
      ["A commission checks them", "The House of Lords Appointments Commission vets the name for propriety. It can only advise."],
      ["The Prime Minister decides", "The Prime Minister decides which names go to the King."],
      ["The King appoints", "The new peer takes a seat for life, for that party."],
    ],
  },
  {
    key: "none",
    label: "Chosen without a party",
    steps: [
      ["The commission picks", "The Appointments Commission recommends people to sit as non-party-political life peers."],
      ["The Prime Minister advises", "The King makes appointments on the Prime Minister’s advice."],
      ["The King appoints", "The new peer takes a seat for life, without a party."],
    ],
  },
  {
    key: "bishop",
    label: "As a bishop",
    steps: [
      ["A senior post in the Church", "Some senior Church of England bishops have seats in the Lords."],
      ["A seat while in office", "They sit for as long as they hold the office, not for life."],
    ],
  },
];

export default function PeerRoutes() {
  const [at, setAt] = useState(ROUTES[0].key);
  const route = ROUTES.find((r) => r.key === at) ?? ROUTES[0];
  return (
    <div className="hn-routes">
      <div className="hn-views" role="group" aria-label="Which way in">
        {ROUTES.map((r) => <button key={r.key} type="button" aria-pressed={r.key === at} onClick={() => setAt(r.key)}>{r.label}</button>)}
      </div>
      <ol className="hn-line" key={route.key} style={{ "--n": route.steps.length }}>
        {route.steps.map(([title, text], i) => (
          <li key={title} style={{ "--i": i }}>
            <span aria-hidden="true">{i + 1}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
      <p className="hn-aside">An outgoing Prime Minister can also put forward a resignation honours list, by convention, which often includes peerages.</p>
    </div>
  );
}

/** @jsxImportSource react */
import { useState } from "react";
import Unfold from "./Unfold";
import { arrange } from "../lib/registerLineParts";
import "../entrydetail.css";

// The register's details for one entry, as labelled rows. A long set opens in place, so a list of many entries stays readable.
const SHOWN = 4;

function Facts({ facts }) {
  return (
    <dl className="rl-facts">
      {facts.map((fact) => (
        <div key={fact.key} className="rl-row">
          <dt>{fact.label}</dt>
          <dd>{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function RegisterLines({ lines }) {
  const [open, setOpen] = useState(false);
  const { under, facts, notes } = arrange(lines);
  const fits = facts.length <= SHOWN + 1;
  return (
    <div className="rl">
      {under && <p className="rl-under"><span>Paid under</span> {under}</p>}
      {(facts.length > 0 || notes.length > 0) && (
        <div className="rl-panel">
          {facts.length > 0 && <Facts facts={fits ? facts : facts.slice(0, SHOWN)} />}
          {!fits && <Unfold open={open}><Facts facts={facts.slice(SHOWN)} /></Unfold>}
          {notes.length > 0 && <ul className="rl-notes">{notes.map((note) => <li key={note}>{note}</li>)}</ul>}
          {!fits && (
            <button type="button" className="rl-more" aria-expanded={open} onClick={() => setOpen((v) => !v)}>{open ? "Show fewer details" : `Show ${facts.length - SHOWN} more details`}</button>
          )}
        </div>
      )}
    </div>
  );
}

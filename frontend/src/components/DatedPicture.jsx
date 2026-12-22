import { useState } from "react";
import latest from "../data/latestBudget.json";
import { datedState } from "../lib/dated";
import "../dated.css";

const longDate = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// Wraps anything drawn or typed for one particular Budget. While that Budget is the newest, the children are shown as they are. Once the daily refresh finds a newer one,
// they are folded away behind a button under a plain notice, with a link to the new one, so nothing out of date is ever shown as current. Once their year has ended they
// stay on show with a line saying so.
export default function DatedPicture({ shown, name, ends = null, endedSay, children }) {
  const [open, setOpen] = useState(false);
  const { newer, ended } = datedState({ shown, ends, latest, today: new Date().toISOString().slice(0, 10) });
  if (newer) {
    return (
      <div className="dp">
        <div className="dp-note" role="note">
          <p><b>There is a newer one: {newer.name}, published on {longDate(newer.date)}.</b> What follows was drawn for {name} ({longDate(shown)}), and some of it may since have been changed or replaced.</p>
          <p className="dp-row">
            <a href={newer.url} target="_blank" rel="noopener noreferrer">Read {newer.name} on GOV.UK</a>
            <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}>{open ? `Hide ${name}` : `Show ${name} as it was`}</button>
          </p>
        </div>
        {open && children}
      </div>
    );
  }
  return (
    <div className="dp">
      {ended && <p className="dp-note" role="note">{endedSay}</p>}
      {children}
    </div>
  );
}

import "../../reportyears.css";

// Reports published each year, stacked by what came of them. Each year is a button down to that year's reports: it is a jump, not a choice, so no year stays marked afterwards.
// The whole column takes the press, but only the figure, bar and year inside it light up.
const KINDS = [
  { key: "suspension", label: "Suspension recommended", colour: "#A8433A", is: (o) => o === "suspension" },
  { key: "other", label: "Another penalty or breach", colour: "#C7862B", is: (o) => ["apology", "pass-revoked", "censured", "no-sanction-possible"].includes(o) },
  { key: "cleared", label: "No penalty", colour: "#4C7A6B", is: (o) => o === "no-action" || o === "no-breach" },
  { key: "none", label: "No summary yet", colour: "#98A2B8", is: (o) => o === "none" },
];

export default function ReportYears({ reports, outcomeOf, onPick }) {
  const years = new Map();
  for (const r of reports) {
    const year = (r.publication_date ?? "").slice(0, 4);
    if (!year) continue;
    if (!years.has(year)) years.set(year, []);
    years.get(year).push(outcomeOf(r));
  }
  const list = [...years.entries()].sort(([a], [b]) => a.localeCompare(b));
  const top = Math.max(...list.map(([, o]) => o.length), 1);
  const shown = KINDS.filter((k) => list.some(([, o]) => o.some(k.is)));
  return (
    <div className="ry">
      <ol className="ry-cols" aria-label="Number of standards reports published each year">
        {list.map(([year, outcomes], i) => (
          <li key={year}>
            <button type="button" onClick={() => onPick(year)} style={{ "--i": i, "--h": outcomes.length / top }}
              aria-label={`${year}: ${outcomes.length} ${outcomes.length === 1 ? "report" : "reports"}. ${shown.map((k) => [outcomes.filter(k.is).length, k.label]).filter(([n]) => n).map(([n, l]) => `${n} ${l.toLowerCase()}`).join(", ")}. Show them.`}>
              <span className="ry-in">
                <span className="ry-n">{outcomes.length}</span>
                <span className="ry-bar">
                  {shown.map((k) => { const n = outcomes.filter(k.is).length; return n ? <i key={k.key} style={{ flexGrow: n, background: k.colour }} /> : null; })}
                </span>
                <span className="ry-year">{year}</span>
                <span className="ry-year ry-short">’{year.slice(2)}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <ul className="ry-key">
        {shown.map((k) => <li key={k.key}><i style={{ background: k.colour }} aria-hidden="true" />{k.label}</li>)}
      </ul>
      <p className="ry-hint">Press a year to jump to its reports.</p>
    </div>
  );
}

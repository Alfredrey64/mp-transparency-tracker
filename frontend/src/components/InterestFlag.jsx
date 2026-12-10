import { useState } from "react";
import "../votes.css";

// The box on a vote where what the member declares sits in the same policy area as the bill (see lib/interestFlags.js for how, and what it does not mean). It is meant to be read at a
// glance: what the bill would do in plain English, then what the member declares in that area, so a reader can judge whether it matters. Always open, nothing to press except "show all".
const KIND_ORDER = ["shares", "work", "donation", "gift", "property", "other"];
const KIND_LABEL = { shares: "Shares", work: "Paid work or a role", donation: "Donations", gift: "Gifts, hospitality or trips", property: "Land or property", other: "Other register entries" };
const CHIPS = 6;
const SHORT = 64;

const plural = (n, one, many) => (n === 1 ? one : many);

function Group({ kind, items }) {
  const [all, setAll] = useState(false);
  const names = items.filter((r) => r.source.length <= SHORT);
  const lines = items.filter((r) => r.source.length > SHORT);
  const shown = all ? names : names.slice(0, CHIPS);
  return (
    <div className="vf-group">
      <h5>{KIND_LABEL[kind]} <span>{items.length}</span></h5>
      {names.length > 0 && (
        <ul className="vf-chips">
          {shown.map((r, i) => <li key={i} title={r.industry}>{r.source}</li>)}
          {names.length > CHIPS && <li className="vf-morechip"><button type="button" aria-expanded={all} onClick={() => setAll((v) => !v)}>{all ? "Show fewer" : `+${names.length - CHIPS} more`}</button></li>}
        </ul>
      )}
      {lines.length > 0 && <ul className="vf-lines">{lines.map((r, i) => <li key={i}>{r.source}</li>)}</ul>}
    </div>
  );
}

export function InterestFlag({ reasons, area, summary = null, who = "This member" }) {
  if (!reasons.length) return null;
  const groups = KIND_ORDER.map((kind) => [kind, reasons.filter((r) => r.kind === kind)]).filter(([, items]) => items.length);
  const industries = [...new Set(reasons.map((r) => r.industry))];
  return (
    <aside className="vf-flag" aria-label={`Declared interest in ${area}`}>
      <header className="vf-top">
        <span className="vf-mark" aria-hidden="true">!</span>
        <div>
          <b>{who} declares {reasons.length} {plural(reasons.length, "entry", "entries")} in the same area as this bill</b>
          <small>Policy area: {area}{industries.length ? ` · ${industries.slice(0, 3).join(", ")}` : ""}</small>
        </div>
      </header>
      {summary && <p className="vf-what"><span>What the bill would do</span>{summary}</p>}
      <div className="vf-groups">{groups.map(([kind, items]) => <Group key={kind} kind={kind} items={items} />)}</div>
      <p className="vf-note">An overlap between the bill's policy area and what the register lists, not a finding that the vote was influenced. Shares and paid roles are a stake in the business; gifts, trips and property are a weaker link. The industry is worked out from the register's wording and can be wrong, and the register shows what is declared now.</p>
    </aside>
  );
}

// A line above the list of bills: how many of them are in an area the member declares something about, and which areas.
export function InterestSummary({ flagged, total, areas, who = "this member" }) {
  if (!flagged) return null;
  return (
    <div className="vf-summary" role="note">
      <span className="vf-mark" aria-hidden="true">!</span>
      <p>
        <b>{flagged} of the {total} bills below</b> are in an area where {who} declares an interest ({areas.join(", ")}). Each is marked on its card.
        <small>It shows an overlap with the register, not that a vote was influenced. Press a mark to see the entries.</small>
      </p>
    </div>
  );
}

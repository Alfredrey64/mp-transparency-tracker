import { useState } from "react";
import Unfold from "./Unfold";
import "../votes.css";

// The marker on a vote where what the member declares touches the bill's subject (see lib/interestFlags.js for how, and what it does not mean).
const KIND_ORDER = ["shares", "work", "donation", "gift", "property", "other"];
const KIND_LABEL = { shares: "Shares", work: "Paid work or a role", donation: "Donation", gift: "Gift, hospitality or trip", property: "Land or property", other: "Other register entry" };

const SHOWN = 6;
const WHAT = "This is an overlap between the bill's policy area and what the register shows, not a finding that the vote was influenced or that any rule was broken. Which industry an entry belongs to is worked out from the register's wording and can be wrong. Members declare interests so the public can see them, and most vote with their party whatever they own. The register shows what is declared now, so an entry may have been made after this vote.";

export function InterestFlag({ reasons, area, who = "This member" }) {
  const [open, setOpen] = useState(false);
  if (!reasons.length) return null;
  const sorted = [...reasons].sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind));
  return (
    <div className="vf-flag" data-open={open || undefined}>
      <button type="button" className="vf-head" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="vf-mark" aria-hidden="true">!</span>
        <span className="vf-text">
          <b>Declares an interest in this area</b>
          <small>{reasons.length === 1 ? "1 register entry is" : `${reasons.length} register entries are`} in the same policy area as this bill ({area})</small>
        </span>
        <span className="vf-more">{open ? "Hide" : "Show"}</span>
      </button>
      <Unfold open={open}>
        <div className="vf-body">
          <ul>
            {sorted.slice(0, SHOWN).map((r, i) => (
              <li key={i}>
                <span className="vf-kind">{KIND_LABEL[r.kind]}</span>
                <span className="vf-line">{r.line}</span>
                <span className="vf-ind">{r.industry}</span>
              </li>
            ))}
          </ul>
          {sorted.length > SHOWN && <p className="vf-rest">and {sorted.length - SHOWN} more entries in the same area.</p>}
          <p>{who} declares these entries on the register. {WHAT}</p>
        </div>
      </Unfold>
    </div>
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

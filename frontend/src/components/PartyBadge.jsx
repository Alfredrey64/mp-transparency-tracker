// "Voted in line with party" or, in red, "Voted against party". Its own file so the eagerly loaded MP cards can pull it in lazily.
import { voteBadge } from "../lib/partyBadge";
import "../votes.css";

const MARK = { with: "✓", against: "✕", none: "–" };

export default function PartyBadge({ vote, party }) {
  const badge = voteBadge(vote, party);
  if (!badge) return null;
  return (
    <span className={`vt-badge vt-b-${badge.tone}`}>
      <i aria-hidden="true">{MARK[badge.tone]}</i>
      {badge.text}
    </span>
  );
}

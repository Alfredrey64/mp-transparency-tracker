// "Voted in line with party" or, in red, "Voted against party". Its own file so the eagerly loaded MP cards can pull it in lazily.
import Mark from "./Mark";
import { voteBadge } from "../lib/partyBadge";
import "../votes.css";

const MARK = { with: "yes", against: "no", none: "none" };

export default function PartyBadge({ vote, party }) {
  const badge = voteBadge(vote, party);
  if (!badge) return null;
  return (
    <span className={`vt-badge vt-b-${badge.tone}`}>
      <i aria-hidden="true"><Mark kind={MARK[badge.tone]} size={10} /></i>
      {badge.text}
    </span>
  );
}

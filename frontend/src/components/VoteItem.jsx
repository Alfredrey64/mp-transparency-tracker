// One MP's vote, said plainly: For or Against, what that was for or against, who proposed it and whether it passed. The official title and the
// kind of vote are one tap away. Shared by the Votes and Manifesto tabs.
import { useState } from "react";
import { commonsLine, kindNote, outcome } from "../lib/voteLines";
import { formatDate } from "../lib/format";
import Unfold from "./Unfold";
import VoteExplained from "./VoteExplained";
import PartyBadge from "./PartyBadge";
import { voteBadge } from "../lib/partyBadge";
import "../votes.css";

export function ForAgainst({ aye }) {
  return <span className={`vt-way ${aye ? "vt-for" : "vt-against"}`}>{aye ? "For" : "Against"}</span>;
}

// `party` is the MP's party name; without it no comparison is shown.
export default function VoteItem({ vote, party = null }) {
  const [open, setOpen] = useState(false);
  const { line, by, vague } = commonsLine(vote);
  const result = outcome(vote.aye_count, vote.no_count);
  return (
    <div className="vt-item">
      <ForAgainst aye={vote.voted_aye} />
      <div className="vt-body">
        {party && <PartyBadge vote={vote} party={party} />}
        <p className="vt-line">{line}</p>
        <p className="vt-meta">
          {by && <span>Proposed by {by.charAt(0) === "A" ? `a${by.slice(1)}` : by.replace(/^The /, "the ")}</span>}
          {result && <span>{result}</span>}
          {vote.date && <span>{formatDate(vote.date)}</span>}
        </p>
        {vague && <p className="vt-vague">Parliament has not published a short account of what this one would change.</p>}
        <p className="vt-foot">
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}>{open ? "Less" : "What this means"}</button>
        </p>
        <Unfold open={open}>
          <div className="vt-more">
            {open && <VoteExplained house="Commons" id={vote.division_id} />}
            <p>{kindNote(vote.title)}</p>
            {party && voteBadge(vote, party)?.text === "No clear party side" && (
              <p>No clear party side: their party was split, most of its MPs did not vote, or too few voted to tell.</p>
            )}
            <p>
              Official title: {vote.title}
              {vote.source_url && <> <a href={vote.source_url} target="_blank" rel="noreferrer">Parliament’s record ↗</a></>}
            </p>
          </div>
        </Unfold>
      </div>
    </div>
  );
}

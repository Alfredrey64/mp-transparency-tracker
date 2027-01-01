/** @jsxImportSource react */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GENERAL_ELECTIONS } from "../lib/careerClimb";
import { HISTORY_YEARS, isoDay, partyOn, resultFor } from "../lib/careerElections";
import { useDialog } from "../lib/useDialog";
import { useExit } from "../lib/useExit";
import CloseX from "./CloseX";
import "../moneypop.css";
import "../career.css";

const longDay = (t) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const count = (n) => Math.round(n).toLocaleString("en-GB");
const pc = (n) => `${n.toFixed(1)}%`;
const GENERAL = new Set(GENERAL_ELECTIONS);
const same = (a, b) => String(a).toLowerCase().replace(/\(co-?op\)|[^a-z]/g, "") === String(b).toLowerCase().replace(/\(co-?op\)|[^a-z]/g, "");

// The saved results, fetched only when a box is opened: the older general elections, and the latest vote in each seat.
function useResults(votes) {
  const [data, setData] = useState(null);
  useEffect(() => {
    let live = true;
    const older = votes.some((v) => HISTORY_YEARS.includes(new Date(v.at).getFullYear()));
    const newer = votes.some((v) => v.at >= Date.UTC(2020, 0, 1));
    Promise.all([
      older ? import("../data/electionHistory.json").then((m) => m.default) : null,
      newer ? import("../data/constituencies.json").then((m) => m.default.constituencies) : null,
    ]).then(([history, current]) => live && setData({ history, current }))
      .catch(() => live && setData({ history: null, current: null }));
    return () => { live = false; };
  }, [votes]);
  return data;
}

// One election they stood in: what happened, then the vote as bars.
function Vote({ vote, data, party, memberId }) {
  const day = isoDay(vote.at);
  const general = GENERAL.has(day);
  const result = data && resultFor({ seat: vote.seat, day, won: vote.won, party }, data);
  const mine = result && party ? result.rows.findIndex((r) => same(r.party, party)) : -1;
  const first = result?.rows[0];
  const shown = result ? result.rows.filter((r, i) => i < 4 || i === mine) : [];
  return (
    <section className="ep" data-won={vote.won ? "1" : "0"}>
      <h3><span className="ep-badge">{vote.won ? "Won" : "Lost"}</span>{general ? "General election" : "By-election"}, {longDay(vote.at)}</h3>
      {!general && <p className="ep-note">A vote in this one seat only, held between general elections.</p>}
      {!data && <p className="ep-note">Fetching the result…</p>}
      {data && !result && (
        <p className="ep-note">
          {general ? "This site holds general election vote counts from 2010 only." : "This site does not hold the vote count for this by-election."}{" "}
          {memberId && <a href={`https://members.parliament.uk/member/${memberId}/career`} target="_blank" rel="noreferrer">Their record on Parliament’s website<span className="sr-only"> (opens in a new tab)</span></a>}
        </p>
      )}
      {result && (
        <>
          <p className="ep-say">
            {vote.won
              ? <>Won with <b>{count(first.votes)} votes</b>, {count(result.majority)} more than the candidate in second place.</>
              : <>{first.name ? `${first.name} (${first.party})` : `The ${first.party} candidate`} won, with <b>{count(first.votes)} votes</b>.{mine > 0 && ` Their own party finished ${mine === 1 ? "second" : mine === 2 ? "third" : `in place ${mine + 1}`}.`}</>}
          </p>
          <ul className="ep-bars">
            {shown.map((r) => {
              const theirs = mine > -1 && r === result.rows[mine];
              return (
                <li key={`${r.party}-${r.votes}`} data-theirs={theirs ? "1" : "0"} style={{ "--p": r.colour ?? "#7A859C" }}>
                  <span className="ep-who"><b>{r.name ?? r.party}</b>{r.name && <i>{r.party}</i>}{theirs && <em>{vote.won ? "This MP" : "Their party"}</em>}</span>
                  <span className="ep-num">{pc(r.share)}<i>{count(r.votes)}</i></span>
                  <span className="ep-track" aria-hidden="true"><i style={{ width: `${Math.max(1, r.share)}%` }} /></span>
                </li>
              );
            })}
          </ul>
          <p className="ep-note">{result.turnout ? `${pc(result.turnout)} of registered voters took part. ` : ""}Vote counts from {result.source}.</p>
        </>
      )}
    </section>
  );
}

// Opened from a tick on the career chart, or from a seat in the lists under it.
export default function ElectionPopup({ title, votes, parties, person, memberId, onClose, returnFocusRef }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const [closing, close] = useExit(onClose);
  useDialog({ open: true, onClose: close, panelRef, returnFocusRef, initialFocusRef: closeRef });
  const data = useResults(votes);

  return createPortal(
    <div className="mp-layer" data-closing={closing || undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div ref={panelRef} className="mp-box" role="dialog" aria-modal="true" aria-labelledby="ep-h" tabIndex={-1} style={{ "--c": "#1E4FB8" }}>
        <header className="mp-top">
          <div>
            <p className="mp-side">{votes.length === 1 ? "Election result" : "Election results"}</p>
            <h2 id="ep-h">{title}</h2>
            <p className="mp-side" style={{ margin: "8px 0 0" }}>{person}</p>
          </div>
          <button ref={closeRef} type="button" className="mp-x" aria-label="Close" onClick={close}><CloseX size={16} /></button>
        </header>
        <div className="mp-body">
          {[...votes].reverse().map((v) => <Vote key={`${v.at}-${v.won}`} vote={v} data={data} party={partyOn(parties, isoDay(v.at))} memberId={memberId} />)}
        </div>
      </div>
    </div>,
    document.body,
  );
}

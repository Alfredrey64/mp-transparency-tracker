/** @jsxImportSource react */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GENERAL_ELECTIONS } from "../lib/careerClimb";
import { HISTORY_YEARS, isoDay, memberFor, partyOn, resultFor } from "../lib/careerElections";
import { useMpFaces } from "../lib/memberLookup";
import { plainName } from "../lib/plainName";
import { useDialog } from "../lib/useDialog";
import { useExit } from "../lib/useExit";
import CloseX from "./CloseX";
import FaceImg from "./FaceImg";
import "../moneypop.css";
import "../career.css";

const longDay = (t) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const count = (n) => Math.round(n).toLocaleString("en-GB");
const pc = (n) => `${n.toFixed(1)}%`;
const GENERAL = new Set(GENERAL_ELECTIONS);
const same = (a, b) => String(a).toLowerCase().replace(/\(co-?op\)|[^a-z]/g, "") === String(b).toLowerCase().replace(/\(co-?op\)|[^a-z]/g, "");

const NAMES = import.meta.glob("../data/electionNames/*.json", { import: "default" });
const thumb = (id) => `https://members-api.parliament.uk/api/Members/${id}/Thumbnail`;
const letters = (name) => String(name).split(/\s+/).filter((w) => /^\p{Lu}/u.test(w)).filter((w, i, all) => i === 0 || i === all.length - 1).map((w) => w[0]).join("");

// The saved results, fetched only when a box is opened: the older general elections with their candidates' names, the latest vote in each seat, and the former MPs
// (so a candidate who has sat as an MP gets their photograph).
function useResults(votes) {
  const [data, setData] = useState(null);
  useEffect(() => {
    let live = true;
    const years = [...new Set(votes.map((v) => new Date(v.at).getFullYear()).filter((y) => HISTORY_YEARS.includes(y)))];
    const newer = votes.some((v) => v.at >= Date.UTC(2020, 0, 1));
    const between = votes.some((v) => !GENERAL.has(isoDay(v.at)));
    const soft = (p) => p.catch(() => null);
    Promise.all([
      years.length ? soft(import("../data/electionHistory.json").then((m) => m.default)) : null,
      newer ? soft(import("../data/constituencies.json").then((m) => m.default.constituencies)) : null,
      soft(Promise.all(years.map((y) => NAMES[`../data/electionNames/${y}.json`]?.().then((n) => [y, n]))).then((all) => Object.fromEntries(all.filter(Boolean)))),
      soft(import("../data/constituencyHistory.json").then((m) => Object.entries(m.default.bySeat).flatMap(([seat, list]) => list.map((x) => ({ ...x, seat }))))),
      between ? soft(import("../data/byElectionResults.json").then((m) => m.default.results)) : null,
    ]).then(([history, current, names, former, byElections]) => live && setData({ history, current, names, byElections, former: former ?? [] }));
    return () => { live = false; };
  }, [votes]);
  return data;
}

// A candidate's picture: their official photograph if they have sat as an MP, otherwise their initials in their party's colour.
function Face({ name, src }) {
  const [broken, setBroken] = useState(null);
  return (
    <span className="ep-face" aria-hidden="true">
      {src && broken !== src ? <FaceImg src={src} size={44} width="44" height="44" onError={() => setBroken(src)} /> : <b>{letters(name)}</b>}
    </span>
  );
}

// One election they stood in: what happened, then the vote, candidate by candidate.
function Vote({ vote, data, party, person, memberId, photo }) {
  const day = isoDay(vote.at);
  const general = GENERAL.has(day);
  const result = data && resultFor({ seat: vote.seat, day, won: vote.won, party }, data);
  // their own line: by name where it is held, by party for a seat they won
  const byName = result ? result.rows.findIndex((r) => r.name && plainName(r.name) === plainName(person)) : -1;
  const mine = byName > -1 ? byName : result && party && vote.won ? result.rows.findIndex((r) => same(r.party, party)) : -1;
  const first = result?.rows[0];
  const shown = result ? result.rows.filter((r, i) => i < 4 || i === mine) : [];
  // the other candidates: MPs sitting now are looked up by name, former ones in the saved list
  const others = shown.filter((r) => r.name && r !== result.rows[mine]).map((r) => r.name);
  const sitting = useMpFaces(others);
  const face = (r) => {
    if (r === result.rows[mine]) return photo;
    if (!r.name) return null;
    const now = sitting[r.name];
    if (now?.photo && same(now.colour?.replace("#", ""), r.colour?.replace("#", ""))) return now.photo;
    const id = memberFor({ name: r.name, party: r.party, colour: r.colour, seat: vote.seat }, data.former);
    return id ? thumb(id) : null;
  };
  return (
    <section className="ep" data-won={vote.won ? "1" : "0"}>
      <h3><span className="ep-badge">{vote.won ? "Won" : "Lost"}</span>{general ? "General election" : "By-election"}, {longDay(vote.at)}</h3>
      {!general && <p className="ep-note">A vote in this one seat only, held between general elections.</p>}
      {!data && <p className="ep-note">Fetching the result…</p>}
      {data && !result && (
        <p className="ep-note">
          {general ? "This site holds general election vote counts from 2010 only." : day < "2010" ? "This site holds by-election vote counts from 2010 only." : "This site does not hold the vote count for this by-election."}{" "}
          {memberId && <a href={`https://members.parliament.uk/member/${memberId}/career`} target="_blank" rel="noreferrer">Their record on Parliament’s website<span className="sr-only"> (opens in a new tab)</span></a>}
        </p>
      )}
      {result && (
        <>
          <p className="ep-say">
            {vote.won
              ? <>Won with <b>{count(first.votes)} votes</b>, {count(result.majority)} more than the candidate in second place.</>
              : <>{first.name ? `${first.name} (${first.party})` : `The ${first.party} candidate`} won, with <b>{count(first.votes)} votes</b>.{mine > 0 && ` ${byName > -1 ? "This MP" : "Their party"} finished ${mine === 1 ? "second" : mine === 2 ? "third" : `in place ${mine + 1}`}.`}</>}
          </p>
          <ul className="ep-bars">
            {shown.map((r) => {
              const theirs = mine > -1 && r === result.rows[mine];
              return (
                <li key={`${r.party}-${r.votes}`} data-theirs={theirs ? "1" : "0"} style={{ "--p": r.colour ?? "#7A859C" }}>
                  <Face name={r.name ?? r.party} src={face(r)} />
                  <span className="ep-who"><b>{r.name ?? r.party}</b><span>{r.name && <i>{r.party}</i>}{theirs && <em>This MP</em>}</span></span>
                  <span className="ep-num"><b>{r.share.toFixed(1)}<small>%</small></b><i>{count(r.votes)} votes</i></span>
                  <span className="ep-track" aria-hidden="true"><i style={{ width: `${Math.max(1, r.share)}%` }} /></span>
                </li>
              );
            })}
          </ul>
          <p className="ep-note">{result.turnout ? `${pc(result.turnout)} of registered voters took part. ` : ""}Vote counts from {result.source}. Photographs from UK Parliament, for those who have sat as MPs.</p>
        </>
      )}
    </section>
  );
}

// Opened from a tick on the career chart, or from a seat in the lists under it.
export default function ElectionPopup({ title, votes, parties, person, memberId, photo, onClose, returnFocusRef }) {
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
          {[...votes].reverse().map((v) => <Vote key={`${v.at}-${v.won}`} vote={v} data={data} party={partyOn(parties, isoDay(v.at))} person={person} memberId={memberId} photo={photo} />)}
        </div>
      </div>
    </div>,
    document.body,
  );
}

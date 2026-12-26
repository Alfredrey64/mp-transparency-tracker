import { useMemo, useState } from "react";
import VoteHistory from "./VoteHistory";
import VoteItem from "./VoteItem";
import CategoryIcon from "./CategoryIcon";
import { indexVotes, matches, subjects, tally, topicsIn } from "../lib/voteSearch";
import { formatDate } from "../lib/format";
import "../votefinder.css";

const month = (iso) => new Date(`${iso.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
const plural = (n) => `${n} ${n === 1 ? "vote" : "votes"}`;

// Every vote as one stroke, oldest on the left: up for, down against. Run a pointer or finger along it to read them.
function Ribbon({ rows, hit, party }) {
  const [at, setAt] = useState(null);
  const [held, setHeld] = useState(null);
  const ordered = useMemo(() => [...rows].reverse(), [rows]);
  const index = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    return Math.min(ordered.length - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * ordered.length)));
  };
  const months = ordered.flatMap((r, i) => (i === 0 || month(r.vote.date) !== month(ordered[i - 1].vote.date) ? [{ i, name: month(r.vote.date) }] : []));
  const shown = ordered[at ?? held ?? -1];
  const open = ordered[held ?? -1];
  return (
    <div className="vf-ribbon">
      <div className="vf-key" aria-hidden="true"><span data-way="for">For</span><span data-way="against">Against</span></div>
      <div className="vf-strip" aria-hidden="true" onPointerMove={(e) => setAt(index(e))} onPointerLeave={() => setAt(null)} onPointerDown={(e) => { const i = index(e); setHeld((h) => (h === i ? null : i)); setAt(i); }}>
        {ordered.map((r, i) => <i key={r.vote.id} data-way={r.vote.voted_aye ? "for" : "against"} data-off={hit.has(r.vote.id) ? undefined : "1"} data-at={i === (at ?? held) ? "1" : undefined} style={{ "--i": i }} />)}
      </div>
      <div className="vf-months" aria-hidden="true">
        {months.filter((m, k) => k === 0 || (m.i - months[k - 1].i) / ordered.length > 0.07).map((m) => <span key={m.i} style={{ left: `${(m.i / ordered.length) * 100}%` }}>{m.name}</span>)}
      </div>
      <p className="vf-caption" aria-hidden="true">
        {shown ? <><b data-way={shown.vote.voted_aye ? "for" : "against"}>{shown.vote.voted_aye ? "For" : "Against"}</b> {shown.line} <span>{formatDate(shown.vote.date)}</span></> : "Each stroke is one vote. Run along them, or press one, to read it."}
      </p>
      {open && <div className="vf-open"><VoteItem key={open.vote.id} vote={open.vote} party={party} /></div>}
    </div>
  );
}

function Split({ aye, no }) {
  return (
    <span className="vf-split" aria-hidden="true">
      {aye > 0 && <i data-way="for" style={{ flexGrow: aye }} />}
      {no > 0 && <i data-way="against" style={{ flexGrow: no }} />}
    </span>
  );
}

// `name` is the MP's; `party` their party, or null where comparing with a party means nothing.
export default function VoteFinder({ name, votes, bills, party, areas, withParty }) {
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState(null);
  const rows = useMemo(() => indexVotes(votes, bills), [votes, bills]);
  const list = useMemo(() => subjects(rows), [rows]);
  const topics = useMemo(() => topicsIn(rows), [rows]);
  const found = useMemo(() => rows.filter((r) => matches(r, { query, subject })), [rows, query, subject]);
  const hit = useMemo(() => new Set(found.map((r) => r.vote.id)), [found]);
  const narrowed = Boolean(query.trim() || subject);
  const all = tally(rows);
  const now = tally(found);
  const since = formatDate(votes[votes.length - 1].date);
  const clear = () => { setQuery(""); setSubject(null); };
  return (
    <div className="vf">
      <section className="vf-ask" aria-label="Find a vote">
        <h3><label htmlFor="vf-q">How did {name} vote on&hellip;</label></h3>
        <input id="vf-q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type a subject, or a bill" autoComplete="off" />
        <div className="vf-topics" role="group" aria-label="Common subjects">
          {topics.map((t) => (
            <button key={t.key} type="button" aria-pressed={query.trim().toLowerCase() === t.key.toLowerCase()} onClick={() => { setSubject(null); setQuery((q) => (q.trim().toLowerCase() === t.key.toLowerCase() ? "" : t.key)); }}>{t.key}</button>
          ))}
        </div>
      </section>

      <section className="vf-record" aria-label="The record at a glance">
        <dl className="vf-figures">
          <div data-way="for"><dt>Voted for</dt><dd>{all.aye}</dd></div>
          <div data-way="against"><dt>Voted against</dt><dd>{all.no}</dd></div>
          {withParty && <div><dt>With their party&rsquo;s majority</dt><dd>{withParty.with}<small> of {withParty.of}</small></dd></div>}
        </dl>
        <Ribbon rows={rows} hit={hit} party={party} />
        <p className="vf-since">Votes they took part in since {since}. A vote they missed is not listed.</p>
      </section>

      <div className="vf-subjects" role="group" aria-label="Filter by subject">
        {list.map((s) => (
          <button key={s.label} type="button" aria-pressed={subject === s.label} onClick={() => { setQuery(""); setSubject((x) => (x === s.label ? null : s.label)); }} style={{ "--sc": s.color }}>
            <span className="vf-icon" aria-hidden="true"><CategoryIcon label={s.label} size={20} /></span>
            <span className="vf-name">{s.label}</span>
            <span className="vf-count">{plural(s.total)}</span>
            <Split aye={s.aye} no={s.no} />
            <span className="sr-only">{s.aye} for, {s.no} against</span>
          </button>
        ))}
      </div>

      <p className="vf-found" role="status" data-on={narrowed ? "1" : undefined}>
        {narrowed && (
          <>
            <b>{plural(now.total)}</b> {subject ? `in ${subject}` : `matching “${query.trim()}”`}{now.total > 0 && `: ${now.aye} for, ${now.no} against`}.
            <button type="button" onClick={clear}>Show every vote</button>
          </>
        )}
      </p>
      {found.length > 0 ? (
        <VoteHistory votes={narrowed ? found.map((r) => r.vote) : votes} bills={bills} party={party} areas={areas} />
      ) : (
        <p className="vf-none">Nothing found. Either they did not take part, the vote was before {since}, or Parliament calls it something else: try one word.</p>
      )}
    </div>
  );
}

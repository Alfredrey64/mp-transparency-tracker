/** @jsxImportSource react */
import { useMemo, useState } from "react";
import { useDataFile } from "../lib/useDataFile";
import { lordsAmendments, lordsVotes } from "../lib/dataFiles";
import { COLORS, FONT_BODY, PAGE_PADDING, TEXT_WIDTH } from "../theme";
import { PageHeader } from "./shared";
import { IconLordsVote } from "./icons";
import { useGo } from "./story/useGo";
import CountUp from "./CountUp";
import { LoadFailedNote } from "./LoadFailedNote";
import Loading from "./Loading";
import { supabase } from "../supabaseClient";
import { billLine } from "../lib/billLine";
import { plainPoints } from "../lib/billPlain";
import { lordsLine } from "../lib/voteLines";
import { peerRows, partyUnity, mostDivided, governmentDefeats, filterPeers, longDay, monthlyOutcomes, typicalTurnout, sidesOf, regulars, hexOf, findBill, outcomeOf, featuredVotes, verdictOf, voteExplained } from "../lib/lordsVotesView";
import "../lordsvotes.css";
import { usePhone } from "../lib/usePhone";
import Unfold from "./Unfold";
import { stillListed } from "../lib/billStatus";
import AiNote from "./AiNote";
import { counted } from "../lib/format";

// How peers vote: one vote drawn seat by seat, three plain questions about the last year, the votes worth knowing about, and every peer's record. All of it
// comes from Parliament's Lords Votes API (the last 12 months), turned into data/lordsVotes.json by fetch-lords-votes.js.

const fmt = (n) => Math.round(n).toLocaleString("en-GB");
// The first line of what a vote was on, cut short, so votes on the same bill can be told apart.
const brief = (note) => { const t = note.replace(/\s*The House divided:?\s*$/i, ""); return t.length > 150 ? `${t.slice(0, 147).replace(/\s+\S*$/, "")}...` : t; };
const pct = (x, d = 1) => `${(x * 100).toFixed(d)}%`;
const heading = { fontFamily: "'Figures', 'Newsreader', Georgia, serif", fontSize: 24, fontWeight: 700, color: COLORS.ink, margin: 0 };
const lede = { fontFamily: FONT_BODY, fontSize: 14.5, lineHeight: 1.65, color: COLORS.inkSoft, margin: "6px 0 0", maxWidth: TEXT_WIDTH };

// What a Lords vote is, in three short steps.
function HowItWorks() {
  return (
    <section className="lv-how" aria-labelledby="h-how">
      <h2 id="h-how" style={heading}>How a vote works</h2>
      <ol className="lv-steps">
        <li><span aria-hidden="true">1</span><b>A change is proposed</b><p>Usually to a bill the Commons has passed, or to rules the government wants approved.</p></li>
        <li><span aria-hidden="true">2</span><b>Peers walk to one side</b><p>They go through one of two lobbies to be counted: “Content” means for, “Not content” means against.</p></li>
        <li><span aria-hidden="true">3</span><b>The bigger side wins</b><p>If the government’s side comes second, that is a defeat. The Commons still has the last word.</p></li>
      </ol>
    </section>
  );
}

// The drawing's width, how many seats deep each column is, and the room on one side. A phone gets a narrower, deeper chamber so that each dot stays big enough to see.
const WIDE = { width: 1000, rows: 10, room: 466 };
const NARROW = { width: 600, rows: 18, room: 268 };

// The seats of one side, filled column by column outwards from the middle of the chamber, a party at a time.
function benches(parties, dir, step, { width, rows }) {
  const out = [];
  let n = 0;
  for (const p of parties) {
    for (let k = 0; k < p.n; k += 1, n += 1) {
      const col = Math.floor(n / rows);
      out.push({ x: width / 2 + dir * (26 + col * step + step / 2), y: (n % rows) * step + step / 2, fill: p.colour, party: p.party, col, key: `${dir}-${n}` });
    }
  }
  return out;
}

// One vote drawn as the chamber: two sets of red benches facing each other, a dot for every peer who voted. Picking a party in the key leaves only its dots lit.
function Chamber({ d, colours, only }) {
  const [ref, go] = useGo(0.2);
  const size = usePhone() ? NARROW : WIDE;
  const { width, rows, room } = size;
  const [yes, no] = sidesOf(d, colours);
  const columns = Math.max(1, Math.ceil(Math.max(d.content, d.notContent) / rows));
  const step = Math.min(19, room / columns);
  const height = rows * 19;
  const seats = [...benches(yes, -1, step, size), ...benches(no, 1, step, size)];
  const top = (height - rows * step) / 2;
  const said = (list) => list.map((p) => `${p.party} ${p.n}`).join(", ");
  return (
    <svg ref={ref} className="lv-chamber" data-go={go} data-only={only ? "1" : undefined} viewBox={`0 -4 ${width} ${height + 8}`} role="img" aria-label={`For, ${d.content}: ${said(yes)}. Against, ${d.notContent}: ${said(no)}.`}>
      <rect className="lv-bench" data-won={d.content > d.notContent ? "1" : undefined} x="4" y="-4" width={width / 2 - 24} height={height + 8} rx="14" />
      <rect className="lv-bench" data-won={d.notContent > d.content ? "1" : undefined} x={width / 2 + 20} y="-4" width={width / 2 - 24} height={height + 8} rx="14" />
      {/* the Woolsack where the Lord Speaker sits, and the Table with its two despatch boxes */}
      <rect className="lv-woolsack" x={width / 2 - 16} y="0" width="32" height="28" rx="9" />
      <rect className="lv-woolsack-top" x={width / 2 - 11} y="5" width="22" height="9" rx="4.5" />
      <rect className="lv-floor" x={width / 2 - 11} y="42" width="22" height={height - 46} rx="5" />
      <rect className="lv-box" x={width / 2 - 9} y={height / 2 - 4} width="7" height="15" rx="1.5" />
      <rect className="lv-box" x={width / 2 + 2} y={height / 2 - 4} width="7" height="15" rx="1.5" />
      <g key={d.id} transform={`translate(0 ${top})`}>
        {Array.from({ length: rows }, (_, r) => [10, width / 2 + 26].map((x) => <rect key={`${x}-${r}`} className="lv-row" x={x} y={r * step + step * 0.14} width={width / 2 - 36} height={step * 0.72} rx={step * 0.36} />))}
        {seats.map((c) => <circle key={c.key} cx={c.x} cy={c.y} r={step * 0.4} fill={c.fill} data-lit={only && c.party === only ? "1" : undefined} style={{ "--col": c.col }} />)}
      </g>
    </svg>
  );
}

// The picture at the top of the page: pick a vote worth knowing about and see who sat on each side of it.
function Spotlight({ picks, colours, changes }) {
  const [at, setAt] = useState(picks[0].key);
  const [open, setOpen] = useState(false);
  const [bill, setBill] = useState(undefined);
  const d = (picks.find((p) => p.key === at) ?? picks[0]).d;
  const said = lordsLine(d);
  const verdict = verdictOf(d);
  const [yes, no] = sidesOf(d, colours);
  const count = (list, party) => list.find((p) => p.party === party)?.n ?? 0;
  const legend = [...new Map([...yes, ...no].map((p) => [p.party, p.colour]))].map(([party, colour]) => ({ party, colour, yes: count(yes, party), no: count(no, party) })).sort((a, b) => b.yes + b.no - (a.yes + a.no));
  const [picked, setPicked] = useState(null);
  const [over, setOver] = useState(null);
  const only = [over, picked].find((name) => legend.some((l) => l.party === name)) ?? null;
  const read = (vote) => { setBill(undefined); loadBills().then((rows) => setBill(rows ? findBill(vote.title, rows) : null)); };
  const pick = (p) => { setAt(p.key); setPicked(null); if (open) read(p.d); };
  const toggle = () => { if (!open) read(d); setOpen(!open); };
  const govSide = d.govWin === null ? null : (d.content > d.notContent) === d.govWin ? "for" : "against";

  return (
    <section className="lv-spot" aria-labelledby="h-spot">
      <div className="lv-picks" role="group" aria-label="Choose a vote">
        {picks.map((p) => <button key={p.key} type="button" aria-pressed={p.key === at} onClick={() => pick(p)}>{p.label}</button>)}
      </div>
      <div className="lv-spot-head" key={d.id}>
        <p className="lv-spot-date">{longDay(d.date)}</p>
        <h2 id="h-spot">{d.title}</h2>
        {said ? <p className="lv-spot-line"><b>The proposal:</b> {said.line}</p> : d.note && <p className="lv-spot-line">{brief(d.note)}</p>}
        <p className="lv-verdict" data-tone={verdict.tone}>{verdict.text}</p>
      </div>
      <div className="lv-score">
        <p className="lv-key-c"><b><CountUp value={d.content} /></b> For{govSide === "for" && <em>Government’s side</em>}</p>
        <p className="lv-key-n"><b><CountUp value={d.notContent} /></b> Against{govSide === "against" && <em>Government’s side</em>}</p>
      </div>
      <Chamber d={d} colours={colours} only={only} />
      <div className="lv-parties-key">
        <p>One dot is one peer. Press a party to find its peers.</p>
        <ul>
          {legend.map((l) => (
            <li key={l.party}>
              <button type="button" style={{ "--pc": l.colour }} aria-pressed={picked === l.party} onClick={() => setPicked(picked === l.party ? null : l.party)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOver(l.party); }} onPointerLeave={() => setOver(null)}>
                <i aria-hidden="true" /><b>{l.party}</b><span>{l.yes} for, {l.no} against</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <button type="button" className="lv-spot-more" aria-expanded={open} onClick={toggle}>{open ? "Hide the detail" : "What was this vote about?"}</button>
      <Unfold open={open}>
        <VoteDetail d={d} colours={colours} bill={bill} record={changes[d.id]} />
      </Unfold>
    </section>
  );
}

// The answer to "does the government win?": the votes in each month, split into won and lost.
function Outcomes({ data, view }) {
  const [ref, go] = useGo(0.2);
  const months = useMemo(() => monthlyOutcomes(data), [data]);
  const top = Math.max(1, ...months.map((m) => m.n));
  const lost = view.defeats.length;
  const decided = data.list.filter((d) => d.govWin !== null).length;
  return (
    <article ref={ref} className="lv-card lv-card-wide" data-go={go} style={{ "--tc": "#9A3F55" }}>
      <div className="lv-card-text">
        <p className="lv-q">Does the government get its way?</p>
        <h3><b>{lost * 2 > decided ? "Often not." : "Mostly."}</b> It lost <CountUp value={lost} /> of {fmt(data.divisions)} votes.</h3>
        <p>That is {pct(lost / (decided || 1), 0)} of the votes where the government took a side. No party has a majority in the Lords, so the government cannot rely on winning. The Lords can change a bill and send it back, but the Commons has the last word.</p>
      </div>
      <div className="lv-chart">
        <div className="lv-cols" role="img" aria-label={`Votes in each month, and how many the government lost: ${months.map((m) => `${m.label} ${m.lost} lost of ${m.n}`).join(", ")}`}>
          {months.map((m, n) => (
            <span key={m.key} title={`${m.label}: ${counted(m.n, "vote")}, government lost ${m.lost}`} style={{ "--m": n }}>
              <span className="lv-stack" style={{ height: `${(m.n / top) * 100}%` }}>
                {m.lost > 0 && <i className="lv-lost" style={{ flexGrow: m.lost }} />}
                {m.won > 0 && <i className="lv-won" style={{ flexGrow: m.won }} />}
                {m.other > 0 && <i className="lv-other" style={{ flexGrow: m.other }} />}
              </span>
              <small>{m.label}</small>
            </span>
          ))}
        </div>
        <p className="lv-key" aria-hidden="true"><span><i className="lv-lost" />Government lost</span><span><i className="lv-won" />Government won</span><span><i className="lv-other" />No government side</span></p>
      </div>
    </article>
  );
}

// Three questions people ask, each answered in a sentence and then drawn.
function Loyal({ view }) {
  const share = view.votes ? 1 - view.against / view.votes : 1;
  const whipped = view.unity.filter((p) => p.votes > 0).slice(0, 4);
  return (
    <article className="lv-card" style={{ "--tc": "#2C5F9E" }}>
      <p className="lv-q">Do peers vote the way their party asks?</p>
      <h3><b>Almost always.</b> <CountUp value={Math.floor(share * 1000)} /> times in every 1,000.</h3>
      <p>Most parties tell their peers how to vote. This is called the whip. In the last year peers went against it {fmt(view.against)} times out of {fmt(view.votes)}.</p>
      <ul className="lv-parties">
        {whipped.map((p) => (
          <li key={p.name} style={{ "--pc": p.colour }}>
            <b>{p.name}</b>
            <span><strong>{fmt(p.against)}</strong> {p.against === 1 ? "vote" : "votes"} against, of {fmt(p.votes)}</span>
          </li>
        ))}
      </ul>
      {view.quiet.length > 0 && <p className="lv-small">{view.quiet.map((p) => p.name).join(", ")}: no whip, so these peers decide for themselves.</p>}
    </article>
  );
}

function Attend({ data, view }) {
  const [ref, go] = useGo(0.2);
  const all = view.rows.length || 1;
  const steps = [["Voted at least once", view.rows.length], ["Voted in a quarter of the votes or more", regulars(view.rows, data.divisions)], ["Voted in half of the votes or more", regulars(view.rows, data.divisions, 0.5)]];
  return (
    <article ref={ref} className="lv-card" data-go={go} style={{ "--tc": "#1F7A6E" }}>
      <p className="lv-q">Do peers turn up to vote?</p>
      <h3><b>Only some.</b> About <CountUp value={typicalTurnout(data)} /> take part in a typical vote.</h3>
      <p>{fmt(view.rows.length)} peers voted at least once in the last year. Far fewer vote regularly.</p>
      <ul className="lv-funnel">
        {steps.map(([label, n], i) => (
          <li key={label} style={{ "--i": i }}>
            <span><b>{fmt(n)}</b> {label.toLowerCase()}</span>
            <i aria-hidden="true"><u style={{ width: `${(n / all) * 100}%` }} /></i>
          </li>
        ))}
      </ul>
      <p className="lv-small">Voting is not the same as attending: a peer can be in the House and not vote.</p>
    </article>
  );
}

// The votes worth knowing about, in one list with a switch.
function Votes({ data, view, changes }) {
  const lists = [
    { key: "lost", label: "Government defeats", list: view.defeats, note: "The Lords sends its change back to the Commons, where the government can usually overturn it." },
    { key: "rebels", label: "Peers broke ranks", list: view.divided, note: "The votes where the most peers went against their own party." },
    { key: "all", label: "Newest", list: data.list, note: "Every vote in the last year, newest first." },
  ].filter((l) => l.list.length > 0);
  const [at, setAt] = useState(lists[0]?.key);
  const [shown, setShown] = useState(5);
  const current = lists.find((l) => l.key === at) ?? lists[0];
  if (!current) return null;
  return (
    <section aria-labelledby="h-votes" style={{ marginTop: 36 }}>
      <h2 id="h-votes" style={heading}>Look through the votes</h2>
      <div className="lv-picks" role="group" aria-label="Which votes to list">
        {lists.map((l) => <button key={l.key} type="button" aria-pressed={l.key === current.key} onClick={() => { setAt(l.key); setShown(5); }}>{l.label}<span>{fmt(l.list.length)}</span></button>)}
      </div>
      <p style={lede}>{current.note} Press a vote to see what it was about.</p>
      <ul className="lv-list">{current.list.slice(0, shown).map((d) => <Division key={`${current.key}-${d.id}`} d={d} colours={view.colours} record={changes[d.id]} />)}</ul>
      {current.list.length > shown && <div className="lv-more"><button type="button" className="btn btn-secondary btn-lg" onClick={() => setShown((n) => n + 10)}>Show {Math.min(10, current.list.length - shown)} more</button></div>}
    </section>
  );
}

// The bills table, fetched once the first time a vote is opened, to say in plain English what the bill is for.
let billsPromise = null;
const loadBills = () => {
  if (!billsPromise) {
    billsPromise = supabase.from("bills").select("bill_id, short_title, long_title, summary, source_url, current_stage, is_act, is_defeated").then(({ data, error }) => { if (error) throw error; return stillListed(data); }).catch(() => { billsPromise = null; return null; });
  }
  return billsPromise;
};

// What was voted on, what the bill does and how each party split.
function VoteDetail({ d, colours, bill, record }) {
  const said = lordsLine(d);
  const about = voteExplained(d, record);
  const written = bill ? billLine(bill) : null;
  const plain = written ? [written] : bill ? plainPoints(bill.long_title) : [];
  return (
    <div className="lv-detail">
      {(about.does || about.why || about.wording) && (
        <section className="lv-what">
          <h4>{about.does ? "What the change would do" : "What was put to the vote"}</h4>
          {about.does ? <p className="lv-does">{about.does}</p> : <p>{about.wording}</p>}
          {about.why && <figure className="lv-why"><blockquote>{about.why}</blockquote><figcaption>The explanation given by the peers who proposed it</figcaption></figure>}
          {about.does && about.wording && <details className="lv-printed"><summary>Read it as printed</summary><p>{about.wording}</p></details>}
        </section>
      )}
      {said?.by && <section><h4>Who proposed it</h4><p>{said.by}.</p></section>}
      <section>
        <h4>What the bill does, in plain English</h4>
        {bill === undefined && <p>Looking it up…</p>}
        {bill === null && <p>We couldn't match this vote to a bill we hold. Parliament's page for it has the full text.</p>}
        {written && <p>{written}</p>}
        {!written && bill && plain.length > 0 && <ul>{plain.slice(0, 5).map((pt, i) => <li key={i}>{pt}</li>)}</ul>}
        {bill && plain.length === 0 && <p>{bill.long_title ?? bill.short_title}</p>}
        {bill?.source_url && <p><a href={bill.source_url} target="_blank" rel="noreferrer">Read the bill on Parliament's site</a></p>}
      </section>
      {d.splits.length > 0 && (
        <section>
          <h4>How each party voted</h4>
          <div className="lv-splits">
            {d.splits.map(([party, c, n]) => (
              <span key={party} className="lv-split" style={{ "--pc": colours[party] ?? "#8A94A6" }}>
                <b><i />{party}</b>
                <span className="lv-mini" role="img" aria-label={`${party}: ${c} for, ${n} against`}><i style={{ flexGrow: c }} /><u style={{ flexGrow: n }} /></span>
                <small>{c} for, {n} against</small>
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

// One vote: the day, the kind of change, what it would do, and the two sides weighed against the half-way line. Press it for the rest.
function Division({ d, colours, record }) {
  const [open, setOpen] = useState(false);
  const [bill, setBill] = useState(undefined);
  const total = d.content + d.notContent || 1;
  const toggle = () => {
    setOpen((v) => !v);
    if (bill === undefined) loadBills().then((rows) => setBill(rows ? findBill(d.title, rows) : null));
  };
  const agreed = outcomeOf(d) === "Agreed";
  const said = lordsLine(d);
  const about = voteExplained(d, record);
  const headline = said && !said.vague ? said.line : about.does ?? said?.line ?? (d.note ? brief(d.note) : null);
  const [day, month, year] = longDay(d.date).split(" ");
  return (
    <li className="lv-div" data-open={open ? "1" : "0"} data-result={agreed ? "ok" : "no"}>
      <button type="button" className="lv-div-btn" onClick={toggle} aria-expanded={open}>
        <span className="lv-day"><b>{day}</b> <span>{month.slice(0, 3)}</span> <small>{year}</small></span>
        <span className="lv-div-body">
          <span className="lv-kind">{about.kind}</span>
          <b className="lv-div-title">{d.title}</b>
          {headline && <span className="lv-div-plain">{headline}</span>}
        </span>
        <span className="lv-result">{agreed ? "Passed" : "Failed"}</span>
        <Tally content={d.content} notContent={d.notContent} total={total} />
        <span className="lv-div-meta">
          {d.govWin === false && <span className="lv-pill" data-tone="warn">Government lost</span>}{d.govWin === true && <span className="lv-pill" data-tone="plain">Government won</span>}
          {d.rebels > 0 && <span className="lv-pill" data-tone="plain">{fmt(d.rebels)} against their party</span>}
          <span className="lv-div-chev">{open ? "Hide the detail" : "What was this?"}</span>
        </span>
      </button>
      <Unfold open={open}>
        <VoteDetail d={d} colours={colours} bill={bill} record={record} />
      </Unfold>
    </li>
  );
}

function Peers({ rows, parties, divisions }) {
  const [query, setQuery] = useState("");
  const [party, setParty] = useState("all");
  const [sort, setSort] = useState("voted");
  const [shown, setShown] = useState(12);
  const list = useMemo(() => filterPeers(rows, { query, party, sort }), [rows, query, party, sort]);
  return (
    <section aria-labelledby="h-peers" style={{ marginTop: 32 }}>
      <h2 id="h-peers" style={heading}>Every peer's record</h2>
      <p style={lede}>How many of the last {fmt(divisions)} votes each peer took part in, and how often they went against their party. A peer who joined recently, or was on leave, has had fewer chances to vote.</p>
      <div className="lv-tools">
        <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setShown(12); }} placeholder="Search by name" aria-label="Search peers by name" />
        <select value={party} onChange={(e) => { setParty(e.target.value); setShown(12); }} aria-label="Party">
          <option value="all">Every party</option>
          {parties.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">
          <option value="voted">Voted most</option>
          <option value="fewest">Voted least</option>
          <option value="against">Most against their party</option>
          <option value="name">Name, A to Z</option>
        </select>
      </div>
      {list.length === 0 && <p style={lede}>No peer matches that.</p>}
      <ul className="lv-peers">
        {list.slice(0, shown).map((p) => (
          <li key={p.id}>
            <a className="lv-peer" href={`#/lords/${p.id}`} style={{ "--pc": p.colour }}>
              <span><b>{p.name}</b><small>{p.party}{p.from && p.from !== "Life peer" ? `, ${p.from.toLowerCase()}` : ""}</small></span>
              <span className="lv-peer-n">{fmt(p.voted)} votes<small style={{ display: "block", fontWeight: 500, color: COLORS.inkSoft }}>{p.whipped ? `${fmt(p.against)} against party` : "no party whip"}</small></span>
              <span className="lv-track" role="img" aria-label={`Voted in ${pct(p.share, 0)} of divisions`}><i style={{ width: `${Math.min(100, p.share * 100)}%` }} /></span>
            </a>
          </li>
        ))}
      </ul>
      {list.length > shown && <div className="lv-more"><button type="button" className="btn btn-secondary btn-lg" onClick={() => setShown((n) => n + 36)}>Show {Math.min(36, list.length - shown)} more of {fmt(list.length - shown)} left</button></div>}
    </section>
  );
}

// The two sides of a vote as one bar, meeting in the middle: the mark at half way shows at a glance which side had more.
function Tally({ content, notContent, total }) {
  return (
    <span className="lv-tally-wrap">
      <span className="lv-key-c"><b>{fmt(content)}</b> <small>For</small></span>
      <span className="lv-tally" role="img" aria-label={`${content} for, ${notContent} against`}>
        <i className="lv-tally-c" style={{ width: `${(content / total) * 100}%` }} />
        <i className="lv-tally-n" style={{ width: `${(notContent / total) * 100}%` }} />
        <u />
      </span>
      <span className="lv-key-n"><b>{fmt(notContent)}</b> <small>Against</small></span>
    </span>
  );
}

export default function LordsVotes() {
  const { data: data, failed } = useDataFile(lordsVotes);
  // what each amendment was; the page still works, with the record's own wording, if this cannot be read
  const { data: amendments, failed: noAmendments } = useDataFile(lordsAmendments);
  const changes = amendments?.votes ?? {};
  const ready = data && (amendments || noAmendments);
  const view = useMemo(() => {
    if (!data) return null;
    const rows = peerRows(data);
    const unity = partyUnity(data);
    const against = unity.reduce((t, p) => t + p.against, 0);
    const votes = unity.reduce((t, p) => t + p.votes, 0);
    const defeats = governmentDefeats(data);
    return { colours: Object.fromEntries(data.parties.map((p) => [p.name, hexOf(p.colour)])), rows, unity, against, votes, defeats, divided: mostDivided(data, 30), picks: featuredVotes(data), parties: data.parties.filter((p) => p.peers >= 1), quiet: data.parties.filter((p) => !p.whipped && p.peers >= 1) };
  }, [data]);

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", padding: PAGE_PADDING }}>
      <PageHeader
        icon={IconLordsVote}
        kicker="How it works"
        title="How peers vote"
        subtitle="Who wins in the House of Lords, who sides with whom, and who turns up. The last 12 months of votes, from Parliament's own records."
      />
      {failed && <LoadFailedNote item="the Lords voting figures" />}
      {!failed && !ready && <Loading />}
      {ready && view && (
        <>
          {view.picks.length > 0 && <Spotlight picks={view.picks} colours={view.colours} changes={changes} />}
          <HowItWorks />
          <Outcomes data={data} view={view} />
          <div className="lv-findings">
            <Loyal view={view} />
            <Attend data={data} view={view} />
          </div>
          <Votes data={data} view={view} changes={changes} />
          <Peers rows={view.rows} parties={view.parties} divisions={data.divisions} />
          <p style={{ fontFamily: FONT_BODY, fontSize: 12.5, lineHeight: 1.6, color: COLORS.inkSoft, marginTop: 28, maxWidth: TEXT_WIDTH }}>
            Source: <a href="https://lordsvotes-api.parliament.uk" target="_blank" rel="noreferrer" style={{ color: COLORS.accentText, fontWeight: 600 }}>Parliament's Lords Votes API</a>, updated {longDay(data.generatedAt)}. What each change would do comes from the amendment itself and the clause headings of the printed bill, in Parliament's Bills API. A party needs at least five peers voting in a division to have a line that day, and an even split has none.
          </p>
          <AiNote style={{ marginTop: 8, maxWidth: TEXT_WIDTH }} />
        </>
      )}
    </div>
  );
}

/** @jsxImportSource react */
import { useMemo, useState } from "react";
import CountUp from "../CountUp";
import Unfold from "../Unfold";
import SectorIcon from "../SectorIcon";
import { useGo } from "./useGo";
import { HolderFace } from "./HoldingsBits";
import { HoldingList } from "./HoldingsCompany";
import { partyHue } from "../../lib/areaReps";
import { MP_COLOUR, PEER_COLOUR, lookUp } from "../../lib/holdingsLookup";
import "../../holdings.css";
import { counted } from "../../lib/format";

// The big pictures on the Shares and investments page.
//   HouseBoard     the page's opening board: a panel for each House, with one dot for each member and the ones who declare a holding lit, then a strip for the holdings themselves.
//   ReasonBoard    why each holding had to be declared, for each House, as a bar cut into the register's own reasons.
//   IndustryBoard  the industries the companies are in, as tiles; pressing one sorts the list below to it.
//   TopHolders     the members who declare the most holdings, with their pictures; pressing one opens their holdings in place.

const n = (v) => Number(v ?? 0).toLocaleString("en-GB");
const whole = (v) => Math.round(v).toLocaleString("en-GB");

// Dots in rows that exactly fill a box of fixed shape, so both Houses' panels are the same height whatever the number of members in each.
const BOX_W = 360;
const BOX_H = 190;
function layout(count) {
  let cols = Math.max(1, Math.floor(BOX_W / Math.sqrt((BOX_W * BOX_H) / Math.max(count, 1))));
  let rows = Math.ceil(count / cols);
  while (rows * (BOX_W / cols) > BOX_H) { cols += 1; rows = Math.ceil(count / cols); }
  const cell = BOX_W / cols;
  const top = (BOX_H - rows * cell) / 2;
  return { cols, cell, top };
}

function Panel({ label, noun, total, declaring, colour, rule }) {
  const { cols, cell, top } = useMemo(() => layout(total), [total]);
  const share = total ? Math.round((declaring / total) * 100) : 0;
  return (
    <section className="hxb-panel" style={{ "--c": colour }} aria-label={label}>
      <header>
        <p className="hxb-label">{label} declaring shares</p>
        <b className="hxb-count"><CountUp value={declaring} format={whole} duration={0.9} /></b>
        <span className="hxb-of">of {n(total)} {noun}, <strong>{share}%</strong></span>
      </header>
      <svg className="hxb-dots" viewBox={`0 0 ${BOX_W} ${BOX_H}`} aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">
        {Array.from({ length: total }, (_, i) => (
          <circle key={i} className={i < declaring ? "on" : undefined} cx={(i % cols) * cell + cell / 2} cy={top + Math.floor(i / cols) * cell + cell / 2} r={cell * 0.36} style={{ "--k": i }} />
        ))}
      </svg>
      <p className="hxb-rule">{rule}</p>
    </section>
  );
}

export function HouseBoard({ commons, lords, holdings }) {
  const [ref, go] = useGo(0.2);
  if (!commons.total || !lords.total) return null;
  const mpRows = holdings.mpRows;
  const peerRows = holdings.peerRows;
  const all = Math.max(1, mpRows + peerRows);
  return (
    <section ref={ref} className="hxb-board" data-go={go} aria-label="At a glance">
      <div className="hxb-houses">
        <Panel label="MPs" noun="MPs" total={commons.total} declaring={commons.declaring} colour={MP_COLOUR} rule="Declared when over 15% of a company, or worth over £70,000." />
        <Panel label="Peers" noun="peers" total={lords.total} declaring={lords.declaring} colour={PEER_COLOUR} rule="Declared when controlling, or worth over £100,000." />
      </div>
      <div className="hxb-strip">
        <div className="hxb-strip-main">
          <p className="hxb-label">Holdings on the registers</p>
          <b className="hxb-count"><CountUp value={holdings.current} format={whole} duration={0.9} /></b>
          <p className="hxb-of">in <strong>{n(holdings.companies)}</strong> companies and funds</p>
          <p className="hxb-of hxb-of-ended"><strong>{n(holdings.ended)}</strong> more have ended</p>
        </div>
        <div className="hxb-strip-split">
          <p className="hxb-label">Who declares them</p>
          <div className="hxb-split" role="img" aria-label={`${n(mpRows)} of the holdings are MPs' and ${n(peerRows)} are peers'`}>
            <i className="m" style={{ flexGrow: mpRows }} />
            <i className="p" style={{ flexGrow: peerRows }} />
          </div>
          <ul className="hxb-legend">
            <li style={{ "--c": MP_COLOUR }}><i aria-hidden="true" /><span><b>{n(mpRows)}</b> MPs' holdings</span><em>{Math.round((mpRows / all) * 100)}%</em></li>
            <li style={{ "--c": PEER_COLOUR }}><i aria-hidden="true" /><span><b>{n(peerRows)}</b> peers' holdings</span><em>{Math.round((peerRows / all) * 100)}%</em></li>
          </ul>
        </div>
      </div>
      <p className="hxb-note">A count here is a count of members who have declared a holding, never an amount of money. Holdings that the register marks as ended are left out of the counts, and can be added back in the list below.</p>
    </section>
  );
}

// One card for a House: a bar cut by the register's reasons, then each reason in words with its count.
function ReasonCard({ title, colour, kinds, total }) {
  return (
    <section className="hxb-reason" style={{ "--c": colour }}>
      <header>
        <h3>{title}</h3>
        <span><b><CountUp value={total} format={whole} duration={0.9} /></b> current holdings</span>
      </header>
      <div className="hxb-seg" role="img" aria-label={`${title}: ${kinds.map((k) => `${k.label} ${n(k.count)}`).join(", ")}`}>
        {kinds.map((k, i) => <i key={k.key} style={{ flexGrow: k.count, "--k": i, "--c": k.colour }} />)}
      </div>
      <ul>
        {kinds.map((k, i) => (
          <li key={k.key} style={{ "--k": i, "--c": k.colour }}>
            <span className="hxb-badge" aria-hidden="true">{k.badge}</span>
            <span className="hxb-reason-text"><b>{k.label}</b><small>{k.about}</small></span>
            <span className="hxb-reason-n"><b>{n(k.count)}</b><small>{total ? Math.round((k.count / total) * 100) : 0}%</small></span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ReasonBoard({ commons, lords }) {
  const [ref, go] = useGo(0.2);
  const sum = (kinds) => kinds.reduce((t, k) => t + k.count, 0);
  return (
    <figure ref={ref} className="hxb-reasons" data-go={go}>
      {commons.length > 0 && <ReasonCard title="MPs" colour={MP_COLOUR} kinds={commons} total={sum(commons)} />}
      {lords.length > 0 && <ReasonCard title="Peers" colour={PEER_COLOUR} kinds={lords} total={sum(lords)} />}
    </figure>
  );
}

// Tiles for the industries, sized by number of holdings. A tile is a button: it sorts the list below to that industry.
export function IndustryBoard({ industries }) {
  const [ref, go] = useGo(0.15);
  const top = Math.max(1, ...industries.map((e) => e.holdings));
  return (
    <figure ref={ref} className="hxb-industries" data-go={go}>
      <ul>
        {industries.map((e, i) => (
          <li key={e.name} style={{ "--i": i, "--c": e.colour }}>
            <button type="button" onClick={() => lookUp({ industry: e.name })} aria-label={`${e.name}: ${counted(e.holdings, "holding")} in ${counted(e.companies, "company", "companies")}, declared by ${counted(e.mps, "MP")} and ${counted(e.peers, "peer")}. Show them in the list`}>
              <span className="hxb-ind-art" aria-hidden="true"><SectorIcon sector={e.name} size={96} /></span>
              <span className="hxb-ind-top"><span className="hxb-ind-icon" aria-hidden="true"><SectorIcon sector={e.name} size={20} /></span><b>{e.name}</b></span>
              <span className="hxb-ind-n"><strong>{n(e.holdings)}</strong><span>holdings in {n(e.companies)} {e.companies === 1 ? "company" : "companies"}</span></span>
              <span className="hxb-ind-bar" aria-hidden="true"><span style={{ "--w": `${Math.max(6, (e.holdings / top) * 100)}%` }}><i className="m" style={{ flexGrow: e.mps }} /><i className="p" style={{ flexGrow: e.peers }} /></span></span>
              <span className="hxb-ind-who" aria-hidden="true"><em style={{ "--c": MP_COLOUR }}>{n(e.mps)} MP{e.mps === 1 ? "" : "s"}</em><em style={{ "--c": PEER_COLOUR }}>{n(e.peers)} peer{e.peers === 1 ? "" : "s"}</em></span>
            </button>
          </li>
        ))}
      </ul>
      <figcaption>Each company is placed by the member's own description of it on the register ("banking", "oil and gas"), then by its name. A company that neither settles is left in Other / Uncategorised, never guessed. Colours are the ones the donations pages use. Press an industry to sort the list below to it.</figcaption>
    </figure>
  );
}

// The members with the most declared holdings, as cards with their pictures. Pressing one opens what they declare, in place, below the cards.
export function TopHolders({ items }) {
  const [ref, go] = useGo(0.2);
  const [open, setOpen] = useState(null);
  const [last, setLast] = useState(null);
  const shown = items.find(({ person }) => `${person.house}${person.id}` === (open ?? last));
  const toggle = (id) => { const next = open === id ? null : id; setOpen(next); if (next) setLast(next); };
  return (
    <div ref={ref} className="hxb-topwrap" data-go={go}>
      <ol className="hxb-top">
        {items.map(({ person, count }, i) => {
          const id = `${person.house}${person.id}`;
          return (
            <li key={id} style={{ "--i": i, "--c": partyHue(person.party) }}>
              <button type="button" aria-expanded={open === id} onClick={() => toggle(id)} aria-label={`${person.name}: ${count} current holdings. ${open === id ? "Hide" : "Show"} them`}>
                <HolderFace person={person} size={64} />
                <span><b>{person.name}</b><small>{person.house === "L" ? "Peer" : "MP"}{person.party ? `, ${person.party}` : ""}</small></span>
                <strong>{n(count)}<small>holdings</small></strong>
              </button>
            </li>
          );
        })}
      </ol>
      <Unfold open={open !== null}>{shown && <div className="hx-open"><HoldingList rows={shown.rows} /></div>}</Unfold>
    </div>
  );
}

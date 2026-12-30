/** @jsxImportSource react */
import { useState } from "react";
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
import Glyph from "../Glyph";

// The big pictures on the Shares and investments page.
//   ReasonBoard    why each holding had to be declared, for each House, as a bar cut into the register's own reasons.
//   IndustryBoard  the industries the companies are in, as tiles; pressing one sorts the list below to it.
//   TopHolders     the members who declare the most holdings, with their pictures; pressing one opens their holdings in place.

const n = (v) => Number(v ?? 0).toLocaleString("en-GB");
const whole = (v) => Math.round(v).toLocaleString("en-GB");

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
            <span className="hxb-badge" aria-hidden="true"><Glyph text={k.badge} /></span>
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
                <i className="hxb-top-cue" aria-hidden="true">{open === id ? "Showing below" : "Show them"}</i>
              </button>
            </li>
          );
        })}
      </ol>
      <Unfold open={open !== null}>
        {shown && (
          <section className="hxb-opened" style={{ "--c": partyHue(shown.person.party) }} aria-label={`${shown.person.name}: current holdings`}>
            <header>
              <HolderFace person={shown.person} size={64} />
              <span><b>{shown.person.name}</b><small>Everything on this list is declared by this {shown.person.house === "L" ? "peer" : "MP"}: {counted(shown.count, "current holding")}.</small></span>
              <button type="button" onClick={() => toggle(open)}>Close</button>
            </header>
            <HoldingList rows={shown.rows} />
          </section>
        )}
      </Unfold>
    </div>
  );
}

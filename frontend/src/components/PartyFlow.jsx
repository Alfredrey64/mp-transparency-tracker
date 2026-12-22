/** @jsxImportSource react */
import { useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "motion/react";
import { flowNodes, OTHER_PARTIES, partyFlow } from "../lib/partyFlow";
import { ribbon } from "../lib/flowLayout";
import { canonicalParty } from "../lib/donorParty";
import { shortMoney } from "../lib/shortMoney";
import { formatDate } from "../lib/format";
import { lowData } from "../lib/lowData";
import { useStage } from "../lib/useStage";
import { useDialog } from "../lib/useDialog";
import { useExit } from "../lib/useExit";
import FlowDashes from "./FlowDashes";
import CloseX from "./CloseX";
import "../moneyflow.css";
import "../moneypop.css";

// Donors on the left, parties on the right, as ribbons whose thickness is the money. Press a ribbon or a name and a box says who is behind it.

const UNITS = [["money", "£"], ["pence", "Out of each £1"]];
const WHO = {
  person: "Gifts from named people.",
  company: "Gifts from companies, limited liability partnerships and building societies.",
  union: "Gifts from trade unions.",
  association: "Gifts from unincorporated associations: clubs and groups that are not set up as companies.",
  other: "Gifts from trusts, friendly societies, other parties and anything else the register lists.",
};
const shortName = (name) => (name === OTHER_PARTIES ? name : (canonicalParty(name) ?? name).replace(/^The /, "").replace(/ (Party|and Unionist Party)$/, ""));
const pence = (share) => { const p = share * 100; return p < 1 ? "under 1p" : `${Math.round(p)}p`; };
const pounds = (n) => `£${Math.round(n).toLocaleString("en-GB")}`;

function Box({ item, onClose, returnFocusRef }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const [closing, close] = useExit(onClose);
  useDialog({ open: true, onClose: close, panelRef, returnFocusRef, initialFocusRef: closeRef });
  const most = Math.max(...item.parts.map((p) => p.total), 1);
  return createPortal(
    <div className="mp-layer" data-closing={closing || undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div ref={panelRef} className="mp-box" role="dialog" aria-modal="true" aria-labelledby="pfl-h" tabIndex={-1} style={{ "--c": item.colour }}>
        <header className="mp-top">
          <div><p className="mp-side">{item.kicker}</p><h2 id="pfl-h">{item.title}</h2></div>
          <button ref={closeRef} type="button" className="mp-x" aria-label="Close" onClick={close}><CloseX size={16} /></button>
        </header>
        <div className="mp-body">
          <dl className="mp-figures">{item.figures.map(([dt, dd]) => <div key={dt}><dt>{dt}</dt><dd>{dd}</dd></div>)}</dl>
          {item.about && <p>{item.about}</p>}
          {item.parts.length > 1 && (
            <section>
              <h3>{item.partsTitle}</h3>
              <ul className="mp-parts">
                {item.parts.map((p) => (
                  <li key={p.label}>
                    <span className="mp-part"><span>{p.label}</span><b>{shortMoney(p.total)}</b></span>
                    <span className="mp-track" aria-hidden="true"><i style={{ width: `${(p.total / most) * 100}%`, background: p.colour }} /></span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section>
            <h3>{item.donors.count > item.donors.top.length ? `The ${item.donors.top.length} biggest of ${item.donors.count} donors` : item.donors.count === 1 ? "The donor" : "The donors"}</h3>
            <ul className="mp-parts">
              {item.donors.top.map((d) => (
                <li key={d.name}>
                  <span className="mp-part"><span>{d.name}</span><b>{pounds(d.total)}</b></span>
                  {item.showParties && <small>To {d.parties.map(shortName).join(", ")}</small>}
                </li>
              ))}
            </ul>
          </section>
          <footer className="mp-sources">
            <h3>Where this comes from</h3>
            <ul><li><a href="https://search.electoralcommission.org.uk/" target="_blank" rel="noreferrer">The Electoral Commission’s register of donations<span className="sr-only"> (opens in a new tab)</span></a></li></ul>
          </footer>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function PartyFlow({ rows, to, colourOf }) {
  const flow = useMemo(() => partyFlow(rows), [rows]);
  const [ref, width, seen] = useStage();
  const [hover, setHover] = useState(null);
  const [open, setOpen] = useState(null);
  const [paused, setPaused] = useState(false);
  const [unit, setUnit] = useState("money");
  const opener = useRef(null);
  const still = useReducedMotion() || lowData() || (typeof document !== "undefined" && document.documentElement.hasAttribute("data-calm"));
  if (flow.total <= 0) return null;

  const narrow = width < 640;
  const layout = flowNodes(flow, narrow ? { solid: 300, slot: 50, gap: 6 } : { solid: 420, slot: 46, gap: 10 });
  const labelW = narrow ? Math.round(width * 0.31) : Math.min(230, Math.round(width * 0.22));
  const bar = narrow ? 5 : 9;
  const x0 = labelW + bar, x1 = width - labelW - bar;
  const amount = (n) => (unit === "pence" ? pence(n / flow.total) : shortMoney(n));
  const colour = (party) => (party === OTHER_PARTIES ? "#8A94A3" : colourOf(party));
  const lit = open ?? hover; // { type } or { party } or both
  const touches = (r, at) => (!at.type || at.type === r.type) && (!at.party || at.party === r.party);
  const same = (a, b) => Boolean(a && b) && a.type === b.type && a.party === b.party;
  const state = (at) => (lit ? (layout.ribbons.some((r) => touches(r, lit) && touches(r, at)) ? "on" : "off") : undefined);
  const show = (at, el) => { opener.current = el?.closest?.("button") ?? null; setHover(null); setOpen(at); };

  const top = flow.parties[0];
  const biggestType = flow.types[0];
  const boxFor = (at) => {
    const type = flow.types.find((t) => t.key === at.type);
    const party = flow.parties.find((p) => p.key === at.party);
    const total = type && party ? flow.links.find((l) => l.type === at.type && l.party === at.party).total : (type ?? party).total;
    const donors = flow.donors(at);
    const figures = [["In all", pounds(total)]];
    if (party) figures.push([type ? "Of this party’s £1" : "Of each £1 given", pence(total / (type ? party.total : flow.total))]);
    if (type) figures.push([party ? "Of this group’s £1" : "Of each £1 given", pence(total / (party ? type.total : flow.total))]);
    return {
      kicker: "Donations in the latest 12 months",
      title: type && party ? `${type.label} to ${shortName(party.key)}` : type ? type.label : party.key,
      colour: party ? colour(party.key) : "#5B6577",
      figures,
      about: type ? WHO[type.key] : party.key === OTHER_PARTIES ? "Every party with too small a share to draw on its own." : null,
      partsTitle: type ? "Which parties it went to" : "Which kind of donor it came from",
      parts: type && party ? [] : flow.links.filter((l) => touches(l, at)).sort((a, b) => b.total - a.total).map((l) => (type
        ? { label: shortName(l.party), total: l.total, colour: colour(l.party) }
        : { label: flow.types.find((t) => t.key === l.type).label, total: l.total, colour: colour(party.key) })),
      donors,
      showParties: !party || party.key === OTHER_PARTIES,
    };
  };

  const labels = (nodes, side, keyName, text) => (
    <ul className="mfl-labels" data-side={side} aria-label={side === "in" ? "Kind of donor" : "Party"}>
      {nodes.map((n) => {
        const at = { [keyName]: n.key };
        return (
          <li key={n.key} data-state={state(at)} style={{ top: n.y + n.h / 2, width: labelW - 8, "--c": keyName === "party" ? colour(n.key) : "#5B6577" }}>
            <button type="button" aria-haspopup="dialog" data-open={same(open, at) ? "1" : undefined} onClick={(e) => show(at, e.currentTarget)}
              onPointerEnter={() => setHover(at)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(at)} onBlur={() => setHover(null)}>
              <b>{amount(n.total)}</b> <span>{text(n)}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <figure className="mfl pfl" data-still={still ? "1" : undefined} data-run={!still && !paused && seen ? "1" : "0"}>
      <figcaption className="mfl-head">
        <b>{biggestType.label} gave {pence(biggestType.total / flow.total)} of every £1</b>
        <span>Who gave to which party{to ? `, in the 12 months to ${formatDate(to)}` : ""}. The thicker the ribbon, the more money. {shortName(top.key)} received the most. Press a ribbon or a name to see who is behind it.</span>
      </figcaption>
      <div className="mfl-units" role="group" aria-label="Show the amounts as">
        {UNITS.map(([key, label]) => <button key={key} type="button" aria-pressed={unit === key} onClick={() => setUnit(key)}>{label}</button>)}
      </div>
      <div className="mfl-totals"><span>Given by</span><span>Received by</span></div>
      <div ref={ref} className="mfl-stage" style={{ height: layout.height }}>
        {width > 0 && (
          <>
            <svg width={width} height={layout.height} viewBox={`0 0 ${width} ${layout.height}`} aria-hidden="true" focusable="false">
              {layout.ribbons.map((r, i) => {
                const at = { type: r.type, party: r.party };
                return (
                  <g key={`${r.type}-${r.party}`} className="mfl-flow" data-state={lit ? (touches(r, lit) ? "on" : "off") : undefined} style={{ "--c": colour(r.party) }}
                    onPointerEnter={() => setHover(at)} onPointerLeave={() => setHover(null)} onClick={() => show(at)}>
                    <path className="mfl-ribbon" d={ribbon(x0, r.y0, x1, r.y1, r.h)} />
                    {r.h >= 3 && <FlowDashes x0={x0} y0={r.y0} x1={x1} y1={r.y1} h={r.h} seed={i} />}
                  </g>
                );
              })}
              {layout.types.map((n) => <rect key={n.key} className="mfl-core" x={labelW} y={n.y} width={bar} height={n.h} rx="2" />)}
              {layout.parties.map((n) => <rect key={n.key} x={x1} y={n.y} width={bar} height={n.h} rx="2" fill={colour(n.key)} />)}
            </svg>
            {labels(layout.types, "in", "type", (n) => n.label)}
            {labels(layout.parties, "out", "party", (n) => shortName(n.key))}
          </>
        )}
      </div>
      <div className="mfl-foot">
        <p>{shortMoney(flow.total)} given by donors in all. Public money paid to parties is not included.</p>
        {!still && <button type="button" onClick={() => setPaused((p) => !p)}>{paused ? "Play the flow" : "Pause the flow"}</button>}
      </div>
      {open && <Box item={boxFor(open)} onClose={() => setOpen(null)} returnFocusRef={opener} />}
    </figure>
  );
}

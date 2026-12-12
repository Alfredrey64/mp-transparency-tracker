/** @jsxImportSource react */
import { useState } from "react";
import { useGo } from "./useGo";
import Unfold from "../Unfold";
import { CompanyMark, FaceStack, HolderStat } from "./HoldingsBits";
import { HolderGrid, Tags } from "./HoldingsCompany";
import { useMpPages } from "../../lib/useMpPages";
import { industryOf, INDUSTRY_COLOURS } from "../../lib/companyIndustry";
import { displayName } from "../../lib/holdingsView";
import { MP_COLOUR, PEER_COLOUR } from "../../lib/holdingsLookup";
import "../../holdings.css";
import { counted } from "../../lib/format";

// The pictures on the Shares and investments page. Each is drawn from the same numbers the words beside it state, plays once when it scrolls into view, and is hidden from
// screen readers where the text already says the same.
//   RuleGates     what each House's rule asks for, as a slice of a company and a pile of pounds.
//   CompanyRace   the companies most often declared, as bars split into MPs and peers; pressing one opens who declares it, in place.
//   SpreadColumns how many holdings each member declares, as columns.

const n = (v) => Number(v ?? 0).toLocaleString("en-GB");

// Two rules, drawn. The slice is 15% of a ring; the pile is a stack of coins.
export function RuleGates({ lordsKinds }) {
  const [ref, go] = useGo(0.3);
  return (
    <div ref={ref} className="hxa hxa-gates" data-go={go}>
      <section className="hxa-gate" style={{ "--c": MP_COLOUR }}>
        <h3>MPs: the Commons register</h3>
        <div className="hxa-gate-row">
          <svg viewBox="0 0 100 100" className="hxa-ring" role="img" aria-label="A ring with 15 percent of it filled in">
            <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(120,130,150,0.18)" strokeWidth="14" />
            <circle cx="50" cy="50" r="38" fill="none" stroke="var(--c)" strokeWidth="14" pathLength="100" strokeDasharray="15 85" transform="rotate(-90 50 50)" className="hxa-slice" />
            <text x="50" y="56" textAnchor="middle" className="hxa-ring-text">15%</text>
          </svg>
          <p><strong>More than 15%</strong> of a company's shares</p>
        </div>
        <div className="hxa-gate-or" aria-hidden="true">or</div>
        <div className="hxa-gate-row">
          <svg viewBox="0 0 100 100" className="hxa-coins" role="img" aria-label="A pile of coins">
            {[0, 1, 2, 3, 4].map((k) => <ellipse key={k} cx="50" cy={78 - k * 11} rx="30" ry="8.5" className="hxa-coin" style={{ "--k": k }} />)}
          </svg>
          <p><strong>Any other holding worth more than £70,000</strong></p>
        </div>
      </section>
      <section className="hxa-gate" style={{ "--c": PEER_COLOUR }}>
        <h3>Peers: the Lords register</h3>
        <ol className="hxa-kinds">
          {lordsKinds.map((k, i) => (
            <li key={k.letter} style={{ "--i": i }}><b aria-hidden="true">{k.letter}</b><span>{k.text}</span></li>
          ))}
        </ol>
      </section>
    </div>
  );
}

// Bars drawn to one scale, each split into the MPs and the peers who declare the company. A bar is a button: it fills the search below with the company's name.
export function CompanyRace({ items, people }) {
  const [ref, go] = useGo(0.15);
  const [open, setOpen] = useState(null);
  const mpIds = useMpPages(open !== null);
  const top = Math.max(1, ...items.map((g) => g.holders));
  return (
    <figure ref={ref} className="hxa hxa-race" data-go={go}>
      <p className="hxa-key" aria-hidden="true"><span style={{ "--c": MP_COLOUR }}>MPs</span><span style={{ "--c": PEER_COLOUR }}>Peers</span></p>
      <ol>
        {items.map((g, i) => {
          const industry = industryOf(g.name, g.description, g.key).industry;
          const isOpen = open === g.key;
          return (
            <li key={g.key} style={{ "--i": i, "--ind": INDUSTRY_COLOURS[industry] }} data-open={isOpen || undefined}>
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : g.key)} aria-label={`${g.name}: ${g.mps} ${g.mps === 1 ? "MP" : "MPs"} and ${g.peers} ${g.peers === 1 ? "peer" : "peers"}. ${isOpen ? "Hide" : "Show"} who declares it`}>
                <CompanyMark k={g.key} name={g.name} size={48} />
                <span className="hxa-name">
                  <b>{displayName(g.name).title}</b>
                  <Tags industry={industry} description={g.description} />
                  <FaceStack people={[...new Set(g.rows.filter((r) => !r.ended).map((r) => r.p))].map((p) => people[p])} max={6} size={26} />
                </span>
                <span className="hxa-bar" aria-hidden="true">
                  <i className="m" style={{ "--w": `${(g.mps / top) * 100}%` }} />
                  <i className="p" style={{ "--w": `${(g.peers / top) * 100}%` }} />
                </span>
                <HolderStat holders={g.holders} mps={g.mps} peers={g.peers} />
              </button>
              <Unfold open={isOpen}><HolderGrid g={g} people={people} mpIds={mpIds} /></Unfold>
            </li>
          );
        })}
      </ol>
      <figcaption>Each bar is the number of members with a current holding in the company, MPs in blue and peers in gold. Press a company to see who declares it.</figcaption>
    </figure>
  );
}

// Columns: how many members declare 1, 2, 3 to 5 ... holdings. MPs and peers are stacked in each column.
export function SpreadColumns({ buckets }) {
  const [ref, go] = useGo(0.25);
  const top = Math.max(1, ...buckets.map((b) => b.C + b.L));
  return (
    <figure ref={ref} className="hxa hxa-spread" data-go={go}>
      <p className="hxa-key" aria-hidden="true"><span style={{ "--c": MP_COLOUR }}>MPs</span><span style={{ "--c": PEER_COLOUR }}>Peers</span></p>
      <ol>
        {buckets.map((b, i) => (
          <li key={b.label} style={{ "--i": i }} aria-label={`${b.label} holdings: ${counted(b.C, "MP")} and ${counted(b.L, "peer")}`}>
            <span className="hxa-col" aria-hidden="true">
              <span className="hxa-stack" style={{ "--h": `${((b.C + b.L) / top) * 100}%` }}>
                <i className="p" style={{ flexGrow: b.L }} />
                <i className="m" style={{ flexGrow: b.C }} />
              </span>
            </span>
            <b>{n(b.C + b.L)}</b>
            <small>{b.label}</small>
          </li>
        ))}
      </ol>
      <figcaption>The figure over each column is the number of members who declare that many current holdings, MPs in blue and peers in gold.</figcaption>
    </figure>
  );
}

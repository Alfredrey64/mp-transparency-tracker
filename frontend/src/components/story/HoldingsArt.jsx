/** @jsxImportSource react */
import { useGo } from "./useGo";
import { badgeHue } from "../../lib/holdingsView";
import "../../holdings.css";

// The pictures on the Shares and investments page. Each is drawn from the same numbers the words beside it state, plays once when it scrolls into view, and is hidden from
// screen readers where the text already says the same.
//   HouseDots     one dot for every MP and every peer; the ones who declare a holding light up.
//   RuleGates     what each House's rule asks for, as a slice of a company and a pile of pounds.
//   CompanyRace   the companies most often declared, as bars split into MPs and peers; pressing one searches the list below for it.
//   SpreadColumns how many holdings each member declares, as columns.

const n = (v) => Number(v ?? 0).toLocaleString("en-GB");
const scatter = (i, salt) => { const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return x - Math.floor(x); };
const MP_COLOUR = "#2C7DA0";
const PEER_COLOUR = "#B7791F";

// What the page's other parts call to search the list for a company (see HoldingsExplorer).
function searchFor(name) {
  window.dispatchEvent(new CustomEvent("holdings-search", { detail: name }));
  document.getElementById("holdings-list")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}

function Panel({ label, noun, total, declaring, colour, delay }) {
  const share = total ? Math.round((declaring / total) * 100) : 0;
  return (
    <section className="hxa-house" style={{ "--c": colour }} aria-label={label}>
      <header>
        <b>{share}%</b>
        <span><strong>{n(declaring)}</strong> of {n(total)} {noun} declare a holding</span>
      </header>
      <div className="hxa-dots" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <i key={i} className={i < declaring ? "on" : undefined} style={{ "--k": i, "--dx": `${Math.round((scatter(i, delay) - 0.5) * 120)}px`, "--dy": `${Math.round((scatter(i, delay + 1) - 0.5) * 90)}px` }} />
        ))}
      </div>
    </section>
  );
}

export function HouseDots({ commons, lords }) {
  const [ref, go] = useGo(0.25);
  if (!commons.total || !lords.total) return null;
  return (
    <figure ref={ref} className="hxa hxa-houses" data-go={go}>
      <div className="hxa-pair">
        <Panel label="MPs" noun="MPs" total={commons.total} declaring={commons.declaring} colour={MP_COLOUR} delay={1} />
        <Panel label="Peers" noun="peers" total={lords.total} declaring={lords.declaring} colour={PEER_COLOUR} delay={3} />
      </div>
      <figcaption>
        One dot for each member of each House. A coloured dot is a member with at least one share or investment on the register today. The two Houses ask for different things before a holding must be declared (below), so the two shares are not a like-for-like comparison.
      </figcaption>
    </figure>
  );
}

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
export function CompanyRace({ items }) {
  const [ref, go] = useGo(0.15);
  const top = Math.max(1, ...items.map((g) => g.holders));
  return (
    <figure ref={ref} className="hxa hxa-race" data-go={go}>
      <p className="hxa-key" aria-hidden="true"><span style={{ "--c": MP_COLOUR }}>MPs</span><span style={{ "--c": PEER_COLOUR }}>Peers</span></p>
      <ol>
        {items.map((g, i) => (
          <li key={g.key} style={{ "--i": i }}>
            <button type="button" onClick={() => searchFor(g.name)} aria-label={`${g.name}: ${g.mps} ${g.mps === 1 ? "MP" : "MPs"} and ${g.peers} ${g.peers === 1 ? "peer" : "peers"}. Show who declares it`}>
              <span className="hxa-badge" aria-hidden="true" style={{ "--h": badgeHue(g.key) }}>{g.name.trim().charAt(0).toUpperCase()}</span>
              <span className="hxa-name">{g.name}</span>
              <span className="hxa-bar" aria-hidden="true">
                <i className="m" style={{ "--w": `${(g.mps / top) * 100}%` }} />
                <i className="p" style={{ "--w": `${(g.peers / top) * 100}%` }} />
              </span>
              <span className="hxa-num"><b>{g.holders}</b><small>{g.mps > 0 ? `${g.mps} MP${g.mps === 1 ? "" : "s"}` : ""}{g.mps > 0 && g.peers > 0 ? ", " : ""}{g.peers > 0 ? `${g.peers} peer${g.peers === 1 ? "" : "s"}` : ""}</small></span>
            </button>
          </li>
        ))}
      </ol>
      <figcaption>Each bar is the number of members with a current holding in the company, MPs in blue and peers in gold. Press a bar to look the company up in the list below.</figcaption>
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
          <li key={b.label} style={{ "--i": i }} aria-label={`${b.label} holdings: ${b.C} MPs and ${b.L} peers`}>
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

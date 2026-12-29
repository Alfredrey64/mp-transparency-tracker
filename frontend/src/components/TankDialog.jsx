/** @jsxImportSource react */
import { useRef, useState } from "react";
import { useDialog } from "../lib/useDialog";
import { useExit } from "../lib/useExit";
import { charityLine } from "../lib/charityView";
import { TANK_PROFILES, PROFILES_READ } from "../data/thinkTankProfiles";
import { TankLogo } from "./TankLogo";
import CloseX from "./CloseX";
import "../entries.css";

// The box that opens when a think tank is pressed: what it does, who runs it, what is known about its money, and where each part was read.
const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>;

function Person({ p }) {
  const [broken, setBroken] = useState(false);
  return (
    <li>
      <span className="tt-person-face" aria-hidden="true">
        {p.photo && !broken ? <img src={`/people/${p.photo}.webp`} alt="" width="56" height="56" decoding="async" onError={() => setBroken(true)} /> : p.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
      </span>
      <span><b>{p.name}</b>{p.title && <i>{p.title}</i>}<small>{p.role}</small></span>
    </li>
  );
}

export default function TankDialog({ tank, grade, gradeMeans, colour, finding, charity, onClose, returnFocusRef }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const [closing, close] = useExit(onClose);
  useDialog({ open: true, onClose: close, panelRef, returnFocusRef, initialFocusRef: closeRef });
  const p = TANK_PROFILES[tank];
  const photos = p.people.some((x) => x.photo);
  return (
    <div className="en-layer" data-closing={closing || undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div ref={panelRef} className="en-box tt-box" role="dialog" aria-modal="true" aria-labelledby="tt-h" tabIndex={-1} style={{ "--ec": colour }}>
        <div className="en-top">
          <span className="en-label">Grade {grade} for openness about money</span>
          <button ref={closeRef} type="button" className="en-x" aria-label="Close" onClick={close}><CloseX size={16} /></button>
        </div>
        <header className="tt-box-head">
          <TankLogo name={tank} size={64} />
          <div>
            <h2 id="tt-h">{tank}</h2>
            <p className="en-sub">Founded {p.founded}{p.by ? ` by ${p.by}` : ""}</p>
          </div>
        </header>
        <section><h3>What it does</h3><p>{p.does}</p></section>
        <section><h3>Known for</h3><p>{p.known}</p></section>
        <section>
          <h3>Who runs it</h3>
          <ul className="tt-people">{p.people.map((x) => <Person key={x.name} p={x} />)}</ul>
          {photos && <p className="en-sub">Portraits: UK Parliament, CC BY 3.0.</p>}
        </section>
        <section>
          <h3>Its money</h3>
          <p>{gradeMeans}. {finding}</p>
          {charity && <p className="tt-box-money">Registered charity <a href={charity.url} target="_blank" rel="noreferrer">{charity.number}{NEW_TAB}</a>. {charityLine(charity)} The register does not say who gave the money.</p>}
        </section>
        <p className="en-sub">Read on {PROFILES_READ} from {p.sources.map((s, i) => <span key={s.url}>{i > 0 && ", "}<a href={s.url} target="_blank" rel="noreferrer">{s.label} ↗{NEW_TAB}</a></span>)}.</p>
      </div>
    </div>
  );
}

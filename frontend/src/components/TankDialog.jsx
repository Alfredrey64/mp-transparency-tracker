/** @jsxImportSource react */
import { useRef, useState } from "react";
import { useDialog } from "../lib/useDialog";
import { useExit } from "../lib/useExit";
import { charityLine } from "../lib/charityView";
import { TANK_PROFILES, PROFILES_READ } from "../data/thinkTankProfiles";
import { TANK_BRIEFS, BRIEFS_READ } from "../data/thinkTankBriefs";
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
        {p.photo && !broken ? <img src={p.photo.startsWith("https:") ? p.photo : `/people/${p.photo}.webp`} alt="" width="56" height="56" decoding="async" onError={() => setBroken(true)} /> : p.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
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
  // Seven are looked at closely; every other rated think tank has a shorter entry with the same headings.
  const full = TANK_PROFILES[tank];
  const p = full ?? { ...TANK_BRIEFS[tank], people: TANK_BRIEFS[tank].people ?? [], sources: [TANK_BRIEFS[tank].source] };
  const credits = p.people.filter((x) => x.credit);
  const parliament = full && p.people.some((x) => x.photo);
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
            {p.founded && <p className="en-sub">Founded {p.founded}{p.by ? ` by ${p.by}` : ""}</p>}
          </div>
        </header>
        <section><h3>What it does</h3><p>{p.does}</p></section>
        {p.known && <section><h3>Known for</h3><p>{p.known}</p></section>}
        {p.people.length > 0 && (
          <section>
            <h3>Who runs it</h3>
            <ul className="tt-people">{p.people.map((x) => <Person key={x.name} p={x} />)}</ul>
            {parliament && <p className="en-sub">Portraits: UK Parliament, CC BY 3.0.</p>}
            {credits.length > 0 && <p className="en-sub">Photos: {credits.map((x) => `${x.name} (${x.credit})`).join("; ")}.</p>}
          </section>
        )}
        <section>
          <h3>Who funds it</h3>
          {p.money && <p>{p.money}</p>}
          <p>Who Funds You? grade {grade}: {gradeMeans}.{finding ? ` ${finding}` : ""}</p>
          {charity && <p className="tt-box-money">Registered charity <a href={charity.url} target="_blank" rel="noreferrer">{charity.number}{NEW_TAB}</a>. {charityLine(charity)} The register does not say who gave the money.</p>}
        </section>
        <p className="en-sub">Read on {full ? PROFILES_READ : BRIEFS_READ} from {p.sources.map((s, i) => <span key={s.url}>{i > 0 && ", "}<a href={s.url} target="_blank" rel="noreferrer">{s.label} ↗{NEW_TAB}</a></span>)}.</p>
      </div>
    </div>
  );
}

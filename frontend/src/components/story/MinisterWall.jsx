/** @jsxImportSource react */
import { useRef, useState } from "react";
import MinisterFace from "./MinisterFace";
import { jobsOf, sectionsOf } from "../../lib/ministersView";

// Every minister on the list as a face. The ones that match what is being looked for stay lit; a ring marks those who list family interests. One tab stop for the whole wall, moved
// with the arrow keys, so a keyboard does not have to step through more than a hundred faces.
export default function MinisterWall({ ministers, lit, picked, onPick }) {
  const [over, setOver] = useState(null);
  const [at, setAt] = useState(0);
  const wall = useRef(null);
  const told = over ?? ministers.find((m) => m.id === picked) ?? null;
  const total = told ? sectionsOf(told).reduce((n, s) => n + s.items.length, 0) : 0;

  function onKeyDown(e) {
    const faces = [...wall.current.querySelectorAll("button")];
    const across = faces.filter((f) => f.parentElement.offsetTop === faces[0].parentElement.offsetTop).length;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: across, ArrowUp: -across }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = Math.max(0, Math.min(faces.length - 1, at + step));
    setAt(next);
    faces[next].focus();
  }

  return (
    <div className="mw">
      <ul className="mw-wall" ref={wall} onKeyDown={onKeyDown} onMouseLeave={() => setOver(null)} aria-label="Every minister on the list. Choose one to see what they have declared.">
        {ministers.map((m, i) => (
          <li key={m.id} style={{ "--i": i }}>
            <button
              type="button"
              tabIndex={i === at ? 0 : -1}
              data-lit={lit.has(m.id) ? "1" : "0"}
              data-family={m.interests.family?.length ? "1" : "0"}
              aria-pressed={picked === m.id}
              aria-label={`${m.name}, ${jobsOf(m)[0]}${m.interests.family?.length ? ", lists family interests" : ""}`}
              onClick={() => { setAt(i); onPick(m.id); }}
              onMouseEnter={() => setOver(m)}
              onFocus={() => { setAt(i); setOver(m); }}
              onBlur={() => setOver(null)}
            >
              <MinisterFace minister={m} small />
            </button>
          </li>
        ))}
      </ul>
      <p className="mw-readout" aria-hidden="true">
        {told ? (
          <><b>{told.name}</b><span>{jobsOf(told)[0]}</span><em>{total} listed{told.interests.family?.length ? `, ${told.interests.family.length} about family` : ""}</em></>
        ) : (
          <><span className="mw-key"><i />Ringed faces list family interests</span><span>Choose a face to see what they have declared</span></>
        )}
      </p>
    </div>
  );
}

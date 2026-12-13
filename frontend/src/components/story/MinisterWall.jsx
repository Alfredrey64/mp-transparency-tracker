/** @jsxImportSource react */
import { useMemo, useRef, useState } from "react";
import MinisterFace from "./MinisterFace";
import { jobsOf, sectionsOf, standingOf, ringOf, wallGroups } from "../../lib/ministersView";

// The face nearest to this one in the row above or below, wherever that row is (the next party or the other House included).
function faceInRow(faces, from, down) {
  const here = faces[from].getBoundingClientRect();
  const beyond = faces.map((f, i) => ({ i, r: f.getBoundingClientRect() })).filter(({ r }) => (down ? r.top > here.top + here.height / 2 : r.top < here.top - here.height / 2));
  if (!beyond.length) return from;
  const row = down ? Math.min(...beyond.map((b) => b.r.top)) : Math.max(...beyond.map((b) => b.r.top));
  return beyond.filter((b) => Math.abs(b.r.top - row) < here.height / 2).sort((a, b) => Math.abs(a.r.left - here.left) - Math.abs(b.r.left - here.left))[0].i;
}

// Every minister on the list as a face, set out by the House they sit in and then by party, with the party's colour round each. The faces that match what is being looked for stay lit,
// and a gold dot marks those who list family interests. One tab stop for the whole diagram, moved with the arrow keys, so a keyboard does not have to step through more than a hundred faces.
export default function MinisterWall({ ministers, lit, picked, onPick, onShowAll, onFamily }) {
  const [over, setOver] = useState(null);
  const [at, setAt] = useState(0);
  const wall = useRef(null);
  const houses = useMemo(() => wallGroups(ministers), [ministers]);
  const order = useMemo(() => houses.flatMap((h) => h.parties.flatMap((p) => p.members)), [houses]);
  const told = over ?? ministers.find((m) => m.id === picked) ?? null;
  const total = told ? sectionsOf(told).reduce((n, s) => n + s.items.length, 0) : 0;

  function onKeyDown(e) {
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const faces = [...wall.current.querySelectorAll("button")];
    const next = e.key === "ArrowRight" ? Math.min(faces.length - 1, at + 1) : e.key === "ArrowLeft" ? Math.max(0, at - 1) : faceInRow(faces, at, e.key === "ArrowDown");
    setAt(next);
    faces[next].focus();
  }

  return (
    <div className="mw">
      <p className="mw-key"><i aria-hidden="true" />These are government ministers only, so the opposition is not here. A gold dot marks a minister who lists family interests.{onFamily && <> <button type="button" onClick={onFamily}>What about other MPs&apos; and peers&apos; families?</button></>}</p>
      <div className="mw-houses" ref={wall} onKeyDown={onKeyDown} onMouseLeave={() => setOver(null)}>
        {houses.map((house) => (
          <section key={house.house} className="mw-house" data-house={house.house} aria-labelledby={`mw-house-${house.house}`}>
            <h2 id={`mw-house-${house.house}`}>{house.title}<b>{house.count} {house.count === 1 ? "minister" : "ministers"}</b></h2>
            {house.parties.map((party) => (
              <div key={party.party} className="mw-party" style={ringOf(party.members[0])}>
                <h3><i aria-hidden="true" />{party.label}<b>{party.members.length}</b></h3>
                <ul className="mw-wall">
                  {party.members.map((m) => {
                    const i = order.indexOf(m);
                    const family = m.interests.family?.length;
                    return (
                      <li key={m.id ?? m.name} style={{ "--i": i }}>
                        <button
                          type="button"
                          tabIndex={i === at ? 0 : -1}
                          data-lit={lit.has(m.id) ? "1" : "0"}
                          data-family={family ? "1" : "0"}
                          aria-pressed={picked === m.id}
                          aria-label={`${m.name}, ${standingOf(m)}, ${jobsOf(m)[0]}${family ? ", lists family interests" : ""}`}
                          onClick={() => { setAt(i); onPick(m.id); }}
                          onMouseEnter={() => setOver(m)}
                          onFocus={() => { setAt(i); setOver(m); }}
                          onBlur={() => setOver(null)}
                        >
                          <MinisterFace minister={m} small />
                          {family ? <i className="mw-dot" aria-hidden="true" /> : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </section>
        ))}
      </div>
      {/* Always here, so that pointing at a face never adds or removes a strip and moves the page under the pointer. */}
      <div className="mw-readout">
        <p aria-hidden="true">
          {told
            ? <><span className="mw-line"><b>{told.name}</b><span>{standingOf(told)}</span><em>{total} listed{told.interests.family?.length ? `, ${told.interests.family.length} about family` : ""}</em></span><span className="mw-job">{jobsOf(told)[0]}</span></>
            : <span>Choose a face to see who it is and what they have declared.</span>}
        </p>
        {lit.size < ministers.length && <button type="button" onClick={onShowAll}>{lit.size} of {ministers.length} lit. Show everyone</button>}
      </div>
    </div>
  );
}

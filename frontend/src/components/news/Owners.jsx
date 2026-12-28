/** @jsxImportSource react */
// "Who owns the news": ribbons from each owner with more than one title to those titles, then every other outlet and its owner by kind. Pressing an outlet opens its box.
import { useEffect, useMemo, useRef, useState } from "react";
import { OWNERS, OWNER_KINDS, STAKES, PROFILES_CHECKED } from "../../data/outletProfiles";
import { layout, sharedOwners } from "../../lib/ownerMap";
import { OutletMark } from "./bits";
import { NAMES, day } from "./words";
import GetToKnow from "./GetToKnow";
import CloseX from "../CloseX";
import "./owners.css";

const colourOf = (owner) => OWNER_KINDS[OWNERS[owner].kind].colour;

function Ribbons({ map, onOutlet }) {
  const [hover, setHover] = useState(null); // { owner } or { outlet } under the mouse or keyboard
  const [pinned, setPinned] = useState(null); // an owner pressed, held until pressed again
  const on = hover ?? pinned;
  const press = (id) => { if (pinned?.owner === id) { setPinned(null); setHover(null); } else setPinned({ owner: id }); };
  const lit = (l) => !on || l.owner === on.owner || l.outlet === on.outlet;
  const nodeLit = (side, id) => !on || map.links.some((l) => l[side] === id && lit(l));
  const point = (value) => ({ onPointerEnter: (e) => { if (e.pointerType === "mouse") setHover(value); }, onPointerLeave: (e) => { if (e.pointerType === "mouse") setHover(null); }, onFocus: () => setHover(value), onBlur: () => setHover(null) });
  return (
    <div className="ow-map" data-on={on ? "1" : undefined} style={{ height: map.height }}>
      <svg aria-hidden="true" viewBox={`0 0 100 ${map.height}`} preserveAspectRatio="none" width="100%" height={map.height}>
        {map.links.map((l) => <path key={`${l.owner}-${l.outlet}`} data-lit={lit(l) ? "1" : undefined} d={`M 0 ${l.y1} C 50 ${l.y1}, 50 ${l.y2}, 100 ${l.y2}`} stroke={colourOf(l.owner)} strokeWidth={l.w} fill="none" vectorEffect="non-scaling-stroke" />)}
      </svg>
      <ul className="ow-col" data-side="owner" aria-label="Owners">
        {map.owners.map((o) => {
          const titles = map.links.filter((l) => l.owner === o.id).map((l) => `${NAMES[l.outlet]}${l.share ? ` (${l.share}%)` : ""}`);
          return (
            <li key={o.id} style={{ top: o.y }} data-lit={nodeLit("owner", o.id) ? "1" : undefined}>
              <button type="button" style={{ "--oc": colourOf(o.id) }} aria-pressed={pinned?.owner === o.id} aria-label={`${OWNERS[o.id].name}: ${titles.join(", ")}`} onClick={() => press(o.id)} {...point({ owner: o.id })}>
                <b>{OWNERS[o.id].name}</b>
              </button>
            </li>
          );
        })}
      </ul>
      <ul className="ow-col" data-side="outlet" aria-label="Outlets">
        {map.outlets.map((o) => (
          <li key={o.key} style={{ top: o.y }} data-lit={nodeLit("outlet", o.key) ? "1" : undefined}>
            <button type="button" aria-haspopup="dialog" onClick={(e) => onOutlet(o.key, e.currentTarget)} {...point({ outlet: o.key })}>
              <OutletMark source={o.key} size={30} />
              <span><b>{NAMES[o.key]}</b></span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Box({ source, onClose }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current && !ref.current.open) ref.current.showModal(); }, [source]);
  return (
    <dialog ref={ref} className="ow-box" aria-label={`Get to know ${NAMES[source]}`} onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      <div>
        <button type="button" className="ow-shut" aria-label="Close" onClick={() => ref.current.close()}><CloseX /></button>
        <GetToKnow source={source} />
      </div>
    </dialog>
  );
}

export default function Owners() {
  const map = useMemo(() => layout(STAKES), []);
  const [open, setOpen] = useState(null);
  const opener = useRef(null);
  const show = (key, from) => { opener.current = from; setOpen(key); };
  const close = () => { setOpen(null); opener.current?.focus({ preventScroll: true }); };
  const shared = sharedOwners(STAKES);
  const rest = Object.keys(STAKES).filter((k) => !map.keys.includes(k));
  const kinds = Object.entries(OWNER_KINDS).map(([kind, meta]) => ({ kind, ...meta, outlets: rest.filter((k) => OWNERS[STAKES[k][0][0]].kind === kind) })).filter((g) => g.outlets.length);
  return (
    <div className="ow">
      <section className="ow-card" aria-labelledby="ow-shared">
        <h2 id="ow-shared">A few owners, many titles</h2>
        <p>{shared.size} owners have a stake in more than one of the {Object.keys(STAKES).length} outlets read here. With those who share a title with them, they account for {map.keys.length}. Press an owner to trace their titles, or a title to get to know it.</p>
        <Ribbons map={map} onOutlet={show} />
        <dl className="ow-split" aria-label="Titles owned in shares">
          {map.keys.filter((k) => STAKES[k].some(([, share]) => share)).map((k) => (
            <div key={k}>
              <dt>{NAMES[k]}</dt>
              {[...STAKES[k]].sort((a, b) => b[1] - a[1]).map(([owner, share]) => <dd key={owner} style={{ "--oc": colourOf(owner) }}><b>{share}%</b> {OWNERS[owner].short ?? OWNERS[owner].name}</dd>)}
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="ow-rest">
        <h2 id="ow-rest">Everyone else</h2>
        {kinds.map((g) => (
          <div key={g.kind} className="ow-kind" style={{ "--oc": g.colour }}>
            <h3>{g.label}</h3>
            <ul>
              {g.outlets.map((k) => (
                <li key={k}>
                  <button type="button" aria-haspopup="dialog" onClick={(e) => show(k, e.currentTarget)}>
                    <OutletMark source={k} size={38} />
                    <span>
                      <b>{NAMES[k]}</b>
                      <span className="ow-by">{STAKES[k].map(([owner]) => OWNERS[owner].name).join(" and ")}</span>
                      {STAKES[k].some(([owner]) => OWNERS[owner].note) && <small>{STAKES[k].map(([owner]) => OWNERS[owner].note).filter(Boolean).join(". ")}</small>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <p className="ow-note">Shares are shown where a source gave one, and owners are as each outlet’s box records them. Checked {day(PROFILES_CHECKED)}; sources are listed in each box. Ownership changes, so check before quoting.</p>
      {open && <Box source={open} onClose={close} />}
    </div>
  );
}

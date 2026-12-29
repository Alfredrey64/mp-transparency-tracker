/** @jsxImportSource react */
// "Who owns the news": ribbons from each owner with more than one title to those titles, then every outlet with its owner and whoever runs it. Pressing an owner
// or an outlet opens a box about it.
import { useEffect, useMemo, useRef, useState } from "react";
import { OWNERS, OWNER_KINDS, STAKES, titlesOf } from "../../data/outletOwners";
import { PROFILES_CHECKED } from "../../data/outletProfiles";
import { layout, sharedOwners } from "../../lib/ownerMap";
import { Face, OutletMark, OwnerMark } from "./bits";
import { GROUPS, NAMES, day } from "./words";
import GetToKnow from "./GetToKnow";
import AboutOwner from "./AboutOwner";
import AboutPerson from "./AboutPerson";
import Directory from "./Directory";
import { everyone, placeOf } from "./people";
import { preloadDossiers } from "../../lib/newsDossiers";
import CloseX from "../CloseX";
import { useGrow } from "../../lib/useGrow";
import "./owners.css";

const colourOf = (owner) => OWNER_KINDS[OWNERS[owner].kind].colour;

function Ribbons({ map, onOpen }) {
  const [on, setOn] = useState(null); // { owner } or { outlet } under the mouse or keyboard
  const lit = (l) => !on || l.owner === on.owner || l.outlet === on.outlet;
  const nodeLit = (side, id) => !on || map.links.some((l) => l[side] === id && lit(l));
  const point = (value) => ({ onPointerEnter: (e) => { if (e.pointerType === "mouse") setOn(value); }, onPointerLeave: (e) => { if (e.pointerType === "mouse") setOn(null); }, onFocus: (e) => { if (e.target.matches(":focus-visible")) setOn(value); }, onBlur: () => setOn(null) });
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
              <button type="button" aria-haspopup="dialog" style={{ "--oc": colourOf(o.id) }} aria-label={`${OWNERS[o.id].name}: ${titles.join(", ")}`} onClick={(e) => onOpen({ owner: o.id }, e.currentTarget)} {...point({ owner: o.id })}>
                <b>{OWNERS[o.id].name}</b>
                <OwnerMark id={o.id} size={32} />
              </button>
            </li>
          );
        })}
      </ul>
      <ul className="ow-col" data-side="outlet" aria-label="Outlets">
        {map.outlets.map((o) => (
          <li key={o.key} style={{ top: o.y }} data-lit={nodeLit("outlet", o.key) ? "1" : undefined}>
            <button type="button" aria-haspopup="dialog" onClick={(e) => onOpen({ outlet: o.key }, e.currentTarget)} {...point({ outlet: o.key })}>
              <OutletMark source={o.key} size={30} />
              <span><b>{NAMES[o.key]}</b></span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// The logos behind a face: the newsroom someone runs, the titles an owner holds, or the company they lead.
const outletLogos = (keys) => keys.map((k) => ({ key: k, name: NAMES[k], node: <OutletMark source={k} size={28} /> }));
const logosFor = (person) => (person.outlets.length ? outletLogos(person.outlets) : person.owners.flatMap((id) => (OWNERS[id].kind === "person" ? outletLogos(titlesOf(id).map((t) => t.key)) : [{ key: id, name: OWNERS[id].name, wide: OWNERS[id].wide, node: <OwnerMark id={id} size={28} /> }])));

// One wall of faces at a time, two rows of it until the rest are asked for.
function Crew({ today, onOpen }) {
  const [tab, setTab] = useState(0);
  const [all, setAll] = useState(false);
  const lists = useMemo(() => {
    const people = everyone(today);
    const face = (person) => ({ key: person.name, name: person.name, line: `${person.role}, ${placeOf(person)}`, view: { person }, logos: logosFor(person), colour: person.owners.length ? colourOf(person.owners[0]) : GROUPS.find((g) => g.keys.includes(person.outlets[0]))?.colour });
    return [
      { title: "Running the newsrooms", items: people.filter((p) => p.outlets.length > 0).map(face) },
      { title: "The owners", items: Object.entries(OWNERS).filter(([id]) => titlesOf(id).length).map(([id, o]) => ({ key: id, id, name: o.name, line: o.line, view: { owner: id }, colour: colourOf(id), logos: o.mark ? [] : outletLogos(titlesOf(id).map((t) => t.key)) })) },
      { title: "Leading the owning companies", items: people.filter((p) => !p.outlets.length).map(face) },
    ];
  }, [today]);
  const { items } = lists[tab];
  const shown = all ? items : items.slice(0, 12);
  const grow = useGrow(`${tab}${all}`);
  return (
    <div className="ow-crew">
      <div className="ow-tabs" role="group" aria-label="Which people">
        {lists.map((l, i) => <button key={l.title} type="button" aria-pressed={i === tab} onClick={() => { setTab(i); setAll(false); }}>{l.title} <em>{l.items.length}</em></button>)}
      </div>
      <div ref={grow} style={{ display: "flow-root" }}>
        <ul className="ow-people" key={tab}>
          {shown.map((x, i) => (
            <li key={x.key} style={{ "--i": i % 12 }}>
              <button type="button" aria-haspopup="dialog" style={{ "--oc": x.colour }} onClick={(e) => onOpen(x.view, e.currentTarget)}>
                <span className="ow-face">
                  <span className="ow-ring">{x.id ? <OwnerMark id={x.id} size={68} /> : <Face name={x.name} size={68} />}</span>
                  <span className="ow-badges" aria-hidden="true">
                    {x.logos.slice(0, x.logos.length > 3 ? 2 : 3).map((l) => <span key={l.key} title={l.name} data-wide={l.wide || undefined}>{l.node}</span>)}
                    {x.logos.length > 3 && <em>+{x.logos.length - 2}</em>}
                  </span>
                </span>
                <b>{x.name}</b>
                <small>{x.line}</small>
              </button>
            </li>
          ))}
        </ul>
        {items.length > shown.length && <button type="button" className="ow-allbtn" onClick={() => setAll(true)}>Show all {items.length}</button>}
      </div>
    </div>
  );
}

function Box({ view, onOpen, onClose }) {
  const ref = useRef(null);
  useEffect(() => { if (!ref.current) return; if (!ref.current.open) ref.current.showModal(); ref.current.scrollTop = 0; }, [view]);
  const label = view.person ? `About ${view.person.name}` : view.owner ? `About ${OWNERS[view.owner].name}` : `Get to know ${NAMES[view.outlet]}`;
  return (
    <dialog ref={ref} className="ow-box" aria-label={label} onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      <div>
        <button type="button" className="ow-shut" aria-label="Close" onClick={() => ref.current.close()}><CloseX /></button>
        {view.person && <AboutPerson key={view.person.name} person={view.person} onOutlet={(key) => onOpen({ outlet: key })} onOwner={(id) => onOpen({ owner: id })} />}
        {view.owner && <AboutOwner key={view.owner} id={view.owner} onOutlet={(key) => onOpen({ outlet: key })} />}
        {view.outlet && <GetToKnow source={view.outlet} onOwner={(id) => onOpen({ owner: id })} />}
      </div>
    </dialog>
  );
}

export default function Owners() {
  const map = useMemo(() => layout(STAKES), []);
  const [view, setView] = useState(null); // { outlet } or { owner } shown in the box
  const opener = useRef(null);
  useEffect(() => { preloadDossiers(); }, []); // so a box opens with its whole story
  const open = (next, from) => { if (from) opener.current = from; setView(next); };
  const close = () => { setView(null); opener.current?.focus({ preventScroll: true }); };
  const today = new Date().toISOString().slice(0, 10);
  const shared = sharedOwners(STAKES);
  return (
    <div className="ow">
      <section className="ow-card" aria-labelledby="ow-shared">
        <p className="ow-badge">An example, not the whole picture</p>
        <h2 id="ow-shared">A few owners have many titles</h2>
        <p>Read it from left to right: an owner, then the news titles it has a stake in. It shows only the {shared.size} owners with more than one, covering {map.keys.length} of the {Object.keys(STAKES).length} outlets read here. All the others are under “Look up any outlet” below.</p>
        <Ribbons map={map} onOpen={open} />
        <details className="ow-shares">
          <summary>Who holds what share of the titles owned jointly</summary>
          <dl className="ow-split">
            {map.keys.filter((k) => STAKES[k].some(([, share]) => share)).map((k) => (
              <div key={k}>
                <dt>{NAMES[k]}</dt>
                {[...STAKES[k]].sort((a, b) => b[1] - a[1]).map(([owner, share]) => <dd key={owner} style={{ "--oc": colourOf(owner) }}><b>{share}%</b> {OWNERS[owner].short ?? OWNERS[owner].name}</dd>)}
              </div>
            ))}
          </dl>
        </details>
      </section>
      <section aria-labelledby="ow-all">
        <h2 id="ow-all">Look up any outlet</h2>
        <p className="ow-lead">Choose a logo to see who owns it and who runs it. There are four sorts of owner:</p>
        <Directory today={today} onOpen={open} />
      </section>
      <section aria-labelledby="ow-who">
        <h2 id="ow-who">The people behind the news</h2>
        <p className="ow-lead">Press a face to read who they are and what they did before.</p>
        <Crew today={today} onOpen={open} />
      </section>
      <p className="ow-note">Shares are shown where a source gave one. Checked {day(PROFILES_CHECKED)}; sources and photo credits are in each box. People and owners change, so check before quoting.</p>
      {view && <Box view={view} onOpen={open} onClose={close} />}
    </div>
  );
}

/** @jsxImportSource react */
// "Who owns the news": ribbons from each owner with more than one title to those titles, then every outlet with its owner and whoever runs it. Pressing an owner
// or an outlet opens a box about it.
import { useEffect, useMemo, useRef, useState } from "react";
import { OWNERS, OWNER_KINDS, STAKES, titlesOf } from "../../data/outletOwners";
import { PROFILES, PROFILES_CHECKED } from "../../data/outletProfiles";
import { layout, sharedOwners } from "../../lib/ownerMap";
import { Face, OutletMark, OwnerMark } from "./bits";
import { GROUPS, NAMES, day, inPost } from "./words";
import GetToKnow from "./GetToKnow";
import AboutOwner from "./AboutOwner";
import AboutPerson from "./AboutPerson";
import { everyone, placeOf } from "./people";
import { preloadDossiers } from "../../lib/newsDossiers";
import CloseX from "../CloseX";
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

// one outlet's card: its owner or owners, and the first person named as running it
function Card({ source, today, onOpen }) {
  const p = PROFILES[source];
  const stakes = STAKES[source];
  const [first] = stakes;
  const several = stakes.length > 1;
  const boss = inPost(p.people, today)[0];
  return (
    <button type="button" className="ow-outlet" aria-haspopup="dialog" style={{ "--oc": colourOf(first[0]) }} onClick={(e) => onOpen({ outlet: source }, e.currentTarget)}>
      <span className="ow-top">
        <OutletMark source={source} size={44} />
        <span><b>{NAMES[source]}</b><small>{p.kind}</small></span>
      </span>
      <span className="ow-row">
        <span className="ow-marks">{stakes.map(([id]) => <OwnerMark key={id} id={id} size={38} />)}</span>
        <span>
          <em>Owned by</em>
          <b>{stakes.map(([id]) => (several ? OWNERS[id].short ?? OWNERS[id].name : OWNERS[id].name)).join(", ")}</b>
          {!several && <small>{OWNERS[first[0]].line}</small>}
        </span>
      </span>
      <span className="ow-row">
        <span className="ow-marks">{boss ? <Face name={boss.name} size={38} /> : <span className="ow-nobody" aria-hidden="true">?</span>}</span>
        <span>
          <em>{boss ? boss.role : "Editor"}</em>
          <b>{boss ? boss.name : "Post empty"}</b>
        </span>
      </span>
    </button>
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
        <h2 id="ow-shared">A few owners, many titles</h2>
        <p>{shared.size} owners have a stake in more than one of the {Object.keys(STAKES).length} outlets read here. With those who share a title with them, they account for {map.keys.length}. Press any name to find out who or what it is.</p>
        <Ribbons map={map} onOpen={open} />
        <dl className="ow-split" aria-label="Titles owned in shares">
          {map.keys.filter((k) => STAKES[k].some(([, share]) => share)).map((k) => (
            <div key={k}>
              <dt>{NAMES[k]}</dt>
              {[...STAKES[k]].sort((a, b) => b[1] - a[1]).map(([owner, share]) => <dd key={owner} style={{ "--oc": colourOf(owner) }}><b>{share}%</b> {OWNERS[owner].short ?? OWNERS[owner].name}</dd>)}
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="ow-all">
        <h2 id="ow-all">Every outlet: who owns it and who runs it</h2>
        <p className="ow-lead">Press a card for its history, its owner in plain words, who regulates it and anything found against it.</p>
        <ul className="ow-key" aria-label="Kinds of owner">
          {Object.entries(OWNER_KINDS).map(([kind, meta]) => <li key={kind} style={{ "--oc": meta.colour }}>{meta.label}</li>)}
        </ul>
        {GROUPS.map((g) => (
          <div key={g.key} className="ow-kind">
            <h3 style={{ "--oc": g.colour }}>{g.label}</h3>
            <ul>
              {g.keys.map((k) => <li key={k}><Card source={k} today={today} onOpen={open} /></li>)}
            </ul>
          </div>
        ))}
      </section>
      <section aria-labelledby="ow-owners">
        <h2 id="ow-owners">Meet the owners</h2>
        <ul className="ow-people">
          {Object.entries(OWNERS).filter(([id]) => titlesOf(id).length).map(([id, o]) => (
            <li key={id}>
              <button type="button" aria-haspopup="dialog" style={{ "--oc": colourOf(id) }} onClick={(e) => open({ owner: id }, e.currentTarget)}>
                <OwnerMark id={id} size={54} />
                <span><b>{o.name}</b><small>{o.line}</small></span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="ow-who">
        <h2 id="ow-who">Meet the people in charge</h2>
        <p className="ow-lead">Press anyone to read about their career.</p>
        {[["Running the newsrooms", (x) => x.outlets.length > 0], ["Behind the owners", (x) => !x.outlets.length]].map(([title, which]) => (
          <div key={title} className="ow-crew">
            <h3>{title}</h3>
            <ul className="ow-people">
              {everyone(today).filter(which).map((person) => (
                <li key={person.name}>
                  <button type="button" aria-haspopup="dialog" style={{ "--oc": person.owners.length ? colourOf(person.owners[0]) : GROUPS.find((g) => g.keys.includes(person.outlets[0]))?.colour }} onClick={(e) => open({ person }, e.currentTarget)}>
                    <Face name={person.name} size={60} />
                    <span><b>{person.name}</b><small>{person.role}, {placeOf(person)}</small></span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <p className="ow-note">Shares are shown where a source gave one. Checked {day(PROFILES_CHECKED)}; sources and photo credits are in each box. People and owners change, so check before quoting.</p>
      {view && <Box view={view} onOpen={open} onClose={close} />}
    </div>
  );
}

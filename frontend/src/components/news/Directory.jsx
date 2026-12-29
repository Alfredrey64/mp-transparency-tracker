/** @jsxImportSource react */
import { useMemo, useState } from "react";
import { OWNERS, OWNER_KINDS, STAKES } from "../../data/outletOwners";
import { PROFILES } from "../../data/outletProfiles";
import { STANCE } from "../../lib/newsStance";
import { Face, OutletMark, OwnerMark } from "./bits";
import { GROUPS, NAMES, SHORT, inPost } from "./words";
import { everyone } from "./people";
import { useGrow } from "../../lib/useGrow";
import "./directory.css";

// Every outlet, a kind at a time. Choosing one draws its chain: who owns it, the outlet itself, and who runs it day to day. Each link in the chain opens its own box.

const colourOf = (owner) => OWNER_KINDS[OWNERS[owner].kind].colour;
const shortOwner = (id) => OWNERS[id].short ?? OWNERS[id].name;

// a picture for each kind of outlet, on its button
const ICONS = {
  broadcast: "M4 9h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1ZM8 3l4 5 4-5",
  papers: "M4 4h13v15a1.5 1.5 0 0 0 3 0V9h-3M4 4v14a2 2 0 0 0 2 2h12M8 8h5M8 12h5M8 16h5",
  specialist: "M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15ZM16 16l5 5M7.5 10.5l2.2 2.2 3.8-4.2",
  party: "M3 10v4h3l8 5V5l-8 5H3ZM18 9a4.5 4.5 0 0 1 0 6M7 14l1.5 6h3",
};

// and for each sort of owner: an office block, a person, the public's building, a heart
const KIND_ICONS = {
  company: "M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 10h4a1 1 0 0 1 1 1v10M2 21h20M8 8h3M8 12h3M8 16h3",
  person: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c0-4.4 3.6-7 8-7s8 2.6 8 7",
  public: "M3 9l9-5 9 5M4 9h16M6 12v6M10 12v6M14 12v6M18 12v6M3 21h18",
  trust: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z",
};

function Link({ label }) {
  return <span className="od-link" aria-hidden="true"><i /><em>{label}</em></span>;
}

function Spotlight({ source, today, onOpen }) {
  const p = PROFILES[source];
  const stakes = STAKES[source];
  const boss = inPost(p.people, today)[0];
  const person = useMemo(() => (boss ? everyone(today).find((x) => x.name === boss.name) : null), [boss, today]);
  const stance = STANCE[source];
  const grow = useGrow(source); // one owner or three: the box changes size smoothly
  return (
    <section ref={grow} className="od-spot" aria-label={`Who is behind ${NAMES[source]}`} aria-live="polite" style={{ "--oc": colourOf(stakes[0][0]) }}>
      <div className="od-chain" key={source}>
        <div className="od-node od-owners" data-many={stakes.length > 1 ? "1" : undefined}>
          <em>Owned by</em>
          {stakes.map(([id, share]) => (
            <button key={id} type="button" aria-haspopup="dialog" style={{ "--oc": colourOf(id) }} onClick={(e) => onOpen({ owner: id }, e.currentTarget)}>
              <OwnerMark id={id} size={40} />
              <span><b>{stakes.length > 1 ? shortOwner(id) : OWNERS[id].name}{share ? <small className="od-share">{share}%</small> : null}</b>{stakes.length === 1 && <small>{OWNERS[id].line}</small>}</span>
            </button>
          ))}
        </div>
        <Link label="owns" />
        <div className="od-node od-title">
          <OutletMark source={source} size={60} />
          <b>{NAMES[source]}</b>
          <small>{p.kind}</small>
          {(stance?.party || stance?.flag) && <span className="nw-stance" data-flag={stance.flag ? "1" : undefined} data-party={stance.party} title={stance.note}>{stance.tag}</span>}
        </div>
        <Link label="run by" />
        <div className="od-node od-boss">
          <em>{boss ? boss.role : "Editor"}</em>
          {boss ? (
            <button type="button" aria-haspopup="dialog" onClick={(e) => onOpen(person ? { person } : { outlet: source }, e.currentTarget)}>
              <Face name={boss.name} size={40} />
              <span><b>{boss.name}</b><small>Read their career</small></span>
            </button>
          ) : <p><span className="od-nobody" aria-hidden="true">?</span><b>Post empty</b></p>}
        </div>
      </div>
      <button type="button" className="od-more" aria-haspopup="dialog" onClick={(e) => onOpen({ outlet: source }, e.currentTarget)}>Get to know {SHORT[source]}</button>
    </section>
  );
}

export default function Directory({ today, onOpen }) {
  const [group, setGroup] = useState(GROUPS[0].key);
  const [chosen, setChosen] = useState({}); // the outlet last picked in each kind
  const g = GROUPS.find((x) => x.key === group);
  const source = chosen[group] ?? g.keys[0];
  const grow = useGrow(group); // five tiles or twenty-one: the page below glides rather than jumps
  return (
    <div className="od">
      <ul className="od-kinds" aria-label="Kinds of owner">
        {Object.entries(OWNER_KINDS).map(([kind, meta], i) => {
          const keys = GROUPS.flatMap((x) => x.keys).filter((k) => STAKES[k].some(([id]) => OWNERS[id].kind === kind));
          return (
            <li key={kind} style={{ "--oc": meta.colour, "--i": i }}>
              <span className="od-top">
                <em>{keys.length} <span>outlets</span></em>
                <span className="od-sort" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={KIND_ICONS[kind]} /></svg></span>
              </span>
              <b>{meta.label}</b>
              <small>{meta.say}</small>
              <span className="od-eg" aria-hidden="true">
                {keys.slice(0, 5).map((k) => <OutletMark key={k} source={k} size={28} />)}
                {keys.length > 5 && <i>+{keys.length - 5}</i>}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="od-menu" role="group" aria-label="Kinds of outlet">
        {GROUPS.map((x) => (
          <button key={x.key} type="button" aria-pressed={x.key === group} style={{ "--gc": x.colour }} onClick={() => setGroup(x.key)}>
            <i aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[x.key]} /></svg></i>
            <b>{x.short}</b>
            <em>{x.keys.length}</em>
          </button>
        ))}
      </div>
      <div className="od-board" ref={grow}>
        <ul className="od-tiles" key={group} aria-label={g.label} data-few={g.keys.length <= 6 ? "1" : undefined}>
          {g.keys.map((k, i) => (
            <li key={k} style={{ "--i": i }}>
              <button type="button" className="ow-outlet" aria-pressed={k === source} style={{ "--oc": colourOf(STAKES[k][0][0]) }} onClick={() => setChosen((c) => ({ ...c, [group]: k }))}>
                <OutletMark source={k} size={48} />
                <b>{SHORT[k]}</b>
              </button>
            </li>
          ))}
        </ul>
        <Spotlight source={source} today={today} onOpen={onOpen} />
      </div>
    </div>
  );
}

/** @jsxImportSource react */
// The box shown when one outlet is picked: what it is, who runs it and who owns it (each explained in plain words), who it answers to, where it stands and what
// has been found against it.
import { PROFILES, PROFILES_CHECKED } from "../../data/outletProfiles";
import { OWNERS, STAKES } from "../../data/outletOwners";
import { PHOTOS } from "../../data/outletPeople";
import { STANCE } from "../../lib/newsStance";
import { Face, OutletMark, OwnerMark, Out, Stance } from "./bits";
import { GROUPS, NAMES, day, inPost, nextInPost } from "./words";
import "./getknow.css";

const ICONS = {
  answers: "M12 3v18M5 7h14M5 7l-3 7h6L5 7Zm14 0-3 7h6l-3-7ZM8 21h8",
  stands: "M12 21V4m0 1h7l-2 3 2 3h-7M8 21h8",
};
const Icon = ({ name }) => <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[name]} /></svg>;

// the credit each photo's licence asks for
export function Credits({ names }) {
  const shown = [...new Set(names)].filter((n) => PHOTOS[n]);
  if (!shown.length) return null;
  return (
    <p className="gk-from">
      {shown.length > 1 ? "Photos" : "Photo"} from Wikimedia Commons: {shown.map((n, i) => <span key={n}>{i > 0 && ", "}<Out href={PHOTOS[n].page}>{n} by {PHOTOS[n].by} ({PHOTOS[n].licence})</Out></span>)}.
    </p>
  );
}

export default function GetToKnow({ source, onOwner }) {
  const p = PROFILES[source];
  if (!p) return null;
  const today = new Date().toISOString().slice(0, 10);
  const people = inPost(p.people, today);
  const next = nextInPost(p.people, today);
  const stakes = STAKES[source] ?? [];
  const group = GROUPS.find((g) => g.keys.includes(source));
  return (
    <section className="gk" aria-labelledby="gk-name" data-flag={STANCE[source]?.flag ? "1" : undefined} style={{ "--gc": group?.colour }} key={source}>
      <header className="gk-head">
        <span className="gk-mark"><OutletMark source={source} size={64} /></span>
        <div>
          <h3 id="gk-name">Get to know {NAMES[source]}</h3>
          <ul className="gk-chips">
            <li>{p.kind}</li>
            {p.base && <li>Based in {p.base}</li>}
            {p.started && <li>Since {p.started}</li>}
            <li className="gk-lean"><Stance source={source} /></li>
          </ul>
        </div>
      </header>
      <div className="gk-body">
        <p className="gk-history">{p.history}</p>
        <div className="gk-two">
          <section className="gk-sec" aria-label="Who runs it">
            <h4>Who runs it</h4>
            {people.length > 0 && (
              <ul className="gk-people">
                {people.map((x) => <li key={x.name}><Face name={x.name} size={56} /><span><b>{x.name}</b><span>{x.role}</span></span></li>)}
              </ul>
            )}
            {next && <p className="gk-soon">{next.name} takes over on {day(next.from)}.</p>}
            {p.vacant && <p className="gk-soon">{p.vacant}</p>}
          </section>
          <section className="gk-sec" aria-label="Who owns it">
            <h4>Who owns it</h4>
            <p className="gk-owner-line">{p.owner}</p>
            <ul className="gk-owners">
              {stakes.map(([id, share]) => (
                <li key={id}>
                  <OwnerMark id={id} size={48} />
                  <div>
                    <p><b>{OWNERS[id].name}</b>{share && <span className="gk-share">{share}%</span>}</p>
                    <p>{OWNERS[id].about}</p>
                    {onOwner && <button type="button" className="gk-more" onClick={() => onOwner(id)}>More about {OWNERS[id].short ?? OWNERS[id].name}</button>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div className="gk-two">
          <div className="gk-card"><h4><Icon name="answers" />Who it answers to</h4><p>{p.answers}</p></div>
          <div className="gk-card"><h4><Icon name="stands" />Where it stands</h4><p>{STANCE[source]?.note}</p></div>
        </div>
        <div className="gk-record" data-clear={p.record.length ? undefined : "1"}>
          <h4>On the record</h4>
          {p.record.length
            ? <ul>{p.record.map((line) => <li key={line}>{line}</li>)}</ul>
            : <p>No court or regulator finding against it turned up in what was read. That is not proof there has never been one.</p>}
        </div>
        <p className="gk-from">
          Checked {day(PROFILES_CHECKED)}, against: {p.sources.map((s, i) => <span key={s.url}>{i > 0 && ", "}<Out href={s.url}>{s.name}</Out></span>)}. Editors and owners change, so check before quoting.
        </p>
        <Credits names={[...people.map((x) => x.name), ...stakes.map(([id]) => OWNERS[id].name)]} />
      </div>
    </section>
  );
}

/** @jsxImportSource react */
// The box shown when one outlet is picked: what it is, who runs it and who owns it (each explained in plain words), who it answers to, where it stands and what
// has been found against it.
import { PROFILES, PROFILES_CHECKED } from "../../data/outletProfiles";
import { OWNERS, STAKES } from "../../data/outletOwners";
import { PHOTOS } from "../../data/outletPeople";
import { OWNER_STORIES } from "../../data/newsBios";
import { PAID, WRITERS } from "../../data/outletWriters";
import { STANCE } from "../../lib/newsStance";
import { OutletMark, OwnerMark, Out, Stance } from "./bits";
import { GROUPS, NAMES, day } from "./words";
import { PersonList } from "./Career";
import Dossier from "./Dossier";
import Register from "./Register";
import { running } from "./people";
import "./getknow.css";

const ICONS = {
  paid: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM14.500 9.500c-.4-.9-1.3-1.5-2.500-1.500-1.500 0-2.400.9-2.400 2.200V16h5.200M8.500 13h4.500",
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
      {shown.length > 1 ? "Photos" : "Photo"} from Wikimedia Commons: {shown.map((n, i) => <span key={n}>{i > 0 && "\u2060, "}<Out href={PHOTOS[n].page}>{n} by {PHOTOS[n].by} ({PHOTOS[n].licence})</Out></span>)}{"\u2060."}
    </p>
  );
}

export default function GetToKnow({ source, onOwner }) {
  const p = PROFILES[source];
  if (!p) return null;
  const today = new Date().toISOString().slice(0, 10);
  const people = running(source, today);
  const stakes = STAKES[source] ?? [];
  const writers = WRITERS[source] ?? [];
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
        <Dossier key={source} kind="outlet" id={source} />
        <Register key={`register-${source}`} outlet={source} />
        <div className="gk-two">
          <section className="gk-sec" aria-label="Who runs it">
            <h4>Who runs it</h4>
            {people.length > 0 && <PersonList key={source} people={people} />}
            {people.length > 0 && <p className="gk-hint">Press a name to read about their career.</p>}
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
                    {OWNER_STORIES[id] && <p>{OWNER_STORIES[id].about}</p>}
                    {onOwner && <button type="button" className="gk-more" onClick={() => onOwner(id)}>More about {OWNERS[id].short ?? OWNERS[id].name}</button>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
        {writers.length > 0 && (
          <section className="gk-sec gk-writers" aria-label="Who writes the politics">
            <h4>Who writes the politics</h4>
            <PersonList key={source} people={writers} />
            <p className="gk-hint">Press a name to read about their career.</p>
          </section>
        )}
        <div className="gk-two">
          {PAID[source] && <div className="gk-card"><h4><Icon name="paid" />How it makes its money</h4><p>{PAID[source]}</p></div>}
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
          Checked {day(PROFILES_CHECKED)}, against: {p.sources.map((s, i) => <span key={s.url}>{i > 0 && "\u2060, "}<Out href={s.url}>{s.name}</Out></span>)}{"\u2060."} Editors and owners change, so check before quoting.
        </p>
        <Credits names={[...people.map((x) => x.name), ...writers.map((x) => x.name), ...stakes.map(([id]) => OWNERS[id].name)]} />
      </div>
    </section>
  );
}

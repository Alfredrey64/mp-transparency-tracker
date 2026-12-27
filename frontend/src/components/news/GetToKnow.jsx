/** @jsxImportSource react */
// The box shown when one outlet is picked: where it came from, who owns and runs it, who it answers to, and what has been found against it.
import { PROFILES, PROFILES_CHECKED } from "../../data/outletProfiles";
import { STANCE } from "../../lib/newsStance";
import { OutletMark, Out, Stance } from "./bits";
import { NAMES, day } from "./words";
import "./getknow.css";

const ICONS = {
  owner: "M4 20h16M6 20V9l6-4 6 4v11M10 20v-5h4v5",
  boss: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 8a8 8 0 0 1 16 0",
  answers: "M12 3v18M5 7h14M5 7l-3 7h6L5 7Zm14 0-3 7h6l-3-7ZM8 21h8",
};
const Icon = ({ name }) => <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[name]} /></svg>;

export default function GetToKnow({ source }) {
  const p = PROFILES[source];
  if (!p) return null;
  const facts = [["owner", "Who owns it", p.owner], p.boss && ["boss", p.boss.role, p.boss.name], ["answers", "Who it answers to", p.answers]].filter(Boolean);
  return (
    <section className="gk" aria-labelledby="gk-name" data-flag={STANCE[source]?.flag ? "1" : undefined} key={source}>
      <header className="gk-head">
        <OutletMark source={source} size={52} />
        <div>
          <h3 id="gk-name">Get to know {NAMES[source]}</h3>
          <p><Stance source={source} />{p.started && <span className="gk-since">Since {p.started}</span>}</p>
        </div>
      </header>
      <p className="gk-history">{p.history}</p>
      <dl className="gk-facts">
        {facts.map(([icon, term, value]) => <div key={term}><dt><Icon name={icon} />{term}</dt><dd>{value}</dd></div>)}
      </dl>
      <p className="gk-stance">{STANCE[source]?.note}</p>
      <div className="gk-record" data-clear={p.record.length ? undefined : "1"}>
        <h4>On the record</h4>
        {p.record.length
          ? <ul>{p.record.map((line) => <li key={line}>{line}</li>)}</ul>
          : <p>No court or regulator finding against it turned up in what was read. That is not proof there has never been one.</p>}
      </div>
      <p className="gk-from">
        Checked {day(PROFILES_CHECKED)}, against: {p.sources.map((s, i) => <span key={s.url}>{i > 0 && ", "}<Out href={s.url}>{s.name}</Out></span>)}. Editors and owners change, so check before quoting.
      </p>
    </section>
  );
}

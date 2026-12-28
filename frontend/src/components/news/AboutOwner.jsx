/** @jsxImportSource react */
// The box shown when an owner is picked on "Who owns the news": who or what it is in plain words, who leads it, and which of the outlets read here it owns.
import { OWNERS, OWNER_KINDS, titlesOf } from "../../data/outletOwners";
import { OutletMark, OwnerMark, Out } from "./bits";
import { Career, OwnerStory, PersonList } from "./Career";
import { Credits } from "./GetToKnow";
import { NAMES } from "./words";
import "./getknow.css";

export default function AboutOwner({ id, onOutlet }) {
  const o = OWNERS[id];
  const kind = OWNER_KINDS[o.kind];
  const titles = titlesOf(id);
  return (
    <section className="gk" aria-labelledby="gk-name" style={{ "--gc": kind.colour }}>
      <header className="gk-head">
        <span className="gk-mark"><OwnerMark id={id} size={76} /></span>
        <div>
          <h3 id="gk-name">{o.name}</h3>
          <ul className="gk-chips">
            <li>{kind.one}</li>
            {o.note && <li>{o.note}</li>}
          </ul>
        </div>
      </header>
      <div className="gk-body">
        <p className="gk-history">{o.about}</p>
        {o.kind === "person" && !o.mark && (
          <section className="gk-sec" aria-label="Career">
            <h4>Career</h4>
            <Career name={o.name} />
          </section>
        )}
        <OwnerStory id={id} title={o.kind === "person" ? "In the news business" : "How it got here"} />
        {o.who && (
          <section className="gk-sec" aria-label="Who leads it">
            <h4>Who leads it</h4>
            <PersonList people={o.who} />
            <p className="gk-hint">Press a name to read about their career.</p>
          </section>
        )}
        <section className="gk-sec" aria-label="Outlets it owns">
          <h4>{titles.some((t) => t.share) ? "Has a stake in" : "Owns"}</h4>
          <ul className="gk-titles">
            {titles.map((t) => (
              <li key={t.key}>
                <button type="button" onClick={() => onOutlet(t.key)}>
                  <OutletMark source={t.key} size={36} />
                  <span><b>{NAMES[t.key]}</b>{t.share && <span>{t.share}% share</span>}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        {o.source && <p className="gk-from">From <Out href={o.source.url}>{o.source.name}</Out>. Ownership changes, so check before quoting.</p>}
        <Credits names={[o.name, ...(o.who ?? []).map((x) => x.name)]} />
      </div>
    </section>
  );
}

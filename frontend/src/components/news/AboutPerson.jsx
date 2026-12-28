/** @jsxImportSource react */
// The box for one editor or owner: who they are, their career and where they sit.
import { OWNERS } from "../../data/outletOwners";
import { Face, OutletMark, OwnerMark } from "./bits";
import { Career } from "./Career";
import { Credits } from "./GetToKnow";
import { NAMES } from "./words";
import "./getknow.css";

export default function AboutPerson({ person, onOutlet, onOwner }) {
  return (
    <section className="gk" aria-labelledby="gk-name">
      <header className="gk-head">
        <span className="gk-mark" data-face="1"><Face name={person.name} size={96} /></span>
        <div>
          <h3 id="gk-name">{person.name}</h3>
          <ul className="gk-chips"><li>{person.role}</li></ul>
        </div>
      </header>
      <div className="gk-body">
        <section className="gk-sec" aria-label="Career">
          <h4>Career</h4>
          <Career name={person.name} />
        </section>
        <section className="gk-sec" aria-label="Where they are">
          <h4>Where they are</h4>
          <ul className="cr-where">
            {person.outlets.map((key) => <li key={key}><button type="button" onClick={() => onOutlet(key)}><OutletMark source={key} size={30} />{NAMES[key]}</button></li>)}
            {person.owners.map((id) => <li key={id}><button type="button" onClick={() => onOwner(id)}><OwnerMark id={id} size={30} />{OWNERS[id].short ?? OWNERS[id].name}</button></li>)}
          </ul>
        </section>
        <Credits names={[person.name]} />
      </div>
    </section>
  );
}

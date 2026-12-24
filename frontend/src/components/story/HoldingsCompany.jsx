/** @jsxImportSource react */
import { HolderFace, CompanyMark } from "./HoldingsBits";
import { useAbout } from "../useAbout";
import { KIND_SHORT, displayName } from "../../lib/holdingsView";
import { industryOf, INDUSTRY_COLOURS } from "../../lib/companyIndustry";
import { partyHue } from "../../lib/areaReps";
import "../../holdings.css";

// The parts of the Shares and investments page that open out in place: who declares a company (the list and the "most declared" picture share this), and what one member declares.
const HOUSE_WORD = { C: "MP", L: "Peer" };
const day = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const endedText = (ended) => (ended === "unknown" ? "Ended" : `Ended ${day(ended)}`);
const sentence = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : "");

export function PersonLink({ person, mpIds }) {
  const href = person.house === "L" ? `#/lords/${person.id}` : mpIds?.get(person.id) ? `#/mp/${mpIds.get(person.id)}` : null;
  return href ? <a href={href}>{person.name}</a> : <b>{person.name}</b>;
}

function Detail({ r }) {
  const bits = [KIND_SHORT[r.kind], r.jointly ? "held jointly with a partner" : null].filter(Boolean);
  return <>{bits.length > 0 && <span>{bits.join(", ")}</span>}{r.ended && <em>{endedText(r.ended)}</em>}</>;
}

// A company's industry as a solid chip, and the register's own short description beside it, shaded in the industry's colour.
export function Tags({ industry, description }) {
  return (
    <span className="hx-tags">
      <span className="hx-ind">{industry}</span>
      {description && <span className="hx-desc">{sentence(description)}</span>}
    </span>
  );
}

// The member's own wording, when the name was long enough to be shortened.
function FullEntry({ full }) {
  return full ? <p className="hx-full"><b>As the member wrote it on the register</b>{full}</p> : null;
}

// Everyone who declares a company, as cards shaded in their party's colour.
export function HolderGrid({ g, people, mpIds }) {
  const everyone = [...new Set(g.rows.map((r) => r.p))].map((i) => people[i]).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className="hx-open">
      <FullEntry full={displayName(g.name).full} />
      <ul className="hx-people">
        {everyone.map((person, i) => (
          <li key={`${person.house}${person.id}`} data-house={person.house} style={{ "--p": partyHue(person.party), "--n": Math.min(i, 10) }}>
            <HolderFace person={person} size={56} />
            <span className="hx-card">
              <span className="hx-who"><PersonLink person={person} mpIds={mpIds} /></span>
              <span className="hx-meta"><em>{HOUSE_WORD[person.house]}</em><span className="hx-party"><i aria-hidden="true" />{person.party || "No party"}</span>{person.house === "C" && person.place ? <span>{person.place}</span> : null}</span>
              {g.rows.filter((r) => r.p === person.i).map((r, k) => <span key={k} className="hx-detail"><Detail r={r} /></span>)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// What the box opened from a holding is told about it.
const aboutHolding = (r) => ({
  name: r.company,
  kind: "company",
  description: r.description,
  register: [
    ...(KIND_SHORT[r.kind] ? [["Why it is declared", KIND_SHORT[r.kind]]] : []),
    ...(r.jointly ? [["Held", "Jointly with a partner"]] : []),
    ...(r.ended ? [["Status", endedText(r.ended)]] : []),
    ...(displayName(r.company).full ? [["As written on the register", r.company]] : []),
  ],
});

// Everything one member declares, as cards shaded in each company's industry colour. Pressing one says what the company is.
export function HoldingList({ rows }) {
  const [open, dialog] = useAbout();
  return (
    <>
      <ul className="hx-people hx-holdings">
        {rows.map((r, k) => {
          const { industry } = industryOf(r.company, r.description, r.key);
          const { title, full } = displayName(r.company);
          return (
            <li key={k} style={{ "--ind": INDUSTRY_COLOURS[industry], "--n": Math.min(k, 10) }}>
              <CompanyMark k={r.key} name={r.company} size={44} />
              <span className="hx-card">
                <span className="hx-who"><b>{title}</b></span>
                <Tags industry={industry} description={r.description} />
                <span className="hx-detail"><Detail r={r} /><span className="hx-more" aria-hidden="true">What it does</span></span>
                {full && <span className="hx-full-inline">{full}</span>}
              </span>
              <button type="button" className="hx-tap" aria-label={`What ${title} does`} aria-haspopup="dialog" onClick={(e) => open(aboutHolding(r), e.currentTarget)} />
            </li>
          );
        })}
      </ul>
      {dialog}
    </>
  );
}

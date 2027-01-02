/** @jsxImportSource react */
import { useMemo, useState } from "react";
import { rankOrganisations, initials } from "../lib/meetingRanking";
import { orgLogo } from "../lib/orgLogos";
import { useMpFaces } from "../lib/memberLookup";
import { shortDepartment } from "../lib/meetingsView";
import matches from "../data/organisationMatches.json";
import FaceImg from "./FaceImg";
import "./meetingrank.css";

const FIRST = 8;
const MOST = 20;

function Face({ name, found, size }) {
  const photo = found[name]?.photo;
  return (
    <span className="mrk-face" style={{ width: size, height: size, "--p": found[name]?.colour ?? "#8A94AD" }} title={name}>
      {photo ? <FaceImg size={size} loading="lazy" src={photo} alt="" /> : <i aria-hidden="true">{initials(name)}</i>}
    </span>
  );
}

function Logo({ org }) {
  const src = orgLogo(org.key);
  const [broken, setBroken] = useState(false);
  return (
    <span className="mrk-logo" aria-hidden="true">
      {src && !broken ? <img src={src} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)} /> : initials(org.name)}
    </span>
  );
}

// The organisations ministers met most often in the latest returns. Each opens to show which ministers, and can narrow the list of meetings underneath to its own.
export default function MeetingRanking({ meetings, chosen, onChoose }) {
  const ranked = useMemo(() => rankOrganisations(meetings, matches).slice(0, MOST), [meetings]);
  const [open, setOpen] = useState(null);
  const [all, setAll] = useState(false);
  const shown = all ? ranked : ranked.slice(0, FIRST);
  const names = useMemo(() => [...new Set(ranked.flatMap((o) => o.ministers.map(([n]) => n)))], [ranked]);
  const found = useMpFaces(names);
  const department = useMemo(() => Object.fromEntries(meetings.map((m) => [m.minister, shortDepartment(m.department)])), [meetings]);
  const most = ranked[0]?.ids.size ?? 1;
  if (!ranked.length) return null;

  return (
    <section className="mrk" aria-labelledby="mrk-h">
      <header className="mrk-head">
        <h2 id="mrk-h">Who gets the most meetings?</h2>
        <p>The organisations named most often in the latest returns. Open one to see which ministers met it.</p>
      </header>
      <ol>
        {shown.map((o, i) => {
          const isOpen = open === o.key;
          return (
            <li key={o.key} data-open={isOpen ? "1" : "0"} data-top={i < 3 ? "1" : undefined}>
              <button type="button" className="mrk-row" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : o.key)}>
                <span className="mrk-rank">{i + 1}</span>
                <Logo org={o} />
                <span className="mrk-main">
                  <b>{o.name}</b>
                  <span className="mrk-bar" aria-hidden="true"><i style={{ width: `${Math.max(6, (o.ids.size / most) * 100)}%` }} /></span>
                </span>
                <span className="mrk-faces" aria-hidden="true">
                  {o.ministers.slice(0, 4).map(([n]) => <Face key={n} name={n} found={found} size={30} />)}
                  {o.ministers.length > 4 && <em>+{o.ministers.length - 4}</em>}
                </span>
                <span className="mrk-count"><b>{o.ids.size}</b><small>{o.ids.size === 1 ? "meeting" : "meetings"}</small></span>
                <svg className="mrk-chev" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
              </button>
              {isOpen && (
                <div className="mrk-more">
                  <p>{o.ministers.length} {o.ministers.length === 1 ? "minister" : "ministers"} met {o.name}.</p>
                  <ul>
                    {o.ministers.map(([n, count]) => (
                      <li key={n}>
                        <Face name={n} found={found} size={44} />
                        <span><b>{n}</b><small>{department[n]}</small></span>
                        <em>{count}<span className="sr-only">{count === 1 ? " meeting" : " meetings"}</span></em>
                      </li>
                    ))}
                  </ul>
                  <button type="button" className="mrk-go" onClick={() => onChoose(chosen === o.key ? null : { key: o.key, name: o.name, ids: o.ids })}>
                    {chosen === o.key ? "Show all meetings again" : `Read ${o.ids.size === 1 ? "that meeting" : `those ${o.ids.size} meetings`}`}
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {ranked.length > FIRST && <button type="button" className="mrk-all" aria-expanded={all} onClick={() => setAll((v) => !v)}>{all ? "Show fewer" : `Show the top ${ranked.length}`}</button>}
      <p className="mrk-note">Only organisations this site can name with certainty are counted. A meeting with several of them counts for each. A higher count does not mean more influence.</p>
    </section>
  );
}

import { useRef, useState } from "react";
import Avatar from "./CabinetAvatar";
import CabinetPapers from "./CabinetPapers";
import { COLORS } from "../theme";
import { partyColour } from "../lib/format";
import { rankOf, headOf, bySeniority } from "../lib/cabinetRank";
import { briefOf } from "../lib/cabinetSeats";
import { glide } from "../lib/scrollBehavior";
import { useGlideHeight } from "../lib/useGlideHeight";
import { lowData } from "../lib/lowData";
import { useReducedMotion } from "motion/react";

const TIERS = { 1: "Also at the top", 2: "Ministers of State", 3: "Junior ministers", 4: "Other ministers" };
const faceColour = (m) => partyColour(m.party_colour, COLORS.inkSoft);

// The people under the head, in blocks of the same seniority. In the Whips' Office the job title says little, so they are one block.
function teamTiers(dept, team) {
  if (team.length === 0) return [];
  if (dept.key === "whips") return [["Whips", bySeniority(team)]];
  return Object.entries(TIERS).map(([rank, label]) => [label, bySeniority(team).filter((m) => rankOf(m.cabinet_role) === Number(rank))]).filter(([, people]) => people.length > 0);
}

// A chair with its minister in it and the department's name. The minister's name is read out here and shown on the table when the seat is pointed at or chosen.
function Seat({ dept, head, selected, onSelect, onPoint }) {
  return (
    <button
      type="button" className="ct-seat" aria-pressed={selected} aria-controls="ct-team" aria-label={`${dept.short}: ${head.name}`} data-pm={dept.key === "pm" ? "1" : undefined} style={{ "--ca": dept.colour }}
      onClick={onSelect} onFocus={() => onPoint(dept.key)} onBlur={() => onPoint(null)} onPointerEnter={(e) => { if (e.pointerType === "mouse") onPoint(dept.key); }} onPointerLeave={() => onPoint(null)}
    >
      <span className="ct-face"><Avatar url={head.thumbnail_url} name={head.name} color={faceColour(head)} size={46} /></span>
      <span className="ct-card">{dept.short}</span>
    </button>
  );
}

// Faces are asked for as soon as a seat is pointed at, so the team below arrives with them already there.
function fetchFaces(people) {
  if (typeof Image === "undefined") return;
  for (const m of people) if (m.thumbnail_url) new Image().src = m.thumbnail_url;
}

// The line under a minister's name: what they look after when the title says, or the title itself where the heading above does not already say it.
function lineFor(role) {
  if (/deputy chief whip/i.test(role ?? "")) return "Deputy Chief Whip";
  const rank = rankOf(role);
  return briefOf(role) || (rank === 1 || rank === 4 ? String(role).replace(/\s*\(.*$/, "") : "");
}

function Person({ member, onViewProfile }) {
  const brief = lineFor(member.cabinet_role);
  const inside = (
    <>
      <Avatar url={member.thumbnail_url} name={member.name} color={faceColour(member)} size={38} />
      <span><b>{member.name}</b>{brief && <small>{brief}</small>}</span>
    </>
  );
  return (
    <li>
      {onViewProfile ? <button type="button" className="ct-person" onClick={() => onViewProfile(member)}>{inside}</button> : <span className="ct-person">{inside}</span>}
    </li>
  );
}

// A square wooden leg seen a little from the inner side: its front, its darker side and a brass foot. The right-hand ones are the same drawing turned over.
const Leg = ({ at }) => (
  <svg className="ct-leg" data-at={at} viewBox="0 0 24 30">
    <path d="M1 0h15l-2 24H3.5z" fill="#86502f" />
    <path d="M2.8 0h2.400l1 24H4.800z" fill="#a9704a" />
    <path d="M16 0h7l-3 21-6 3z" fill="#4a2410" />
    <path d="M3.5 24h10.5v5H4z" fill="#d9a441" />
    <path d="M14 24l6-3-.3 5-5.7 3z" fill="#8a6420" />
    <path d="M4 24.800h10" stroke="#ffe3a3" strokeWidth="1" />
  </svg>
);

// The government as a table: one seat for whoever heads each department. Pressing a seat shows only that department's team, so there is never more than one set of
// "who works for whom" on screen. It is a picture of the jobs, not of the real seating.
export default function CabinetTable({ groups, onViewProfile }) {
  const seats = groups.filter((g) => g.key !== "other").map((g) => ({ dept: g, head: headOf(g.members) }));
  const [picked, setPicked] = useState("pm");
  const [over, setOver] = useState(null);
  const panel = useRef(null);
  const calm = useReducedMotion() || lowData();
  const glideBox = useGlideHeight(picked, calm);
  if (seats.length < 2) return null;
  const pm = seats.find((s) => s.dept.key === "pm");
  const rest = seats.filter((s) => s !== pm);
  // The Prime Minister sits in the middle of one side, with half the departments there and half opposite.
  const half = Math.ceil(rest.length / 2);
  const top = [...rest.slice(0, half)];
  if (pm) top.splice(Math.floor(top.length / 2), 0, pm);
  const sides = [top, rest.slice(half)];
  const current = seats.find((s) => s.dept.key === picked) ?? pm ?? seats[0];
  const { dept, head } = current;
  const team = dept.members.filter((m) => m !== head);

  const shown = seats.find((s) => s.dept.key === over) ?? current;

  const select = (key) => {
    setPicked(key);
    // On a phone the team is below the fold, so bring its top into view. On a bigger screen the page stays where it is.
    requestAnimationFrame(() => {
      const box = panel.current;
      if (box && window.matchMedia?.("(max-width: 720px)").matches && box.getBoundingClientRect().top > window.innerHeight - 160) box.scrollIntoView({ behavior: glide(), block: "nearest" });
    });
  };
  const point = (key) => {
    setOver(key);
    if (key) fetchFaces(seats.find((s) => s.dept.key === key)?.dept.members ?? []);
  };
  const seat = ({ dept: d, head: h }) => <Seat key={d.key} dept={d} head={h} selected={d.key === dept.key} onSelect={() => select(d.key)} onPoint={point} />;

  return (
    <section aria-labelledby="h-cab-chart" className="cab-chart">
      <h2 id="h-cab-chart" className="cab-chart-title">The government at one table</h2>
      <p className="cab-chart-lead">Each seat is the person who heads one part of government. Press a seat to see who works for them.</p>
      <div className="ct-room" style={{ "--n": Math.max(sides[0].length, sides[1].length) }}>
        <div className="ct-side" data-side="top">{sides[0].map(seat)}</div>
        <div className="ct-table" style={{ "--ca": shown.dept.colour }} aria-hidden="true">
          <CabinetPapers seats={sides[0]} side="top" picked={dept.key} over={over} />
          <div className="ct-plate">
            <b>{shown.dept.name}</b>
            <small>{shown.head.name}</small>
          </div>
          <CabinetPapers seats={sides[1]} side="bottom" picked={dept.key} over={over} />
          {["back-left", "back-right", "left", "right"].map((at) => <Leg key={at} at={at} />)}
        </div>
        <div className="ct-side" data-side="bottom">{sides[1].map(seat)}</div>
      </div>
      <div ref={glideBox} className="ct-glide">
      <div id="ct-team" ref={panel} className="ct-panel" style={{ "--ca": dept.colour }} role="region" aria-label={`${dept.name}: who works there`} aria-live="polite">
        <div key={dept.key} className="ct-panel-in">
          <div className="ct-lead">
            <Avatar url={head.thumbnail_url} name={head.name} color={faceColour(head)} size={88} />
            <p className="ct-dept">{dept.name}</p>
            <h3>{head.name}</h3>
            <p className="ct-role">{head.cabinet_role}</p>
            {dept.what && <p className="ct-what">{dept.what}</p>}
            <div className="ct-actions">
              {onViewProfile && <button type="button" onClick={() => onViewProfile(head)}>Full profile</button>}
              <button type="button" onClick={() => document.getElementById(`cabinet-${dept.key}`)?.scrollIntoView({ behavior: glide(), block: "start" })}>Biographies</button>
            </div>
          </div>
          <div className="ct-team">
            {dept.key === "pm" && (
              <>
                <p className="ct-note">Chooses everyone else at this table, and every minister who works for them. Press any seat to meet that team.</p>
                <dl className="ct-count">
                  <div><dt>Seats at the table</dt><dd>{seats.length}</dd></div>
                  <div><dt>Ministers working for them</dt><dd>{groups.reduce((n, g) => n + g.members.length, 0) - seats.length}</dd></div>
                </dl>
              </>
            )}
            {dept.key !== "pm" && team.length === 0 && <p className="ct-note">No other ministers are listed here.</p>}
            {teamTiers(dept, team).map(([label, people]) => (
              <div key={label} className="ct-tier">
                <h4>{label} <span>{people.length}</span></h4>
                <ul>{people.map((m) => <Person key={m.id} member={m} onViewProfile={onViewProfile} />)}</ul>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>
      <p className="ct-small">A picture of who holds which job, not the real seating plan. Ministers who sit in the House of Lords are not in this list.</p>
    </section>
  );
}

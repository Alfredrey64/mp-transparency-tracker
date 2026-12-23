import { useRef, useState } from "react";
import Avatar from "./CabinetAvatar";
import { COLORS } from "../theme";
import { partyColour } from "../lib/format";
import { rankOf, headOf, bySeniority } from "../lib/cabinetRank";
import { briefOf } from "../lib/cabinetSeats";
import { glide } from "../lib/scrollBehavior";

const TIERS = { 1: "Also at the top", 2: "Ministers of State", 3: "Junior ministers", 4: "Other ministers" };
const faceColour = (m) => partyColour(m.party_colour, COLORS.inkSoft);
const surname = (name) => String(name ?? "").trim().split(/\s+/).pop();

// The people under the head, in blocks of the same seniority. In the Whips' Office the job title says little, so they are one block.
function teamTiers(dept, team) {
  if (team.length === 0) return [];
  if (dept.key === "whips") return [["Whips", bySeniority(team)]];
  return Object.entries(TIERS).map(([rank, label]) => [label, bySeniority(team).filter((m) => rankOf(m.cabinet_role) === Number(rank))]).filter(([, people]) => people.length > 0);
}

// How far a seat sits in towards the middle so that each side follows the curve of the table: nothing at the middle, most at the two ends.
const CURVE = 25;
const curve = (i, n) => ((i + 0.5) / n * 2 - 1) ** 2 * CURVE;

// A chair with its minister in it, and the name card in front of them on the table.
function Seat({ dept, head, selected, onSelect, lean }) {
  return (
    <button type="button" className="ct-seat" aria-pressed={selected} aria-controls="ct-team" data-pm={dept.key === "pm" ? "1" : undefined} style={{ "--ca": dept.colour, "--y": `${lean.toFixed(1)}px` }} onClick={onSelect} title={`${head.name}, ${dept.name}`}>
      <span className="ct-chair"><span className="ct-face"><Avatar url={head.thumbnail_url} name={head.name} color={faceColour(head)} size={dept.key === "pm" ? 62 : 52} /></span></span>
      <span className="ct-card"><b>{dept.short}</b> <small>{surname(head.name)}</small></span>
    </button>
  );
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

// The government as a table: one seat for whoever heads each department. Pressing a seat shows only that department's team, so there is never more than one set of
// "who works for whom" on screen. It is a picture of the jobs, not of the real seating.
export default function CabinetTable({ groups, onViewProfile }) {
  const seats = groups.filter((g) => g.key !== "other").map((g) => ({ dept: g, head: headOf(g.members) }));
  const [picked, setPicked] = useState("pm");
  const panel = useRef(null);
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

  const select = (key) => {
    setPicked(key);
    // On a narrow screen the team is below the fold; bring it up only as far as needed.
    requestAnimationFrame(() => panel.current?.scrollIntoView({ behavior: glide(), block: "nearest" }));
  };
  const seat = ({ dept: d, head: h }, i, row) => <Seat key={d.key} dept={d} head={h} lean={(row === sides[0] ? 1 : -1) * curve(i, row.length)} selected={d.key === dept.key} onSelect={() => select(d.key)} />;

  return (
    <section aria-labelledby="h-cab-chart" className="cab-chart">
      <h2 id="h-cab-chart" className="cab-chart-title">The government at one table</h2>
      <p className="cab-chart-lead">Each seat is the person who heads one part of government. Press a seat to see who works for them.</p>
      <div className="ct-room">
        <div className="ct-side" data-side="top">{sides[0].map(seat)}</div>
        <div className="ct-table" style={{ "--ca": dept.colour }} aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <path className="ct-wood" d="M0 18 Q50 -18 100 18 L100 82 Q50 118 0 82 Z" />
            <path className="ct-leather" d="M3 30 Q50 6 97 30 L97 70 Q50 94 3 70 Z" />
          </svg>
          <span key={dept.key}><b>{dept.name}</b><small>{head.name}</small><i /></span>
        </div>
        <div className="ct-side" data-side="bottom">{sides[1].map(seat)}</div>
      </div>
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
      <p className="ct-small">A picture of who holds which job, not the real seating plan. Ministers who sit in the House of Lords are not in this list.</p>
    </section>
  );
}

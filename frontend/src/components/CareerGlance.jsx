/** @jsxImportSource react */
import { useState } from "react";
import { careerStrips } from "../lib/careerGlance";
import { climb } from "../lib/careerClimb";
import { partyColourByName } from "../lib/careerTimeline";
import { useBenchmarks } from "../lib/useBenchmarks";
import { useOpenPanel } from "../lib/useOpenPanel";
import { useGo } from "./story/useGo";
import FaceImg from "./FaceImg";
import SlidePanel from "./SlidePanel";
import "../career.css";

const PATHS = {
  lords: "M4 20h16M6 20V9l6-5 6 5v11M10 20v-5h4v5",
  commons: "M3 21h18M5 21V10M9.500 21V10M14.500 21V10M19 21V10M3 10l9-6 9 6z",
  elections: "M5 12h14v9H5zM9 12l1.500-8h6L15 12M11.500 7.500l1.400 1.300 2.300-2.600",
  committees: "M8 11a3 3 0 100-6 3 3 0 000 6zm8 0a3 3 0 100-6 3 3 0 000 6zM3 20c0-3 2-5 5-5s5 2 5 5m-1-4c1-1 2.400-1 4-1 3 0 5 2 5 5",
  party: "M6 21V4M6 5h12l-3 4 3 4H6",
  other: "M12 3l2.600 5.600 6 .8-4.400 4.200 1.100 6-5.300-3-5.300 3 1.100-6L3.400 9.400l6-.8z",
};
const SIDE = { gov: "Government", opp: "Opposition", party: "Party", seat: "Seat" };

const stairId = (key) => `cg-step-${key}`;
const stripId = (key) => `cg-strip-${key}`;
const same = () => true;

function Entries({ items }) {
  return (
    <ul className="cg-list">
      {items.map((e, i) => (
        <li key={`${e.title}-${e.when}-${i}`} data-mark={e.mark}>
          <b>{e.title}</b>
          {e.sub && <span>{e.sub}</span>}
          <span className="cg-when">{e.side && e.side !== "seat" && <i data-side={e.side}>{SIDE[e.side]}</i>}{e.when}{e.length ? `, ${e.length}` : ""}{e.current && <em>Current</em>}</span>
        </li>
      ))}
    </ul>
  );
}

function Face({ person }) {
  const [broken, setBroken] = useState(false);
  const initials = String(person.name).split(" ").filter((w) => /^[A-Z]/.test(w)).slice(-2).map((w) => w[0]).join("");
  return (
    <span className="cg-face" aria-hidden="true">
      {person.thumbnail_url && !broken ? <FaceImg src={person.thumbnail_url} size={48} width="48" height="48" onError={() => setBroken(true)} /> : <b>{initials}</b>}
    </span>
  );
}

// The staircase: a step for each rank, lit if the MP has held a post on it, with their face on the highest one.
function Stairs({ ladder, person }) {
  const { openKey, closingKey, from, toggle, dropClosing } = useOpenPanel({ idFor: stairId, sameRow: same, reveal: true });
  const [ref, go] = useGo(0.25);
  const top = ladder.steps[ladder.top];
  const latest = top.items[0];
  const say = ladder.top === 0
    ? "No government or shadow post on record, so still on the first step."
    : `Highest step: ${top.label.toLowerCase()}. ${latest.current ? `Now ${latest.title}` : `Latest there: ${latest.title}, ${latest.when}`}.`;
  return (
    <div ref={ref} className="cg-climb" data-go={go}>
      <div className="cg-climb-head">
        <h3>How high they have climbed</h3>
        <p>{say}</p>
      </div>
      <ol className="cg-stairs">
        {ladder.steps.map((s, i) => {
          const held = s.items.length;
          const sides = ["gov", "opp", "party"].map((k) => [k, s.items.filter((e) => e.side === k).length]).filter(([, n]) => n);
          return (
            <li key={s.key} data-held={held ? "1" : "0"} data-top={i === ladder.top ? "1" : "0"} style={{ "--tc": s.colour, "--i": i }}>
              <button type="button" disabled={!held} aria-expanded={held ? openKey === s.key : undefined} aria-controls={held ? stairId(s.key) : undefined} onClick={() => toggle(s.key)}>
                <span className="cg-stand">{i === ladder.top && <Face person={person} />}</span>
                <span className="cg-block">
                  {i === 0 ? <span className="cg-start">Start</span> : held ? <><b>{held}</b><small>{held === 1 ? "post" : "posts"}</small></> : <span className="cg-none">Not held</span>}
                  {i > 0 && sides.length > 0 && <span className="cg-sides">{sides.map(([k, n]) => <i key={k} data-side={k}>{sides.length > 1 ? `${n} ` : ""}{SIDE[k]}</i>)}</span>}
                </span>
                <span className="cg-name"><b>{s.label}</b><small>{s.about}</small></span>
              </button>
            </li>
          );
        })}
      </ol>
      {ladder.steps.map((s) => (openKey === s.key || closingKey === s.key) && (
        <SlidePanel key={s.key} id={stairId(s.key)} aria-label={`${s.label}: the posts`} open={openKey === s.key} from={openKey === s.key ? from : 0} onGone={dropClosing}>
          <div className="cg-panel" style={{ "--tc": s.colour }}><h4>{s.label}</h4><Entries items={s.items} /></div>
        </SlidePanel>
      ))}
    </div>
  );
}

// Years served against every other MP now sitting; or, where a break in service makes that unfair, a mark for each year.
function TimeArt({ value, scale }) {
  if (!scale) return <span className="cg-pips" aria-hidden="true">{Array.from({ length: Math.min(45, Math.max(1, value)) }, (_, i) => <i key={i} style={{ "--i": i }} />)}</span>;
  const at = (n) => `${Math.min(100, (n / scale.max) * 100)}%`;
  return (
    <span className="cg-meter">
      <span className="cg-track" aria-hidden="true"><i className="cg-fill" style={{ width: at(value) }} /><i className="cg-typical" style={{ left: at(scale.typical) }} /></span>
      <span className="cg-scale"><span>Typical MP: {scale.typical}</span><span>Longest now: {scale.max}</span></span>
    </span>
  );
}

function ElectionArt({ medals }) {
  const shown = medals.slice(-14);
  return (
    <span className="cg-medals">
      {shown.length < medals.length && <span className="cg-more">+{medals.length - shown.length} earlier</span>}
      {shown.map((m, i) => (
        <span key={`${m.seat}-${m.at}-${m.n}`} className="cg-medal" data-won={m.won ? "1" : "0"} style={{ "--i": i }} title={`${m.won ? "Won" : "Lost"}: ${m.seat}`}>
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={m.won ? "M5 13l4 4L19 7" : "M7 7l10 10M17 7L7 17"} /></svg>
          <span className="sr-only">{m.won ? "Won" : "Lost"}: {m.seat}</span>
        </span>
      ))}
    </span>
  );
}

function CommitteeArt({ tags }) {
  const shown = tags.slice(0, 4);
  return (
    <span className="cg-tags">
      {shown.map((t, i) => <span key={`${t.name}-${i}`} data-on={t.current ? "1" : "0"}>{t.name}</span>)}
      {tags.length > shown.length && <span className="cg-more">+{tags.length - shown.length} more</span>}
    </span>
  );
}

function PartyArt({ segments }) {
  return (
    <span className="cg-ribbon">
      {segments.map((s, i) => <span key={`${s.name}-${i}`} style={{ flexGrow: s.weight, "--pc": partyColourByName(s.name) }}><b>{s.name}</b><small>{s.from} to {s.to}</small></span>)}
    </span>
  );
}

function Strips({ strips }) {
  const { openKey, closingKey, from, toggle, dropClosing } = useOpenPanel({ idFor: stripId, sameRow: () => false, reveal: true });
  return (
    <ul className="cg-strips">
      {strips.map((r) => (
        <li key={r.key} data-open={openKey === r.key ? "1" : "0"} style={{ "--tc": r.colour }}>
          <button type="button" disabled={!r.items.length} aria-expanded={r.items.length ? openKey === r.key : undefined} aria-controls={r.items.length ? stripId(r.key) : undefined} onClick={() => toggle(r.key)}>
            <span className="cg-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[r.key]} /></svg></span>
            <span className="cg-words"><b>{r.head}</b>{r.line && <span>{r.line}</span>}</span>
            <span className="cg-art">{r.art}</span>
            {r.items.length > 0 && <i className="cg-chev" aria-hidden="true" />}
          </button>
          {(openKey === r.key || closingKey === r.key) && (
            <SlidePanel id={stripId(r.key)} aria-label={`${r.head}: the entries`} open={openKey === r.key} from={openKey === r.key ? from : 0} onGone={dropClosing}>
              <div className="cg-panel"><Entries items={r.items} /></div>
            </SlidePanel>
          )}
        </li>
      ))}
    </ul>
  );
}

// "Career so far" on the Career tab: the staircase of posts, then a strip each for time served, elections, committees and party. Each opens to the dated entries behind it.
// `lede` is the sentences the pictures cannot say (the seats, and any time in the Lords). `compare` is whether it is fair to set the years against other MPs'.
export default function CareerGlance({ summary, detail, person, now, lede = [], compare }) {
  const bench = useBenchmarks();
  const all = compare ? bench?.distributions?.years : null;
  const scale = all?.length ? { max: Math.floor(all[all.length - 1]), typical: Math.floor(all[Math.floor(all.length / 2)]) } : null;
  const { commons, lords, elections, committees, party } = careerStrips(summary, detail, now);
  const ladder = climb(detail, now);
  const strips = [
    lords && { ...lords, colour: "#8B3FD1", art: <TimeArt value={lords.value} /> },
    commons && { ...commons, colour: "#3563E9", art: <TimeArt value={commons.value} scale={scale} /> },
    elections && { ...elections, colour: "#1F9D55", art: <ElectionArt medals={elections.medals} /> },
    { ...committees, colour: "#0E9AA7", art: <CommitteeArt tags={committees.tags} /> },
    party && { ...party, colour: partyColourByName(party.name), art: <PartyArt segments={party.segments} /> },
    ladder.other.length > 0 && {
      key: "other", colour: "#8A6D3B", head: `${ladder.other.length === 1 ? "One other post" : `${ladder.other.length} other posts`}`, line: "In Parliament or the party",
      art: <CommitteeArt tags={ladder.other.map((e) => ({ name: e.title, current: e.current }))} />, items: ladder.other,
    },
  ].filter(Boolean);
  return (
    <section className="cg" aria-labelledby="cg-title">
      <div className="cg-head">
        <h2 id="cg-title">Career so far</h2>
        {lede.map((line) => <p key={line}>{line}</p>)}
        <p className="cg-hint">Press a lit step or a line to see the dates.</p>
      </div>
      <Stairs ladder={ladder} person={person} />
      <Strips strips={strips} />
    </section>
  );
}

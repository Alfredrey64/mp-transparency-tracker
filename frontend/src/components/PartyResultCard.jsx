import Mark from "./Mark";
import { useEffect, useMemo, useState } from "react";
import "../manifestos.css";
import "../partymatch.css";
import { COLORS, FONT_BODY, readable, chip } from "../theme";
import { IconStar } from "./icons";
import LeaderPortrait from "./LeaderPortrait";
import BulletLine from "./BulletLine";
import Unfold from "./Unfold";
import { leaderOf } from "../lib/partyLeader";
import { PARTY_MANIFESTOS } from "../data/partyManifestos";
import { QUESTIONS, ISSUES, QUESTION_ANSWER } from "../data/partyMatchQuiz";
import { EVIDENCE, MANIFESTO_SOURCES, CHECKED_ON } from "../data/partyMatchEvidence";
import { SinceNote, SinceList } from "./SinceThen";
import { compareWithParties, STANCE, YOU } from "../lib/quizInsights";
import FaceImg from "./FaceImg";

const FIRST_ROWS = 4;

function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setValue(Math.round((1 - (1 - t) ** 3) * target));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

// A leader's face in a ring of the party's colour. Decoration beside the party's name.
function Face({ party }) {
  const [broken, setBroken] = useState(false);
  const photo = leaderOf(party.key)?.photo;
  return (
    <span className="pm-face" aria-hidden="true" style={{ "--c": party.color }}>
      {photo && !broken && <FaceImg size={26} src={photo} width="26" height="26" loading="lazy" onError={() => setBroken(true)} />}
    </span>
  );
}

// One statement. Pressing it shows what you said, what the party says and what its manifesto says. Where you differ, the other parties on your side show underneath.
function Statement({ row, party, others, differs }) {
  const [open, setOpen] = useState(false);
  const closer = differs ? row.closer.map((k) => others.find((p) => p.key === k)) : [];
  return (
    <li className="pm-row" data-differs={differs ? "1" : "0"}>
      <button type="button" className="pm-row-head" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="pm-mark" aria-hidden="true"><Mark kind={differs ? "no" : "yes"} size={13} /></span>
        <span className="pm-row-text">
          <small>{ISSUES.find((i) => i.key === row.issue)?.label}</small>
          {row.statement}
        </span>
        <span className="pm-chev" aria-hidden="true" />
      </button>
      <Unfold open={open}>
        <div className="pm-more">
          <p>You {YOU[row.user]}. {party.name} {STANCE[row.party]}.</p>
          {EVIDENCE[row.id]?.[party.key] && <p>What its manifesto says: {EVIDENCE[row.id][party.key]}</p>}
          <SinceNote id={row.id} partyKey={party.key} />
          {QUESTION_ANSWER[row.id] && (
            <a href={`#/answers/${QUESTION_ANSWER[row.id]}`} target="_blank" rel="noreferrer">What the parties said<span className="sr-only"> (opens in a new tab)</span></a>
          )}
        </div>
      </Unfold>
      {differs && (
        <div className="pm-closer">
          {closer.length > 0 ? (
            <>
              <span>On your side:</span>
              <ul>
                {closer.map((p) => <li key={p.key} style={{ "--c": p.color }}><Face party={p} />{p.name}</li>)}
              </ul>
            </>
          ) : <span>No other party in this quiz takes your side on this.</span>}
        </div>
      )}
    </li>
  );
}

function Statements({ title, rows, party, others, differs }) {
  const [all, setAll] = useState(false);
  if (rows.length === 0) return null;
  const draw = (r) => <Statement key={r.id} row={r} party={party} others={others} differs={differs} />;
  return (
    <section className="pm-group">
      <h3>{title}</h3>
      <ul className="pm-rows">{rows.slice(0, FIRST_ROWS).map(draw)}</ul>
      {rows.length > FIRST_ROWS && (
        <>
          <Unfold open={all}><ul className="pm-rows pm-rows-rest">{rows.slice(FIRST_ROWS).map(draw)}</ul></Unfold>
          <button type="button" className="pm-showall" aria-expanded={all} onClick={() => setAll((a) => !a)}>
            {all ? "Show fewer" : `Show all ${rows.length}`}
          </button>
        </>
      )}
    </section>
  );
}

function Promises({ party, manifesto }) {
  const [open, setOpen] = useState(false);
  if (!manifesto) return null;
  return (
    <div className="pm-promises">
      <button type="button" className="party-card-cta" style={chip(party.color)} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {open ? "Hide" : "See"} what {manifesto.shortName} promised
      </button>
      <Unfold open={open}>
        <div className="pm-promise-body">
          <SinceList partyKey={party.key} />
          <ul>{manifesto.highlights.map((h) => <BulletLine key={h} color={party.color}>{h}</BulletLine>)}</ul>
          {manifesto.sections?.map((s) => (
            <section key={s.heading}>
              <h4 style={{ color: readable(party.color) }}>{s.heading}</h4>
              <ul>{s.points.map((pt) => <BulletLine key={pt} small color={party.color}>{pt}</BulletLine>)}</ul>
            </section>
          ))}
          <p>
            Our summary of the {manifesto.manifestoYear} manifesto.{" "}
            <a href={manifesto.manifestoUrl} target="_blank" rel="noreferrer" style={{ color: readable(party.color) }}>Read “{manifesto.manifestoTitle}”<span className="sr-only"> (opens in a new tab)</span> ↗</a>
          </p>
        </div>
      </Unfold>
    </div>
  );
}

// The top of the quiz results: your closest party as one of the "What parties promise" cards (its colour, its leader), with how well it matches you,
// where you agree and differ, who else is on your side where you differ, and its promises.
export default function PartyResultCard({ results, answers, onCompare }) {
  const top = results[0];
  const others = useMemo(() => results.slice(1), [results]);
  const { agree, differ, tally, between } = useMemo(() => compareWithParties(answers, top.key, others.map((p) => p.key), QUESTIONS), [answers, top.key, others]);
  const manifesto = PARTY_MANIFESTOS.find((m) => m.key === top.key);
  const leader = leaderOf(top.key);
  const pct = useCountUp(top.pct);
  const level = others.filter((p) => p.pct === top.pct).map((p) => p.name);
  return (
    <article className="pm-result" style={{ "--p": top.color }}>
      <div className="party-band pm-band" data-large="0" data-leader={leader ? "1" : "0"} style={{ ...chip(top.color), "--c": top.color }}>
        <div className="pb-text">
          <span className="pb-kicker"><IconStar size={13} filled />Your closest match</span>
          <h2 className="pb-name">{top.name}</h2>
          {manifesto && <q className="pb-quote">{manifesto.manifestoTitle}</q>}
          {leader && <span className="pm-leader">{leader.role}: {leader.name}</span>}
        </div>
        <div className="pb-seats" role="img" aria-label={`${top.pct}% match with your answers`}>
          <span className="pb-num">{pct}%</span>
          <small>match with your answers</small>
          <span className="pb-bar" aria-hidden="true"><i style={{ "--w": Math.max(top.pct / 100, 0.012) }} /></span>
        </div>
        {leader && <LeaderPortrait leader={leader} />}
      </div>

      <div className="pm-body">
        {level.length > 0 && <p className="pm-note">{level.join(" and ")} scored the same.</p>}
        <ul className="pm-count">
          <li data-kind="agree"><b>{agree.length}</b> you agree on</li>
          <li data-kind="differ"><b>{differ.length}</b> you differ on</li>
          <li><b>{between}</b> in between or not sure</li>
        </ul>
        {agree.length === 0 && differ.length === 0 && <p className="pm-note">Your answers sit somewhere in the middle, with no clear agreements or disagreements.</p>}
        <Statements title="Where you agree" rows={agree} party={top} others={others} />
        <Statements title="Where you differ" rows={differ} party={top} others={others} differs />
        {tally.length > 0 && (
          <section className="pm-group">
            <h3>Parties on your side where you differ</h3>
            <div className="pm-tally">
              {tally.map(({ key, count }) => {
                const p = others.find((o) => o.key === key);
                return (
                  <button type="button" key={key} style={{ "--c": p.color }} onClick={() => onCompare(key)}>
                    <Face party={p} />
                    <span><b>{p.name}</b><small>{count} of {differ.length} · {p.pct}% overall</small></span>
                  </button>
                );
              })}
            </div>
            <p className="pm-note">Press a party to compare it with all your answers.</p>
          </section>
        )}
        <Promises party={top} manifesto={manifesto} />
        <p className="pm-source" style={{ fontFamily: FONT_BODY, color: COLORS.inkSoft }}>
          Agreement is judged on the quiz statements only. Positions come from the 2024 manifestos, updated where a party has since changed course, and were last checked on {CHECKED_ON}.{" "}
          {MANIFESTO_SOURCES[top.key] && <a href={MANIFESTO_SOURCES[top.key]} target="_blank" rel="noreferrer" style={{ color: readable(COLORS.accent), fontWeight: 700 }}>Read the manifesto PDF<span className="sr-only"> (opens in a new tab)</span></a>}
        </p>
        <p className="pm-links">
          <a href="#/parties">Compare every party’s promises</a>
          <a href="#/history/parties">How the parties got here</a>
        </p>
      </div>
    </article>
  );
}

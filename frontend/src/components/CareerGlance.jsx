/** @jsxImportSource react */
import { useState } from "react";
import { careerStrips } from "../lib/careerGlance";
import { careerPath, climb } from "../lib/careerClimb";
import { partyColourByName } from "../lib/careerTimeline";
import { useBenchmarks } from "../lib/useBenchmarks";
import { useOpenPanel } from "../lib/useOpenPanel";
import { useGo } from "./story/useGo";
import FaceImg from "./FaceImg";
import SlidePanel from "./SlidePanel";
import "../career.css";

const SIDE = { gov: "Government", opp: "Opposition", party: "Party", seat: "Seat" };
const SHORT = { mp: "Backbench", whip: "Whip", junior: "Junior", state: "Minister", cabinet: "Cabinet", leader: "Leader" };
const AS = { whip: "a whip", junior: "a junior post", state: "Minister of State", cabinet: "Cabinet level", leader: "party leader" };
// a party post needs no "in their party": the only one on the ladder is leader
const IN = { gov: " in government", opp: " in opposition" };
// the chart's rows, in pixels: one for each rank, the highest at the top
const ROW = 38;
const rowY = (rank) => (5 - rank) * ROW + ROW / 2;
const BASE = rowY(0);

const rankId = (key) => `cg-rank-${key}`;
const factId = (key) => `cg-fact-${key}`;
const same = () => true;
const year = (t) => new Date(t).getFullYear();
const month = (t) => new Date(t).toLocaleDateString("en-GB", { month: "short", year: "numeric" });

function Entries({ items }) {
  return (
    <ul className="cg-list">
      {items.map((e, i) => (
        <li key={`${e.title}-${e.when}-${i}`} data-mark={e.mark} data-side={e.side === "seat" ? undefined : e.side}>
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
  return person.thumbnail_url && !broken ? <FaceImg src={person.thumbnail_url} size={48} width="40" height="40" onError={() => setBroken(true)} /> : <b>{initials}</b>;
}

// the headline, in words: the highest they have been, and where they are today
function headline(ladder) {
  const top = ladder.steps[ladder.top];
  if (ladder.top === 0) return { say: "A backbencher throughout", sub: "No government or shadow post on record." };
  const best = top.items.find((e) => e.current) ?? top.items[0];
  const say = best.current ? `Now ${AS[top.key]}${IN[best.side] ?? ""}` : `Highest so far: ${AS[top.key]}${IN[best.side] ?? ""}`;
  const sub = ladder.now ? `${ladder.now === best ? "" : "Today: "}${ladder.now.title}, since ${ladder.now.when.replace(/ to now$/, "")}.` : `Last held in ${best.when.split(" to ").pop()}. A backbencher since.`;
  return { say, sub };
}

// The career as one line through time: along the bottom rank while a backbencher, stepping up for each post and back down when it ends.
function Path({ path, ladder, person }) {
  const { openKey, closingKey, from, toggle, dropClosing } = useOpenPanel({ idFor: rankId, sameRow: same, reveal: true });
  const [ref, go] = useGo(0.2);
  const span = Math.max(1, path.to - path.from);
  const at = (t) => `${Math.min(100, Math.max(0, ((t - path.from) / span) * 100))}%`;
  const wide = (a, b) => `${((b - a) / span) * 100}%`;
  const first = year(path.from);
  const every = Math.max(1, Math.ceil((year(path.to) - first) / 6));
  const ticks = [];
  for (let y = first + 1; y <= year(path.to); y += every) ticks.push(y);
  const last = path.spells[path.spells.length - 1];
  const sides = ["gov", "opp", "party"].filter((k) => path.spells.some((s) => s.side === k));
  return (
    <div ref={ref} className="cg-path" data-go={go}>
      <div className="cg-chart">
        <ol className="cg-ranks">
          {ladder.steps.map((s, i) => (
            <li key={s.key} data-held={i === 0 || s.items.length ? "1" : "0"}>
              <button type="button" disabled={!s.items.length} aria-expanded={s.items.length ? openKey === s.key : undefined} aria-controls={s.items.length ? rankId(s.key) : undefined}
                aria-label={`${s.label}: ${i === 0 ? "their seats" : s.items.length === 1 ? "1 post" : s.items.length ? `${s.items.length} posts` : "not held"}`} onClick={() => toggle(s.key)}>
                <span className="cg-long">{s.label}</span><span className="cg-short">{SHORT[s.key]}</span>
                {i > 0 && s.items.length > 0 && <i>{s.items.length}</i>}
              </button>
            </li>
          )).reverse()}
          <li className="cg-ranks-votes" aria-hidden="true">Elections</li>
        </ol>
        <div className="cg-plot" aria-hidden="true">
          <div className="cg-field">
            {ladder.steps.map((s, i) => <span key={s.key} className="cg-line" style={{ top: rowY(i) }} />)}
            {path.votes.map((v) => <span key={`l-${v.at}-${v.seat}`} className="cg-pole" style={{ left: at(v.at) }} />)}
            <div className="cg-draw">
              {path.spells.map((s, i) => {
                const prev = path.spells[i - 1];
                const style = { left: at(s.from), width: wide(s.from, s.to) };
                if (s.rank === null) return <span key={s.from} className="cg-away" style={{ ...style, top: BASE }} title={`Not an MP, ${month(s.from)} to ${month(s.to)}`} />;
                const y = rowY(s.rank);
                return (
                  <span key={s.from}>
                    {s.rank > 0 && <span className="cg-area" data-side={s.side} style={{ ...style, top: y, height: BASE - y }} />}
                    {prev && prev.rank !== null && prev.rank !== s.rank && <span className="cg-riser" data-side={(s.rank > prev.rank ? s.side : prev.side) ?? undefined} style={{ left: at(s.from), top: Math.min(y, rowY(prev.rank)), height: Math.abs(y - rowY(prev.rank)) }} />}
                    <span className="cg-bar" data-side={s.side ?? undefined} style={{ ...style, top: y }} title={`${s.titles.join("; ") || "Backbencher"}, ${month(s.from)} to ${s.to === path.to ? "now" : month(s.to)}`}
                      onClick={() => ladder.steps[s.rank].items.length && toggle(ladder.steps[s.rank].key)} />
                  </span>
                );
              })}
            </div>
            {last && last.rank !== null && <span className="cg-face" data-side={last.side ?? undefined} style={{ top: rowY(last.rank) }}><Face person={person} /></span>}
          </div>
          <div className="cg-votes">
            {path.votes.map((v) => (
              <span key={`${v.at}-${v.seat}`} data-won={v.won ? "1" : "0"} style={{ left: at(v.at) }} title={`${v.won ? "Won" : "Lost"} ${v.seat}, ${month(v.at)}`}>
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d={v.won ? "M5 13l4 4L19 7" : "M7 7l10 10M17 7L7 17"} /></svg>
              </span>
            ))}
          </div>
          <div className="cg-years">
            <span style={{ left: 0 }} data-edge="start">{first}</span>
            {ticks.map((y) => ({ y, x: (Date.UTC(y, 0, 1) - path.from) / span })).filter((t) => t.x > 0.09 && t.x < 0.89).map((t, i) => <span key={t.y} data-thin={i % 2 ? undefined : "1"} style={{ left: `${t.x * 100}%` }}>{t.y}</span>)}
            <span style={{ left: "100%" }} data-edge="end">Now</span>
          </div>
        </div>
      </div>
      <div className="cg-under">
        {sides.length > 0 && <p className="cg-key">{sides.map((k) => <span key={k} data-side={k}>{k === "party" ? "Party post" : `In ${SIDE[k].toLowerCase()}`}</span>)}</p>}
        {ladder.other.length > 0 && (
          <button type="button" className="cg-other" aria-expanded={openKey === "other"} aria-controls={rankId("other")} onClick={() => toggle("other")}>
            {ladder.other.length === 1 ? "One other post" : `${ladder.other.length} other posts`} off this ladder
          </button>
        )}
      </div>
      {[...ladder.steps, { key: "other", label: "Other posts in Parliament or the party", items: ladder.other }].map((s) => (openKey === s.key || closingKey === s.key) && (
        <SlidePanel key={s.key} id={rankId(s.key)} aria-label={`${s.label}: the entries`} open={openKey === s.key} from={openKey === s.key ? from : 0} onGone={dropClosing}>
          <div className="cg-panel"><h4>{s.key === "mp" ? "Seats held" : s.label}</h4><Entries items={s.items} /></div>
        </SlidePanel>
      ))}
    </div>
  );
}

// Four answers in one row, each drawn the same way: the question, the figure, a line about it and a small picture.
function Facts({ facts }) {
  const { openKey, closingKey, from, toggle, dropClosing } = useOpenPanel({ idFor: factId, sameRow: same, reveal: true });
  return (
    <div className="cg-facts">
      <ul>
        {facts.map((f) => (
          <li key={f.key} style={{ "--tc": f.colour }}>
            <button type="button" disabled={!f.items.length} aria-expanded={f.items.length ? openKey === f.key : undefined} aria-controls={f.items.length ? factId(f.key) : undefined} onClick={() => toggle(f.key)}>
              <span className="cg-ask">{f.ask}{f.items.length > 0 && <i className="cg-chev" aria-hidden="true" />}</span>
              <b data-long={f.value.length > 8 ? "1" : undefined}>{f.value}</b>
              <span className="cg-sub">{f.sub}</span>
              <span className="cg-art" aria-hidden="true">{f.art}</span>
            </button>
          </li>
        ))}
      </ul>
      {facts.map((f) => (openKey === f.key || closingKey === f.key) && (
        <SlidePanel key={f.key} id={factId(f.key)} aria-label={`${f.ask}: the entries`} open={openKey === f.key} from={openKey === f.key ? from : 0} onGone={dropClosing}>
          <div className="cg-panel" style={{ "--tc": f.colour }}><h4>{f.ask}</h4><Entries items={f.items} /></div>
        </SlidePanel>
      ))}
    </div>
  );
}

// "Career so far" on the Career tab: the headline in words, the career drawn as rank against time, then four facts. Everything opens to the dated entries behind it.
// `lede` is the sentences the pictures cannot say (the seats, and any time in the Lords). `compare` is whether it is fair to set the years against other MPs'.
export default function CareerGlance({ summary, detail, person, now, lede = [], compare }) {
  const bench = useBenchmarks();
  const all = compare ? bench?.distributions?.years : null;
  const { commons, lords, elections, committees, party } = careerStrips(summary, detail, now);
  const ladder = climb(detail, now);
  const path = careerPath(detail, now);
  const { say, sub } = headline(ladder);

  const facts = [];
  if (commons) {
    const typical = all?.length ? Math.floor(all[Math.floor(all.length / 2)]) : null;
    const below = all?.length ? Math.round((all.filter((n) => Math.floor(n) < commons.value).length / all.length) * 100) : null;
    const value = commons.head.replace(/ in the Commons$/, "");
    facts.push({
      key: "time", ask: "Time as an MP", colour: "#3563E9", value, items: [...commons.items, ...(lords?.items ?? [])],
      sub: all?.length ? (commons.value > typical ? `Longer than ${below}% of MPs sitting now` : `The typical MP has served ${typical} years`) : commons.line,
      art: all?.length ? <span className="cg-meter"><i style={{ width: `${Math.max(4, below)}%` }} /></span> : <span className="cg-meter"><i style={{ width: "100%" }} /></span>,
    });
  }
  if (elections) {
    const { medals } = elections;
    const won = medals.filter((m) => m.won).length;
    facts.push({
      key: "elections", ask: "Elections", colour: "#1F9D55", value: `${won} of ${medals.length}`, items: elections.items,
      sub: won === medals.length ? "Won every time they stood" : `Won, with ${medals.length - won} lost`,
      art: <span className="cg-dots">{medals.slice(-12).map((m, i) => <i key={i} data-won={m.won ? "1" : "0"} />)}</span>,
    });
  }
  const sitting = committees.tags.filter((t) => t.current);
  facts.push({
    key: "committees", ask: "Committees now", colour: "#0E8C9A", value: String(summary.committeesNow), items: committees.items,
    sub: sitting.length ? `${sitting[0].name}${sitting.length > 1 ? ` and ${sitting.length - 1} more` : ""}` : committees.items.length ? "None at the moment" : "None on record",
    art: <span className="cg-dots cg-squares">{committees.tags.slice(0, 14).map((t, i) => <i key={i} data-won={t.current ? "1" : "0"} />)}</span>,
  });
  if (party) {
    facts.push({
      key: "party", ask: "Party", colour: partyColourByName(party.name), value: party.name, items: party.items,
      sub: summary.partyChanges ? party.line : "The whole time",
      art: <span className="cg-ribbon">{party.segments.map((s, i) => <i key={i} style={{ flexGrow: s.weight, background: partyColourByName(s.name) }} title={`${s.name}, ${s.from} to ${s.to}`} />)}</span>,
    });
  }

  return (
    <section className="cg" aria-labelledby="cg-title">
      <div className="cg-head">
        <h2 id="cg-title">Career so far</h2>
        {lede.map((line) => <p key={line}>{line}</p>)}
      </div>
      <div className="cg-card">
        <div className="cg-say">
          <h3>{say}</h3>
          <p>{sub}</p>
        </div>
        {path && <Path path={path} ladder={ladder} person={person} />}
        <Facts facts={facts} />
      </div>
    </section>
  );
}

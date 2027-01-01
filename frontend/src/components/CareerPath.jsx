/** @jsxImportSource react */
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { inPower } from "../lib/careerClimb";
import { duration, ms } from "../lib/careerTimeline";
import { useOpenPanel } from "../lib/useOpenPanel";
import { useGo } from "./story/useGo";
import FaceImg from "./FaceImg";
import SlidePanel from "./SlidePanel";

const SHORT = { mp: "Backbench", whip: "Whip", junior: "Junior", state: "Minister", cabinet: "Cabinet", leader: "Leader" };
const SIDE = { gov: "In government", opp: "In opposition", party: "Party post" };
const COLOUR = { gov: "var(--gov)", opp: "var(--opp)", party: "var(--party)" };
const PLAIN = "var(--plain)";
const POWER = { Labour: "Labour government", Conservative: "Conservative government", Coalition: "Coalition government" };
const WHO_IN = { Labour: "Labour in government", Conservative: "the Conservatives in government", Coalition: "a Conservative and Liberal Democrat coalition" };

const rankId = (key) => `cg-rank-${key}`;
const same = () => true;
const year = (t) => new Date(t).getFullYear();
const month = (t) => new Date(t).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
const iso = (t) => new Date(t).toISOString().slice(0, 10);

// The chart's rows. A rank they never reached gets a slimmer row, so the picture is mostly about where they have been.
function rows(top) {
  const height = [0, 1, 2, 3, 4, 5].map((r) => (r <= top ? 40 : 26));
  const y = [];
  let total = 0;
  for (let r = 5; r >= 0; r--) {
    y[r] = total + height[r] / 2;
    total += height[r];
  }
  return { height, y, total };
}

// A stepped line with its corners rounded off.
function rounded(points, r = 8) {
  const towards = (a, b, d) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [a[0] + ((b[0] - a[0]) / len) * d, a[1] + ((b[1] - a[1]) / len) * d];
  };
  const p = points.filter((pt, i) => !i || pt[0] !== points[i - 1][0] || pt[1] !== points[i - 1][1]);
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 1; i < p.length - 1; i++) {
    const cut = Math.min(r, Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / 2, Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) / 2);
    const [a, b] = [towards(p[i], p[i - 1], cut), towards(p[i], p[i + 1], cut)];
    d += ` L${a[0]} ${a[1]} Q${p[i][0]} ${p[i][1]} ${b[0]} ${b[1]}`;
  }
  const end = p[p.length - 1];
  return `${d} L${end[0]} ${end[1]}`;
}

// The spells split into unbroken runs: a time out of the Commons breaks the line.
function runs(spells) {
  const out = [[]];
  for (const s of spells) {
    if (s.rank === null) out.push([]);
    else out[out.length - 1].push(s);
  }
  return out.filter((r) => r.length);
}

// What they were doing in one chapter, in words.
function describe(c) {
  if (c.titles.length) return c.titles.join(" and ");
  return c.rank === null ? "Not an MP at this time" : "A backbencher, with no government or shadow post";
}

function Face({ person }) {
  const [broken, setBroken] = useState(false);
  const initials = String(person.name).split(" ").filter((w) => /^[A-Z]/.test(w)).slice(-2).map((w) => w[0]).join("");
  return person.thumbnail_url && !broken ? <FaceImg src={person.thumbnail_url} size={48} width="40" height="40" onError={() => setBroken(true)} /> : <b>{initials}</b>;
}

function Icon({ d, fill }) {
  return <svg viewBox="0 0 24 24" width="14" height="14" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth={fill ? 0 : 3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}

// Plays the career from the start: each chapter gets the same time, and the marker travels across it. `at` is the moment shown, or null when not playing.
function useReplay(chapters) {
  const [at, setAt] = useState(null);
  const frame = useRef(0);
  const stop = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    setAt(null);
  };
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const play = () => {
    const step = Math.min(1600, Math.max(700, 9000 / chapters.length));
    let began = null;
    const tick = (now) => {
      began ??= now;
      const gone = now - began;
      const i = Math.floor(gone / step);
      if (i >= chapters.length) return stop();
      const c = chapters[i];
      setAt(c.from + (c.to - c.from - 1) * Math.min(1, (gone - i * step) / (step * 0.7)));
      frame.current = requestAnimationFrame(tick);
    };
    cancelAnimationFrame(frame.current);
    setAt(chapters[0].from);
    frame.current = requestAnimationFrame(tick);
  };
  return { at, play, stop };
}

// The career as one line through time: along the bottom rank while a backbencher, stepping up for each post and back down when it ends.
// Point at it, drag along it, use the arrows or press Replay, and the marker and the line of words underneath show what they were doing then.
export default function CareerPath({ path, ladder, person, onPick }) {
  const { openKey, closingKey, from, toggle, dropClosing } = useOpenPanel({ idFor: rankId, sameRow: same, reveal: true });
  const [ref, go] = useGo(0.2);
  const field = useRef(null);
  const [width, setWidth] = useState(600);
  const [pinned, setPinned] = useState(null);
  const [hover, setHover] = useState(null);
  const replay = useReplay(path.chapters);
  const gradient = useId();
  const fade = useId();

  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return undefined;
    const read = () => el.clientWidth && setWidth(el.clientWidth);
    read();
    if (typeof ResizeObserver === "undefined") return undefined;
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const { height, y, total } = rows(ladder.top);
  const span = Math.max(1, path.to - path.from);
  const x = (t) => (Math.min(path.to, Math.max(path.from, t)) - path.from) * (width / span);
  const pct = (t) => `${(x(t) / width) * 100}%`;

  const shown = hover ?? replay.at ?? pinned ?? path.to;
  const found = path.chapters.findIndex((c) => shown >= c.from && shown < c.to);
  const index = found === -1 ? path.chapters.length - 1 : found;
  const chapter = path.chapters[index];
  const level = y[chapter.rank ?? 0];
  const moved = shown < path.to;
  const many = path.chapters.length > 1;
  // the posts behind the moment shown, each of which can be pressed
  const entries = [...ladder.steps.slice(1).flatMap((s) => s.items), ...ladder.other];
  const posts = chapter.titles.map((title) => {
    const held = entries.filter((e) => e.title === title);
    return held.find((e) => ms(e.start) < chapter.to && (!e.end || ms(e.end) > chapter.from)) ?? held[0];
  }).filter(Boolean);
  const where = [SIDE[chapter.side], chapter.seat && `MP for ${chapter.seat}`, posts.length > 2 && `${posts.length - 2} more`].filter(Boolean).join(", ");

  const moment = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    return path.from + span * Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
  };
  // jumping to a chapter puts the marker in the middle of it; the latest one is simply "now"
  const jump = (i) => {
    replay.stop();
    const c = path.chapters[Math.min(path.chapters.length - 1, Math.max(0, i))];
    setPinned(c === path.chapters[path.chapters.length - 1] ? null : (c.from + c.to) / 2);
  };
  const keys = (e) => {
    const to = { ArrowLeft: index - 1, ArrowDown: index - 1, ArrowRight: index + 1, ArrowUp: index + 1, Home: 0, End: path.chapters.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    jump(to);
  };

  // One colour along the line for each spell. The upright next to a backbench spell keeps the colour of the post: grey starts a little way along the flat.
  const colours = path.spells.filter((s) => s.rank !== null).flatMap((s, i, all) => {
    const [a, b] = [x(s.from), x(s.to)];
    if (!s.side) return b - a > 20 ? [[(a + 10) / width, PLAIN], [(b - 10) / width, PLAIN]] : [];
    const blend = Math.min(4, (b - a) / 2);
    const start = all[i - 1] && !all[i - 1].side ? a - 8 : a + blend;
    const end = all[i + 1] && !all[i + 1].side ? b + 8 : b - blend;
    return [[start / width, COLOUR[s.side]], [end / width, COLOUR[s.side]]];
  });
  const lines = runs(path.spells).map((run) => {
    const points = run.flatMap((s) => [[x(s.from), y[s.rank]], [x(s.to), y[s.rank]]]);
    return { key: run[0].from, line: rounded(points), area: `${rounded(points)} L${x(run[run.length - 1].to)} ${y[0]} L${x(run[0].from)} ${y[0]} Z` };
  });
  // a dot wherever one post gave way to another on the same rank and side
  const swaps = path.chapters.filter((c, i) => {
    const prev = path.chapters[i - 1];
    return prev && c.rank > 0 && prev.rank === c.rank && prev.side === c.side && prev.titles.join() !== c.titles.join();
  }).reduce((out, c) => (out.length && x(c.from) - x(out[out.length - 1].from) < 14 ? out : [...out, c]), []);

  // ticks for elections close together are nudged apart, so each can be seen and pressed
  const gap = width < 420 ? 18 : 24;
  const ticks = path.votes.map((v) => x(v.at));
  for (let i = 1; i < ticks.length; i++) ticks[i] = Math.max(ticks[i], ticks[i - 1] + gap);
  for (let i = ticks.length - 1; i >= 0; i--) ticks[i] = Math.min(ticks[i], i === ticks.length - 1 ? width : ticks[i + 1] - gap);

  // the year goes under each election, where there is room for it
  const labels = [];
  let last = -100;
  for (const v of path.votes) {
    const at = x(v.at);
    if (at - last < 38 || at > width - 46) continue;
    labels.push({ key: `${v.at}`, at, text: year(v.at) });
    last = at;
  }
  if (!labels.length || labels[0].at > 38) labels.unshift({ key: "start", at: 0, text: year(path.from) });

  const power = inPower(path.from, path.to).map((g) => ({ ...g, left: x(g.from), wide: x(g.to) - x(g.from) }));
  const sides = ["gov", "opp", "party"].filter((k) => path.spells.some((s) => s.side === k));
  const said = `${month(chapter.from)} to ${chapter.to === path.to ? "now" : month(chapter.to)}`;

  return (
    <div ref={ref} className="cg-path" data-go={go} data-moving={replay.at !== null || hover !== null ? "1" : "0"}>
      <div className="cg-chart">
        <ol className="cg-ranks">
          {ladder.steps.map((s, i) => (
            <li key={s.key} style={{ height: height[i] }} data-held={i === 0 || s.items.length ? "1" : "0"} data-here={chapter.rank === i ? "1" : "0"}>
              <button type="button" disabled={!s.items.length} aria-expanded={s.items.length ? openKey === s.key : undefined} aria-controls={s.items.length ? rankId(s.key) : undefined}
                aria-label={`${s.label}: ${i === 0 ? "their seats" : s.items.length === 1 ? "1 post" : s.items.length ? `${s.items.length} posts` : "not held"}`} onClick={() => toggle(s.key)}>
                <span className="cg-long">{s.label}</span><span className="cg-short">{SHORT[s.key]}</span>
                {i > 0 && s.items.length > 0 && <i>{s.items.length}</i>}
              </button>
            </li>
          )).reverse()}
          <li className="cg-ranks-votes" aria-hidden="true">Elections</li>
          <li className="cg-ranks-gov" aria-hidden="true">In power</li>
        </ol>
        <div className="cg-plot">
          <div
            ref={field}
            className="cg-field"
            style={{ height: total }}
            role="slider"
            tabIndex={0}
            aria-label={`Move through ${person.name}'s career`}
            aria-valuemin={1}
            aria-valuemax={path.chapters.length}
            aria-valuenow={index + 1}
            aria-valuetext={`${said}: ${describe(chapter)}`}
            onKeyDown={keys}
            onPointerMove={(e) => { if (e.pointerType === "mouse" || e.buttons) { replay.stop(); setHover(moment(e)); } }}
            onPointerDown={(e) => { replay.stop(); const t = moment(e); setHover(t); setPinned(t); }}
            onPointerUp={(e) => { if (e.pointerType !== "mouse") setHover(null); else setPinned(moment(e)); }}
            onPointerLeave={() => setHover(null)}
            onPointerCancel={() => setHover(null)}
          >
            {ladder.steps.map((s, i) => <span key={s.key} className="cg-line" data-here={chapter.rank === i ? "1" : "0"} style={{ top: y[i] }} />)}
            {path.votes.map((v) => <span key={`l-${v.at}-${v.seat}`} className="cg-pole" style={{ left: pct(v.at) }} />)}
            <div className="cg-draw">
              <svg width="100%" height={total} viewBox={`0 0 ${width} ${total}`} preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={width} y2="0">
                    {colours.map(([at, colour], i) => <stop key={i} offset={Math.min(1, Math.max(0, at))} style={{ stopColor: colour }} />)}
                  </linearGradient>
                  <linearGradient id={`${fade}-down`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#fff" stopOpacity="1" />
                    <stop offset="1" stopColor="#fff" stopOpacity="0.16" />
                  </linearGradient>
                  {/* the shading under the line is strongest just below it and fades towards the bottom row */}
                  <mask id={fade} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={total}>
                    <rect x="0" y="0" width={width} height={total} fill={`url(#${fade}-down)`} />
                  </mask>
                </defs>
                {path.spells.filter((s) => s.rank === null).map((s) => <line key={s.from} className="cg-away" x1={x(s.from)} x2={x(s.to)} y1={y[0]} y2={y[0]} />)}
                {lines.map((l) => <path key={`a-${l.key}`} d={l.area} fill={`url(#${gradient})`} mask={`url(#${fade})`} className="cg-area" />)}
                {/* the gradient has no height of its own on a flat line, which is why it is drawn in the chart's units */}
                {lines.map((l) => <path key={l.key} d={l.line} fill="none" stroke={`url(#${gradient})`} strokeWidth="6" strokeLinecap="round" />)}
                {swaps.map((c) => <circle key={c.from} className="cg-swap" cx={x(c.from)} cy={y[c.rank]} r="4.500" style={{ stroke: COLOUR[c.side] }} />)}
              </svg>
            </div>
            <span className="cg-cursor" data-on={moved ? "1" : "0"} style={{ left: pct(shown) }} aria-hidden="true" />
            <span className="cg-face" data-side={chapter.side ?? undefined} style={{ left: pct(shown), top: level }} aria-hidden="true"><Face person={person} /></span>
          </div>
          <div className="cg-votes">
            {path.votes.map((v, i) => (
              <button type="button" className="cg-vote" key={`${v.at}-${v.seat}`} data-won={v.won ? "1" : "0"} style={{ left: `${(ticks[i] / width) * 100}%` }} title={`${v.won ? "Won" : "Lost"} ${v.seat}, ${month(v.at)}: see the result`}
                aria-label={`${v.won ? "Won" : "Lost"} ${v.seat}, ${month(v.at)}: see the result`} aria-haspopup="dialog"
                onClick={(e) => { replay.stop(); setPinned(v.at + 86400000); onPick({ votes: [v], title: v.seat }, e.currentTarget); }}>
                <Icon d={v.won ? "M5 13l4 4L19 7" : "M7 7l10 10M17 7L7 17"} />
              </button>
            ))}
            {labels.map((l) => <span key={l.key} data-edge={l.at < 14 ? "start" : undefined} style={{ left: `${(l.at / width) * 100}%` }}>{l.text}</span>)}
            <span data-edge="end" style={{ left: "100%" }}>Now</span>
          </div>
          <div className="cg-gov" role="img" aria-label={`In power: ${power.map((g) => `${WHO_IN[g.party]} from ${year(g.from)}`).join(", then ")}`}>
            {power.map((g) => (
              <span key={g.from} data-party={g.party} style={{ left: `${(g.left / width) * 100}%`, width: `${(g.wide / width) * 100}%` }} title={`${POWER[g.party]}, ${month(g.from)} to ${g.to === path.to ? "now" : month(g.to)}`}>
                {g.wide >= 150 ? POWER[g.party] : g.wide >= 82 ? (g.party === "Conservative" ? "Conservative" : g.party) : g.wide >= 34 ? { Labour: "Lab", Conservative: "Con", Coalition: "Coal." }[g.party] : ""}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="cg-now" data-side={chapter.side ?? undefined}>
        <p className="cg-now-when">
          <b>{said}</b>
          <span>{duration(iso(chapter.from), iso(chapter.to), path.to)}</span>
        </p>
        <div className="cg-now-what" data-many={posts.length > 1 ? "1" : "0"}>
          {posts.length ? posts.slice(0, 2).map((e) => (
            <button key={`${e.title}-${e.start}`} type="button" className="cg-term" aria-haspopup="dialog" title="See what this job is" onClick={(ev) => { replay.stop(); onPick(e, ev.currentTarget); }}>
              <span>{e.title}</span><i aria-hidden="true">i</i>
            </button>
          )) : <b>{describe(chapter)}</b>}
          <span className="cg-now-where">{where}</span>
        </div>
        {many && (
          <div className="cg-now-go">
            <button type="button" aria-label="Earlier" disabled={index === 0} onClick={() => jump(index - 1)}><Icon d="M15 5l-7 7 7 7" /></button>
            <button type="button" aria-label="Later" disabled={index === path.chapters.length - 1} onClick={() => jump(index + 1)}><Icon d="M9 5l7 7-7 7" /></button>
            <button type="button" className="cg-play" onClick={() => { if (replay.at !== null) return replay.stop(); setPinned(null); replay.play(); }}>
              <Icon d={replay.at === null ? "M7 4.500v15l12-7.500z" : "M6 5h4v14H6zM14 5h4v14h-4z"} fill />{replay.at === null ? "Replay" : "Stop"}
            </button>
          </div>
        )}
      </div>

      <div className="cg-under">
        {sides.length > 0 && <p className="cg-key">{sides.map((k) => <span key={k} data-side={k}>{SIDE[k]}</span>)}</p>}
        <p className="cg-tip">{many ? "Point or drag along the chart to move through the years. " : ""}Press a tick, a post or any entry to read about it.</p>
        {ladder.other.length > 0 && (
          <button type="button" className="cg-other" aria-expanded={openKey === "other"} aria-controls={rankId("other")} onClick={() => toggle("other")}>
            {ladder.other.length === 1 ? "One other post" : `${ladder.other.length} other posts`} off this ladder
          </button>
        )}
      </div>
      {[...ladder.steps, { key: "other", label: "Other posts in Parliament or the party", items: ladder.other }].map((s) => (openKey === s.key || closingKey === s.key) && (
        <SlidePanel key={s.key} id={rankId(s.key)} aria-label={`${s.label}: the entries`} open={openKey === s.key} from={openKey === s.key ? from : 0} onGone={dropClosing}>
          <div className="cg-panel"><h4>{s.key === "mp" ? "Seats held" : s.label}</h4><Entries items={s.items} onPick={onPick} /></div>
        </SlidePanel>
      ))}
    </div>
  );
}

const WHO = { gov: "Government", opp: "Opposition", party: "Party" };

export function Entries({ items, onPick }) {
  return (
    <ul className="cg-list">
      {items.map((e, i) => (
        <li key={`${e.title}-${e.when}-${i}`} data-mark={e.mark} data-side={e.side === "seat" ? undefined : e.side}>
          <button type="button" aria-haspopup="dialog" onClick={(ev) => onPick(e, ev.currentTarget)}>
            <b>{e.title}</b>
            {e.sub && <span>{e.sub}</span>}
            <span className="cg-when">{WHO[e.side] && <i>{WHO[e.side]}</i>}{e.when}{e.length ? `, ${e.length}` : ""}{e.current && <em>Current</em>}</span>
            <i className="cg-go" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}

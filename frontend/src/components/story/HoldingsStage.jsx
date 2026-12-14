/** @jsxImportSource react */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import CountUp from "../CountUp";
import { useGo } from "./useGo";
import { HolderFace } from "./HoldingsBits";
import { declaringMembers, concentration, latestEntries, arrangeWho, arrangeParty, arrangeCount, chambers, sizeFor } from "../../lib/holdingsStage";
import { totals, kindCounts, displayName } from "../../lib/holdingsView";
import { lookUp } from "../../lib/holdingsLookup";
import { counted } from "../../lib/format";
import "../../holdings.css";
import { toCss, uiZoom } from "../../lib/zoom";

// The opening picture of the Shares and investments page: one dot for every member of both Houses. The dots are rearranged by three buttons (who declares a holding, which
// parties they sit with, how many each declares), and pointing at or tapping a lit dot says who it is. Every figure in it is also written out as text.

const n = (v) => Number(v ?? 0).toLocaleString("en-GB");
const whole = (v) => Math.round(v).toLocaleString("en-GB");
const day = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" });
const sum = (m) => [...m.values()].reduce((a, b) => a + b, 0);

const VIEWS = [
  { key: "who", label: "Who declares" },
  { key: "party", label: "By party" },
  { key: "count", label: "How many each" },
];
// brighter than the colours used on the pale cards, to read on the dark stage
const DOTS = { C: "#5BB4DC", L: "#E3B04B", quiet: "#2C3F5E" };

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lift = ([r, g, b], by) => [r, g, b].map((v) => v + (255 - v) * by);
const ease = (t) => 1 - (1 - t) ** 3;
const calm = () => typeof document !== "undefined" && document.documentElement.hasAttribute("data-calm");

// The dots on a canvas. `dots` is the arrangement to show; a change of arrangement glides there.
function Field({ dots, w, h, lit, still, picked, onPick, members, label }) {
  const canvas = useRef(null);
  const now = useRef(null); // what is on screen: [x, y, r, alpha, red, green, blue] for each dot
  const frame = useRef(0);
  const pickedRef = useRef(picked);
  const box = useRef({ scale: 1 });

  const draw = useCallback(() => {
    const el = canvas.current;
    const state = now.current;
    const ctx = el?.getContext?.("2d");
    if (!ctx || !state) return;
    const { scale, dpr = 1 } = box.current;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, el.width, el.height);
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    // neighbouring dots of the same colour are painted in one go: fifteen hundred separate fills are slow on an older phone
    let style = null;
    const paint = () => { if (style) ctx.fill(); };
    for (const [x, y, r, alpha, red, green, blue] of state) {
      if (alpha <= 0.01) continue;
      const next = `${Math.round(alpha * 100) / 100}|rgb(${red | 0},${green | 0},${blue | 0})`;
      if (next !== style) {
        paint();
        style = next;
        const [opacity, colour] = next.split("|");
        ctx.globalAlpha = Number(opacity);
        ctx.fillStyle = colour;
        ctx.beginPath();
      }
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    paint();
    const at = pickedRef.current;
    if (at != null && state[at]) {
      const [x, y, r] = state[at];
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2.5 / scale;
      ctx.beginPath();
      ctx.arc(x, y, r + 3.5 / scale, 0, Math.PI * 2);
      ctx.stroke();
    }
  }, []);

  // keep the canvas sharp at whatever size it is drawn
  useLayoutEffect(() => {
    const el = canvas.current;
    if (!el) return undefined;
    const fit = () => {
      const width = el.clientWidth || w;
      const dpr = Math.min(3, (window.devicePixelRatio || 1) * uiZoom());
      el.width = Math.round(width * dpr);
      el.height = Math.round(((width * h) / w) * dpr);
      box.current = { scale: width / w, dpr };
      draw();
    };
    fit();
    if (typeof ResizeObserver === "undefined") return undefined;
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    // the page's scale (lib/display.js) can change with the window while the picture's own width stays the same
    window.addEventListener("resize", fit);
    return () => { watch.disconnect(); window.removeEventListener("resize", fit); };
  }, [w, h, draw]);

  useEffect(() => {
    // before the picture has been scrolled to, every dot is drawn unlit, so that the lit ones can come on in front of the reader
    const goal = dots.map((d, i) => {
      const [red, green, blue] = rgb(!lit && i < members ? DOTS.quiet : d.colour);
      return [d.x, d.y, d.r, d.show, red, green, blue];
    });
    cancelAnimationFrame(frame.current);
    const from = now.current;
    if (!from || from.length !== goal.length || still || calm()) {
      now.current = goal;
      draw();
      return undefined;
    }
    const start = performance.now();
    const step = (time) => {
      let done = true;
      now.current = goal.map((to, i) => {
        // the dots set off one after another, left to right across the picture
        const t = Math.min(1, Math.max(0, (time - start - (to[0] / w) * 450) / 750));
        if (t < 1) done = false;
        const k = ease(t);
        return to.map((v, j) => from[i][j] + (v - from[i][j]) * k);
      });
      draw();
      if (!done) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame.current);
  }, [dots, lit, still, members, w, draw]);

  useEffect(() => { pickedRef.current = picked; draw(); }, [picked, draw]);

  // the nearest lit dot to the pointer, if it is close
  const find = (e) => {
    const rect = canvas.current.getBoundingClientRect();
    const x = toCss(e.clientX - rect.left) / box.current.scale;
    const y = toCss(e.clientY - rect.top) / box.current.scale;
    let best = null;
    let near = Infinity;
    for (let i = 0; i < members; i++) {
      const d = dots[i];
      const gap = Math.hypot(d.x - x, d.y - y) - d.r;
      if (gap < near) { near = gap; best = i; }
    }
    return near * box.current.scale <= 12 ? best : null;
  };

  return (
    <canvas
      ref={canvas} role="img" aria-label={label} style={{ aspectRatio: `${w} / ${h}` }}
      onPointerMove={(e) => { if (e.pointerType === "mouse") { const i = find(e); if (i != null) onPick(i); } }}
      onClick={(e) => { const i = find(e); if (i != null) onPick(i); }}
    />
  );
}

const useNarrow = () => {
  const query = "(max-width: 640px)";
  const [narrow, setNarrow] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.(query).matches);
  useEffect(() => {
    const list = window.matchMedia?.(query);
    if (!list) return undefined;
    const onChange = () => setNarrow(list.matches);
    list.addEventListener?.("change", onChange);
    return () => list.removeEventListener?.("change", onChange);
  }, []);
  return narrow;
};

export default function HoldingsStage({ view, houses }) {
  const [ref, go] = useGo(0.2);
  const still = useReducedMotion();
  const narrow = useNarrow();
  const [mode, setMode] = useState("who");
  const [picked, setPicked] = useState(null);

  const data = useMemo(() => {
    const members = declaringMembers(view);
    return { members, t: totals(view), latest: latestEntries(view, 2), heavy: concentration(members), rows: { C: sum(kindCounts(view, "C")), L: sum(kindCounts(view, "L")) } };
  }, [view]);
  const { members, t, latest, heavy, rows } = data;
  // Which arrangements have been asked for: each is worked out the first time its button is pressed, and then kept (so it can fade out again with its labels in place).
  const [seen, setSeen] = useState({});
  const first = useMemo(() => arrangeWho({ members, totals: houses, narrow, colours: DOTS }), [members, houses, narrow]);
  const party = useMemo(() => {
    if (!seen.party) return null;
    const { dots, labels } = arrangeParty({ members, who: first.dots, narrow });
    // a shade lighter than on the pale cards, to read on the dark stage
    const light = dots.map((d, i) => {
      if (i >= members.length) return d;
      const [r, g, b] = lift(rgb(d.colour), 0.18);
      return { ...d, colour: `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}` };
    });
    return { dots: light, labels };
  }, [seen.party, members, first, narrow]);
  const count = useMemo(() => (seen.count ? arrangeCount({ members, who: first.dots, narrow, colours: DOTS }) : null), [seen.count, members, first, narrow]);
  const dots = (mode === "party" ? party : mode === "count" ? count : null)?.dots ?? first.dots;
  const show = (key) => { setSeen((s) => (s[key] ? s : { ...s, [key]: true })); setMode(key); };
  const { w, h } = sizeFor(narrow);
  const at = (x, y) => ({ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%` });

  if (!houses.C || !houses.L || !members.length) return null;
  const rings = chambers(narrow);

  const share = (house, count) => Math.round((count / houses[house]) * 100);
  const all = Math.max(1, rows.C + rows.L);
  const chosen = picked == null ? null : members[picked];
  const biggest = (count?.dots.slice(0, members.length) ?? []).map((d, i) => ({ d, i })).sort((a, b) => b.d.r - a.d.r).slice(0, 5);
  const heads = {
    who: { title: "Who declares a stake", sub: "One dot for every member; the lit ones declare a holding today. The two Houses set different bars, so their shares cannot be compared." },
    party: { title: "Which parties they sit with", sub: "The members who declare, gathered by party. These are counts, not rates: a larger party has more members." },
    count: { title: "A few lists are very long", sub: `${heavy.top} members, one in ten of those who declare, account for ${heavy.share}% of all the entries. A circle's size is the length of that member's list.` },
  };
  const labels = {
    who: `${t.mps} of ${houses.C} MPs and ${t.peers} of ${houses.L} peers declare a holding.`,
    party: `Members who declare a holding, by party: ${(party?.labels ?? []).map((l) => `${l.name} ${l.count}`).join(", ")}.`,
    count: heads.count.sub,
  };
  const houseFigures = [
    { house: "C", count: t.mps, noun: "MPs", rule: "Declared when over 15% of a company, or worth over £70,000." },
    { house: "L", count: t.peers, noun: "peers", rule: "Declared when controlling, or worth over £100,000." },
  ];

  return (
    <section ref={ref} className="hxs" data-go={go} data-mode={mode} aria-label="At a glance">
      <div className="hxs-stage">
        <header className="hxs-head">
          <div className="hxs-titles">
            {VIEWS.map((v) => (
              <div key={v.key} data-on={mode === v.key} aria-hidden={mode !== v.key}>
                <h2>{heads[v.key].title}</h2>
                <p>{heads[v.key].sub}</p>
              </div>
            ))}
          </div>
          <div className="hxs-tabs" role="group" aria-label="Arrange the dots">
            {VIEWS.map((v) => <button key={v.key} type="button" aria-pressed={mode === v.key} onClick={() => show(v.key)}>{v.label}</button>)}
          </div>
        </header>

        <div className="hxs-field">
          <Field dots={dots} w={w} h={h} lit={go === "1"} still={still} picked={picked} onPick={setPicked} members={members.length} label={labels[mode]} />
          <div className="hxs-over" data-on={mode === "who"} aria-hidden={mode !== "who"}>
            {houseFigures.map((f, i) => {
              const ring = rings[i];
              return (
                <div key={f.house} style={{ "--c": DOTS[f.house] }}>
                  <p className="hxs-hole" style={at(ring.cx, ring.cy)}>
                    <b><CountUp value={f.count} format={whole} duration={1.1} /></b>
                    <span>of {n(houses[f.house])} {f.noun}, <strong>{share(f.house, f.count)}%</strong></span>
                  </p>
                  <p className="hxs-rule" style={at(ring.cx, ring.cy)}>{f.rule}</p>
                </div>
              );
            })}
          </div>
          <div className="hxs-over" data-on={mode === "party"} aria-hidden={mode !== "party"}>
            {party?.labels.map((l) => <p key={l.name} className="hxs-party" style={{ ...at(l.x, l.y), "--c": l.colour }}><i aria-hidden="true" />{l.name} <b>{n(l.count)}</b></p>)}
          </div>
          <div className="hxs-over" data-on={mode === "count"} aria-hidden="true">
            {biggest.map(({ d, i }) => <b key={i} className="hxs-big" style={at(d.x, d.y)}>{members[i].count}</b>)}
          </div>
        </div>

        <div className="hxs-card" aria-live="polite">
          {chosen ? (
            <>
              <HolderFace key={chosen.key} person={chosen.person} size={48} />
              <p>
                <b>{chosen.person.name}</b>
                <span>{chosen.person.house === "L" ? "Peer" : "MP"}{chosen.person.party ? `, ${chosen.person.party}` : ""}, {counted(chosen.count, "holding")}</span>
              </p>
              <button type="button" onClick={() => lookUp({ q: chosen.person.name, mode: "person" })}>See what they declare</button>
            </>
          ) : (
            <p className="hxs-hint"><i aria-hidden="true" />Point at or tap a lit dot to see who it is.</p>
          )}
        </div>

        <dl className="hxs-ledger">
          <div><dt>Holdings declared now</dt><dd><CountUp value={t.current} format={whole} duration={1.1} /></dd></div>
          <div><dt>Companies and funds</dt><dd><CountUp value={t.companies} format={whole} duration={1.1} /></dd></div>
          <div><dt>Marked as ended</dt><dd><CountUp value={t.ended} format={whole} duration={1.1} /></dd></div>
          <div className="hxs-split">
            <dt>Whose entries they are</dt>
            <dd>
              <span className="hxs-bar" role="img" aria-label={`${n(rows.C)} of the holdings are MPs' and ${n(rows.L)} are peers'`}>
                <i style={{ flexGrow: rows.C, background: DOTS.C }} />
                <i style={{ flexGrow: rows.L, background: DOTS.L }} />
              </span>
              <span className="hxs-key">
                <span style={{ "--c": DOTS.C }}><b>{n(rows.C)}</b> MPs' ({Math.round((rows.C / all) * 100)}%)</span>
                <span style={{ "--c": DOTS.L }}><b>{n(rows.L)}</b> peers' ({Math.round((rows.L / all) * 100)}%)</span>
              </span>
            </dd>
          </div>
        </dl>
      </div>

      <div className="hxs-latest">
        <header>
          <h2>Latest on the registers</h2>
          <p>The two newest from each House, by the day the entry was made or last changed.</p>
        </header>
        <ol>
          {latest.map((e, i) => (
            <li key={`${e.person.name}${e.company}`} style={{ "--i": i, "--c": e.person.house === "L" ? "#B7791F" : "#2C7DA0" }}>
              <button type="button" title={displayName(e.company).full ?? undefined} onClick={() => lookUp({ q: e.company })}>
                <HolderFace person={e.person} size={46} />
                <span><b>{displayName(e.company).title}</b><small>{e.person.name}, {e.person.house === "L" ? "peer" : "MP"}</small></span>
                <time dateTime={e.on}>{day(e.on)}</time>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p className="hxb-note">A count here is a count of members who have declared a holding, never an amount of money. Holdings that the register marks as ended are left out of the counts, and can be added back in the list below.</p>
    </section>
  );
}

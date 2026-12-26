/** @jsxImportSource react */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import CountUp from "../CountUp";
import { useGo } from "./useGo";
import { HolderFace } from "./HoldingsBits";
import { declaringMembers, concentration, latestEntries, arrangeWho, arrangeParty, arrangeCount, chambers, sizeFor } from "../../lib/holdingsStage";
import { totals, kindCounts, displayName } from "../../lib/holdingsView";
import { lookUp } from "../../lib/holdingsLookup";
import { faceStore } from "../../lib/faceSprites";
import { counted } from "../../lib/format";
import "../../holdings.css";
import { toCss, uiZoom } from "../../lib/zoom";

// The opening picture of the Shares and investments page: one circle for every member of both Houses, with the face of each member who declares a holding inside a ring of their
// House's (or party's) colour. Three buttons rearrange them (who declares, which parties they sit with, how many each declares). Pointing at a face names it; clicking or tapping
// keeps that member in the card underneath, so its button can be reached. Every figure in it is also written out as text.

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
// how wide the coloured ring round a face is: thin on a small dot, so the face has the room
const ring = (r) => Math.min(3.2, Math.max(0.8, r * 0.15));

// The dots on a canvas. `dots` is the arrangement to show; a change of arrangement glides there. `ids` are the members who declare, in the order of the first dots.
function Field({ dots, most, w, h, lit, still, picked, hover, onPick, onHover, ids, names, label }) {
  const members = ids.length;
  const canvas = useRef(null);
  const now = useRef(null); // what is on screen: [x, y, r, alpha, red, green, blue, face] for each dot
  const frame = useRef(0);
  const focus = useRef({ picked, hover });
  const box = useRef({ scale: 1 });
  const faces = useRef(null);
  const pending = useRef(0);
  const goalRef = useRef({ dots, lit, most });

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
    // the faces go on top of their coloured discs, leaving a ring of the colour showing round each
    const store = faces.current;
    for (let i = 0; store && i < members && i < state.length; i++) {
      const [x, y, r, alpha, , , , face] = state[i];
      const sprite = alpha * face > 0.01 ? store.get(ids[i]) : null;
      if (!sprite) continue;
      const inner = r - ring(r);
      ctx.globalAlpha = alpha * face;
      ctx.drawImage(sprite, x - inner, y - inner, inner * 2, inner * 2);
    }
    // the face pointed at, and the one chosen, are drawn again larger over everything else
    const { picked: chosen, hover: pointed } = focus.current;
    for (const i of [pointed === chosen ? null : pointed, chosen]) {
      if (i == null || !state[i] || !state[i][7]) continue;
      const [x, y, r, , red, green, blue] = state[i];
      const big = Math.max(r + 4 / scale, (i === chosen ? 19 : 16) / scale);
      const cx = Math.min(w - big - 3, Math.max(big + 3, x));
      const cy = Math.min(h - big - 3, Math.max(big + 3, y));
      ctx.globalAlpha = 1;
      const disc = (radius, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.fill(); };
      disc(big + 2 / scale, i === chosen ? "#fff" : "rgba(255,255,255,0.75)");
      disc(big, `rgb(${red | 0},${green | 0},${blue | 0})`);
      const sprite = store?.get(ids[i]);
      const inner = big - Math.max(2 / scale, ring(big));
      if (sprite) ctx.drawImage(sprite, cx - inner, cy - inner, inner * 2, inner * 2);
    }
  }, [ids, members, w, h]);

  const redraw = useCallback(() => {
    if (!pending.current) pending.current = requestAnimationFrame(() => { pending.current = 0; draw(); });
  }, [draw]);

  // asks for each face at the size it is about to be drawn; nothing is fetched until the picture has been scrolled to
  const want = useCallback(() => {
    const { dots: goal, lit: on, most: largest } = goalRef.current;
    const { scale, dpr = 1 } = box.current;
    if (!on) return;
    faces.current ??= faceStore(redraw);
    // each photograph is fetched sharp enough for the largest it will be in any arrangement, so changing the arrangement never shows a soft copy
    for (let i = 0; i < members; i++) faces.current.want(ids[i], Math.max(goal[i].r, largest?.[i]?.r ?? 0) * 2 * scale * dpr, names[i]);
  }, [ids, names, members, redraw]);

  useEffect(() => () => { cancelAnimationFrame(pending.current); pending.current = 0; faces.current?.close(); faces.current = null; }, [ids]);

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
      want();
      draw();
    };
    fit();
    if (typeof ResizeObserver === "undefined") return undefined;
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    // the page's scale (lib/display.js) can change with the window while the picture's own width stays the same
    window.addEventListener("resize", fit);
    return () => { watch.disconnect(); window.removeEventListener("resize", fit); };
  }, [w, h, draw, want]);

  useEffect(() => {
    // before the picture has been scrolled to, every dot is drawn unlit, so that the lit ones can come on in front of the reader
    const goal = dots.map((d, i) => {
      const [red, green, blue] = rgb(!lit && i < members ? DOTS.quiet : d.colour);
      return [d.x, d.y, d.r, d.show, red, green, blue, lit && i < members ? 1 : 0];
    });
    goalRef.current = { dots, lit, most };
    want();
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
  }, [dots, most, lit, still, members, w, draw, want]);

  useEffect(() => {
    focus.current = { picked, hover };
    const { scale, dpr = 1 } = box.current;
    for (const i of [picked, hover]) if (i != null) faces.current?.want(ids[i], 40 * dpr * Math.max(1, scale), names[i]);
    draw();
  }, [picked, hover, ids, names, draw]);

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
      onPointerMove={(e) => { if (e.pointerType === "mouse") onHover(lit ? find(e) : null); }}
      onPointerLeave={() => onHover(null)}
      onClick={(e) => { const i = lit ? find(e) : null; if (i != null) onPick(i); }}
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
  const [hover, setHover] = useState(null);

  const data = useMemo(() => {
    const members = declaringMembers(view);
    return { members, t: totals(view), latest: latestEntries(view, 2), heavy: concentration(members), rows: { C: sum(kindCounts(view, "C")), L: sum(kindCounts(view, "L")) } };
  }, [view]);
  const { members, t, latest, heavy, rows } = data;
  const ids = useMemo(() => members.map((m) => m.person.id), [members]);
  const names = useMemo(() => members.map((m) => m.person.name), [members]);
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
  // (worked out as soon as the picture is on screen, too: it is where the faces are largest)
  const sizing = go === "1" || Boolean(seen.count);
  const count = useMemo(() => (sizing ? arrangeCount({ members, who: first.dots, narrow, colours: DOTS }) : null), [sizing, members, first, narrow]);
  const dots = (mode === "party" ? party : mode === "count" ? count : null)?.dots ?? first.dots;
  const show = (key) => { setSeen((s) => (s[key] ? s : { ...s, [key]: true })); setMode(key); };
  const { w, h } = sizeFor(narrow);
  const at = (x, y) => ({ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%` });

  if (!houses.C || !houses.L || !members.length) return null;
  const rings = chambers(narrow);

  const share = (house, count) => Math.round((count / houses[house]) * 100);
  const all = Math.max(1, rows.C + rows.L);
  const chosen = picked == null ? null : members[picked];
  const pointed = hover == null ? null : members[hover];
  const biggest = (count?.dots.slice(0, members.length) ?? []).map((d, i) => ({ d, i })).sort((a, b) => b.d.r - a.d.r).slice(0, 5);
  const heads = {
    who: { title: "Who declares a stake", sub: "One circle for every member; those with a face declare a holding today. The two Houses set different bars, so their shares cannot be compared." },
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
          <div className="hxs-tabs" role="group" aria-label="Arrange the members">
            {VIEWS.map((v) => <button key={v.key} type="button" aria-pressed={mode === v.key} onClick={() => show(v.key)}>{v.label}</button>)}
          </div>
        </header>

        <div className="hxs-field">
          <Field dots={dots} most={count?.dots} w={w} h={h} lit={go === "1"} still={still} picked={picked} hover={hover} onPick={setPicked} onHover={setHover} ids={ids} names={names} label={labels[mode]} />
          {pointed && dots[hover] && (
            <p className="hxs-tip" aria-hidden="true" data-side={dots[hover].x < w * 0.18 ? "left" : dots[hover].x > w * 0.82 ? "right" : undefined} data-under={dots[hover].y < h * 0.22 ? "1" : undefined} style={at(dots[hover].x, dots[hover].y)}>
              <b>{pointed.person.name}</b>
              <span>{counted(pointed.count, "holding")}</span>
            </p>
          )}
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
            {biggest.map(({ d, i }) => <b key={i} className="hxs-big" style={at(d.x, d.y + d.r * 0.8)}>{members[i].count}</b>)}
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
            <p className="hxs-hint"><i aria-hidden="true" />{mode === "party" ? "Click or tap a face to choose someone. The ring is their party's colour." : "Click or tap a face to choose someone. A blue ring is an MP, a gold ring a peer."}</p>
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

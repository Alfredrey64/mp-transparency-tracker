/** @jsxImportSource react */
// The three pictures on the ministers' later jobs page that do more than one line drawing can: the Treasury with the Chancellor's red box in front of it, a science bench, and a
// satellite going round the earth. Moving parts are moved by setting SVG attributes, which every browser draws correctly whatever the page's zoom.
import { useEffect, useRef } from "react";
import { orbitPoint, ORBIT } from "../../lib/orbit";

// Calls draw(seconds) on every frame while the picture is on screen. With calmer motion asked for, it draws one still moment.
function useFrames(draw, still = 0) {
  const ref = useRef(null);
  const latest = useRef(draw);
  useEffect(() => { latest.current = draw; }, [draw]);
  useEffect(() => {
    const el = ref.current;
    const calm = document.documentElement.hasAttribute("data-calm") && document.documentElement.getAttribute("data-calm") !== "false";
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    latest.current(el, still);
    if (calm || reduced || !el) return undefined;
    let frame = 0;
    let start = null;
    const tick = (now) => {
      start ??= now;
      latest.current(el, still + (now - start) / 1000);
      frame = requestAnimationFrame(tick);
    };
    const stop = () => { cancelAnimationFrame(frame); frame = 0; };
    const go = () => { if (!frame) frame = requestAnimationFrame(tick); };
    if (typeof IntersectionObserver !== "function") { go(); return stop; }
    const seen = new IntersectionObserver(([e]) => (e.isIntersecting ? go() : stop()));
    seen.observe(el);
    return () => { seen.disconnect(); stop(); };
  }, [still]);
  return ref;
}

const Lines = ({ d, from = 0 }) => d.map((p, i) => <path key={p} d={p} pathLength="1" style={{ "--i": from + i }} />);

const SHAPE = { className: "rd-art rd-art-full", viewBox: "0 0 200 140", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

// The Treasury: a long stone front with a portico and two turrets, and the red despatch box the Chancellor holds up on Budget day.
const BUILDING = [
  "M8 132h184", "M16 126h168", "M22 120h156",
  "M24 52h152", "M24 57h152", "M28 57v63", "M66 57v63", "M134 57v63", "M172 57v63",
  "M60 52 100 27l40 25", "M73 49 100 33l27 16",
  "M74 57v63", "M84 57v63", "M116 57v63", "M126 57v63",
  "M34 78V69a5 5 0 0 1 10 0v9z", "M50 78V69a5 5 0 0 1 10 0v9z", "M34 111V95a5 5 0 0 1 10 0v16z", "M50 111V95a5 5 0 0 1 10 0v16z",
  "M140 78V69a5 5 0 0 1 10 0v9z", "M156 78V69a5 5 0 0 1 10 0v9z", "M140 111V95a5 5 0 0 1 10 0v16z", "M156 111V95a5 5 0 0 1 10 0v16z",
  "M28 52V40h20v12", "M28 40a10 10 0 0 1 20 0", "M38 30v-7", "M152 52V40h20v12", "M152 40a10 10 0 0 1 20 0", "M162 30v-7",
  "M100 27V8", "M100 8h16l-4 4.500 4 4.500h-16",
];

export function TreasuryArt() {
  return (
    <svg {...SHAPE}>
      <g opacity="0.72">
        <Lines d={BUILDING} />
        <circle cx="100" cy="43" r="3.500" />
      </g>
      <g className="rd-case">
        <ellipse cx="100" cy="133" rx="46" ry="4" fill="#000" opacity="0.35" stroke="none" />
        <path className="rd-still" d="M88 84v-6a5 5 0 0 1 5-5h14a5 5 0 0 1 5 5v6" stroke="#6E0B17" strokeWidth="5" />
        <rect x="62" y="83" width="76" height="49" rx="6" fill="#B3122B" stroke="#F0CC6E" strokeWidth="1.600" />
        <rect x="67" y="88" width="66" height="39" rx="3" stroke="#F0CC6E" strokeWidth="0.800" opacity="0.65" />
        <path className="rd-still" d="M62 96h76" stroke="#6E0B17" strokeWidth="2" />
        <rect x="94" y="91" width="12" height="9" rx="2" fill="#F0CC6E" stroke="none" />
        <circle cx="100" cy="95.500" r="1.400" fill="#6E0B17" stroke="none" />
        <path className="rd-still" d="M89 116l-2.500-10 7.500 5 6-8 6 8 7.500-5-2.500 10z" fill="#F0CC6E" stroke="none" />
        <path className="rd-still" d="M89 120h22" stroke="#F0CC6E" strokeWidth="2.200" />
      </g>
      <g fill="#E9BE58" stroke="#7A5410" strokeWidth="1">
        {[0, 1, 2, 3].map((i) => <ellipse key={`l${i}`} cx="36" cy={129 - i * 5} rx="13" ry="4" />)}
        {[0, 1, 2].map((i) => <ellipse key={`r${i}`} cx="164" cy={129 - i * 5} rx="13" ry="4" />)}
      </g>
    </svg>
  );
}

// A science bench: an atom with its electrons going round, a flask that bubbles, and a turning strand of DNA.
const RINGS = [0, 60, 120];
const ATOM = { cx: 97, cy: 62, rx: 40, ry: 14 };
const BUBBLES = [{ x: 33, r: 2.800, at: 0 }, { x: 42, r: 2, at: 0.9 }, { x: 37, r: 1.600, at: 1.7 }, { x: 46, r: 2.400, at: 2.4 }];
const RUNGS = Array.from({ length: 10 }, (_, i) => 20 + i * 11);
const strand = (phase) => Array.from({ length: 31 }, (_, i) => {
  const y = 16 + i * 3.6;
  return `${i ? "L" : "M"}${(170 + Math.sin(y / 17 + phase) * 15).toFixed(1)} ${y.toFixed(1)}`;
}).join("");

export function ScienceArt() {
  const ref = useFrames((el, t) => {
    if (!el) return;
    el.querySelectorAll("[data-electron]").forEach((dot, i) => {
      const a = t * (1.5 + i * 0.25) + i * 2.1;
      const turn = (RINGS[i] * Math.PI) / 180;
      const x = ATOM.rx * Math.cos(a);
      const y = ATOM.ry * Math.sin(a);
      dot.setAttribute("cx", (ATOM.cx + x * Math.cos(turn) - y * Math.sin(turn)).toFixed(2));
      dot.setAttribute("cy", (ATOM.cy + x * Math.sin(turn) + y * Math.cos(turn)).toFixed(2));
    });
    el.querySelectorAll("[data-bubble]").forEach((dot, i) => {
      const p = ((t + BUBBLES[i].at) % 3.2) / 3.2;
      dot.setAttribute("cy", (123 - p * 62).toFixed(2));
      dot.setAttribute("cx", (BUBBLES[i].x + Math.sin(p * 9 + i) * 2 * (1 - p) + (38 - BUBBLES[i].x) * p).toFixed(2));
      dot.setAttribute("opacity", (p < 0.1 ? p * 10 : p > 0.75 ? (1 - p) * 4 : 1).toFixed(2));
    });
    const phase = t * 0.9;
    el.querySelector("[data-strand='a']")?.setAttribute("d", strand(phase));
    el.querySelector("[data-strand='b']")?.setAttribute("d", strand(phase + Math.PI));
    el.querySelectorAll("[data-rung]").forEach((line, i) => {
      const s = Math.sin(RUNGS[i] / 17 + phase) * 15;
      line.setAttribute("x1", (170 + s).toFixed(2));
      line.setAttribute("x2", (170 - s).toFixed(2));
    });
  }, 0.7);
  return (
    <svg ref={ref} {...SHAPE}>
      <Lines d={["M6 132h188"]} />
      {/* the flask */}
      <path className="rd-still" d="M25.500 106h25L60 124a5 5 0 0 1-4.500 7h-35a5 5 0 0 1-4.500-7z" fill="currentColor" fillOpacity="0.28" stroke="none" />
      <Lines d={["M29 66h18", "M32 66v27L16 124a5 5 0 0 0 4.500 7h35a5 5 0 0 0 4.500-7L44 93V66", "M25.500 106h25"]} from={1} />
      {BUBBLES.map((b, i) => <circle key={i} data-bubble cx={b.x} cy="110" r={b.r} />)}
      {/* the atom */}
      {RINGS.map((turn) => <ellipse key={turn} cx={ATOM.cx} cy={ATOM.cy} rx={ATOM.rx} ry={ATOM.ry} transform={`rotate(${turn} ${ATOM.cx} ${ATOM.cy})`} opacity="0.75" />)}
      <circle cx={ATOM.cx} cy={ATOM.cy} r="7.500" fill="currentColor" />
      <circle cx={ATOM.cx - 2.500} cy={ATOM.cy - 2.500} r="2.200" fill="#fff" stroke="none" />
      {RINGS.map((turn) => <circle key={turn} data-electron cx={ATOM.cx} cy={ATOM.cy} r="4.200" fill="#fff" />)}
      {/* a stand under the atom */}
      <Lines d={["M97 106v20", "M81 132l5-6h22l5 6"]} from={4} />
      {/* the strand of DNA */}
      {RUNGS.map((y) => <line key={y} data-rung x1="155" x2="185" y1={y} y2={y} opacity="0.55" />)}
      <path className="rd-still" data-strand="a" d={strand(0)} strokeWidth="2.400" />
      <path className="rd-still" data-strand="b" d={strand(Math.PI)} strokeWidth="2.400" stroke="#fff" />
    </svg>
  );
}

// A satellite going round the earth: behind it on the far side of the orbit, in front on the near side, and sending data down.
const STARS = [[14, 24], [38, 10], [66, 20], [182, 78], [170, 118], [24, 116], [148, 12], [10, 74]];
const halfOrbit = (from) => Array.from({ length: 41 }, (_, i) => {
  const p = orbitPoint(from + (i / 40) * Math.PI);
  return `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
}).join("");

const Satellite = ({ name }) => (
  <g data-sat={name}>
    <g strokeWidth="1">
      <rect x="-19" y="-5" width="12" height="10" rx="1" fill="#1D4E89" />
      <rect x="7" y="-5" width="12" height="10" rx="1" fill="#1D4E89" />
      <path className="rd-still" d="M-15 -5v10M-11 -5v10M11 -5v10M15 -5v10M-19 0h12M7 0h12M-7 0h3M4 0h3" />
      <rect x="-4.500" y="-7" width="9" height="14" rx="2" fill="#E8EEF8" />
      <path className="rd-still" d="M0 7v3M-4 13a4 3 0 0 1 8 0z" />
    </g>
  </g>
);

export function OrbitArt() {
  const ref = useFrames((el, t) => {
    if (!el) return;
    const p = orbitPoint(0.9 + t * 0.62);
    for (const name of ["far", "near"]) {
      const g = el.querySelector(`[data-sat='${name}']`);
      if (!g) continue;
      const on = name === "far" ? p.behind : !p.behind;
      g.setAttribute("transform", `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${ORBIT.tilt}) scale(${p.scale.toFixed(3)})`);
      g.setAttribute("opacity", on && !p.hidden ? (p.behind ? "0.7" : "1") : "0");
    }
    // three arcs on their way down to the ground station, only while the satellite has a clear view
    el.querySelectorAll("[data-signal]").forEach((arc, i) => {
      const q = (t * 0.9 + i / 3) % 1;
      arc.setAttribute("transform", `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${p.toEarth.toFixed(2)}) translate(${(12 + q * 22).toFixed(2)} 0) scale(${(0.6 + q * 0.7).toFixed(3)})`);
      arc.setAttribute("opacity", p.behind ? "0" : (1 - q).toFixed(2));
    });
    // lines of longitude drifting across the face of the earth, which is what makes it turn
    el.querySelectorAll("[data-meridian]").forEach((line, i) => {
      const a = t * 0.35 + (i * Math.PI) / 4;
      const across = Math.cos(a) * ORBIT.globe;
      line.setAttribute("d", `M${ORBIT.cx} ${ORBIT.cy - ORBIT.globe}C${ORBIT.cx + across * 1.33} ${ORBIT.cy - ORBIT.globe} ${ORBIT.cx + across * 1.33} ${ORBIT.cy + ORBIT.globe} ${ORBIT.cx} ${ORBIT.cy + ORBIT.globe}`);
      line.setAttribute("opacity", Math.sin(a) > 0 ? "0.8" : "0");
    });
    el.querySelectorAll("[data-star]").forEach((s, i) => s.setAttribute("opacity", (0.35 + 0.55 * Math.abs(Math.sin(t * 0.7 + i * 1.7))).toFixed(2)));
  }, 0.4);
  return (
    <svg ref={ref} {...SHAPE}>
      {STARS.map(([x, y]) => <circle key={`${x}-${y}`} data-star cx={x} cy={y} r="1.300" fill="#fff" stroke="none" opacity="0.6" />)}
      <path className="rd-still" d={halfOrbit(Math.PI)} strokeDasharray="3 4" opacity="0.5" />
      <Satellite name="far" />
      <circle cx={ORBIT.cx} cy={ORBIT.cy} r={ORBIT.globe} fill="#0D2A55" />
      <g strokeWidth="1">
        <path className="rd-still" d="M68 56c18 6 46 6 64 0M64 72h72M68 88c18-6 46-6 64 0" opacity="0.6" />
        {Array.from({ length: 8 }, (_, i) => <path key={i} className="rd-still" data-meridian d="" />)}
      </g>
      <circle cx={ORBIT.cx} cy={ORBIT.cy} r={ORBIT.globe} />
      <path className="rd-still" d={halfOrbit(0)} opacity="0.85" />
      {[0, 1, 2].map((i) => <path key={i} className="rd-still" data-signal d="M0 -6a9 9 0 0 1 0 12" opacity="0" />)}
      <Satellite name="near" />
    </svg>
  );
}

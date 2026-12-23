/** @jsxImportSource react */
// The ballot drawn: balls tumbling in a turning drum (lib/drum.js), one at a time leaving by the chute, and a rack that fills with as many places as are drawn.
import { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { DRUM, makeBalls, settle, step } from "../../lib/drum";

const CX = 86, CY = 72;
// the middle of a ball as it rolls down the chute: from the drum's mouth into the cup
const CHUTE = [[119, 118], [131, 135], [148, 139], [171, 139]];
const EVERY = 3.6; // seconds between one ball leaving and the next

const along = (t) => {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * CHUTE[0][k] + 3 * u * u * t * CHUTE[1][k] + 3 * u * t * t * CHUTE[2][k] + t * t * t * CHUTE[3][k]);
};

export function BallotDrum({ drawn }) {
  const places = Math.max(0, Math.min(30, Number(drawn) || 0));
  const cols = 5;
  const rows = Math.ceil(places / cols);
  const top = 82 - ((rows - 1) * 27) / 2;
  const svg = useRef(null), paddles = useRef(null), out = useRef(null), balls = useRef([]);
  const start = useMemo(() => settle(makeBalls()), []);
  const reduced = useReducedMotion();

  useEffect(() => {
    const calm = reduced || document.documentElement.hasAttribute("data-calm");
    if (calm) return undefined;
    const sim = start.map((b) => ({ ...b }));
    let frame = 0, last = null, angle = 0, clock = 0, leaving = null, seen = true;
    const paint = () => {
      sim.forEach((b, i) => {
        const g = balls.current[i];
        if (!g) return;
        g.style.visibility = b.out ? "hidden" : "visible";
        g.setAttribute("transform", `translate(${(CX + b.x).toFixed(2)} ${(CY + b.y).toFixed(2)})`);
        g.firstChild.setAttribute("transform", `rotate(${b.a.toFixed(1)})`);
      });
      paddles.current?.setAttribute("transform", `rotate(${((angle * 180) / Math.PI).toFixed(2)} ${CX} ${CY})`);
    };
    // the ball that leaves: down to the mouth, down the chute gathering speed, a small knock back off the lip, a rest, then gone
    const roll = (t) => {
      const g = out.current;
      if (!g || !leaving) return;
      const { from } = leaving;
      let at;
      if (t < 0.22) { const p = (t / 0.22) ** 2; at = [from[0] + (CHUTE[0][0] - from[0]) * p, from[1] + (CHUTE[0][1] - from[1]) * p]; }
      else if (t < 0.92) at = along(((t - 0.22) / 0.7) ** 2);
      else { const q = Math.min(1, (t - 0.92) / 0.45); at = [CHUTE[3][0] - 7 * Math.sin(Math.PI * q) * (1 - q * 0.5), CHUTE[3][1]]; }
      g.setAttribute("transform", `translate(${at[0].toFixed(2)} ${at[1].toFixed(2)})`);
      g.firstChild.setAttribute("transform", `rotate(${(((at[0] - from[0]) / DRUM.ball) * 57.3).toFixed(1)})`);
      g.style.opacity = t > 2.4 ? Math.max(0, 1 - (t - 2.4) / 0.4).toFixed(2) : "1";
    };
    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - (last ?? now)) / 1000);
      last = now;
      if (!seen) return;
      for (let left = dt; left > 0; left -= 1 / 240) {
        const h = Math.min(left, 1 / 240);
        angle += DRUM.turn * h;
        step(sim, h, DRUM.turn, angle);
      }
      clock += dt;
      if (!leaving && clock > 1.2) {
        // whichever ball is nearest the mouth, at the lower right, is the one drawn
        let best = 0;
        sim.forEach((b, i) => { if (Math.hypot(b.x - 33, b.y - 46) < Math.hypot(sim[best].x - 33, sim[best].y - 46)) best = i; });
        sim[best].out = true;
        leaving = { i: best, from: [CX + sim[best].x, CY + sim[best].y], at: clock };
        out.current?.firstChild.firstChild.setAttribute("fill", sim[best].colour);
      }
      if (leaving) {
        roll(clock - leaving.at);
        if (clock - leaving.at > EVERY - 1.2) {
          Object.assign(sim[leaving.i], { out: false, x: -6, y: -44, vx: 20, vy: 0 });
          leaving = null;
          clock = 0.6;
          if (out.current) out.current.style.opacity = "0";
        }
      }
      paint();
    };
    frame = requestAnimationFrame(tick);
    const watch = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    if (svg.current) watch?.observe(svg.current);
    return () => { cancelAnimationFrame(frame); watch?.disconnect(); };
  }, [start, reduced]);

  return (
    <svg ref={svg} className="bd" viewBox="0 0 340 168" aria-hidden="true">
      <defs>
        <radialGradient id="bdGlass" cx="0.35" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" /><stop offset="0.55" stopColor="#9DBBF2" stopOpacity="0.28" /><stop offset="1" stopColor="#5F86D6" stopOpacity="0.55" />
        </radialGradient>
        <linearGradient id="bdBrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9C873" /><stop offset="1" stopColor="#9C7526" /></linearGradient>
      </defs>
      <ellipse cx="86" cy="158" rx="72" ry="6" className="bd-shadow" />
      <path d="M40 154 58 112M132 154l-18-42M30 155h112" stroke="url(#bdBrass)" strokeWidth="7" strokeLinecap="round" fill="none" />
      <circle cx={CX} cy={CY} r="62" className="bd-back" />
      {start.map((b, i) => (
        <g key={i} ref={(el) => { balls.current[i] = el; }} transform={`translate(${CX + b.x} ${CY + b.y})`}>
          <g transform={`rotate(${b.a})`}><circle r={DRUM.ball - 0.4} fill={b.colour} stroke="#1b2350" strokeOpacity="0.25" /><circle cx="3.6" r="4" fill="#fff" opacity="0.92" /></g>
          <circle cx="-3.4" cy="-4" r="2.8" fill="#fff" opacity="0.55" />
        </g>
      ))}
      <circle cx={CX} cy={CY} r="62" fill="url(#bdGlass)" opacity="0.4" />
      <g ref={paddles}>
        {[0, 120, 240].map((deg) => <path key={deg} d={`M${CX + 61} ${CY}h-13`} transform={`rotate(${deg} ${CX} ${CY})`} stroke="url(#bdBrass)" strokeWidth="4.5" strokeLinecap="round" />)}
        {[60, 180, 300].map((deg) => <circle key={deg} cx={CX + 62} cy={CY} r="2.6" transform={`rotate(${deg} ${CX} ${CY})`} fill="#fff" opacity="0.7" />)}
      </g>
      <circle cx={CX} cy={CY} r="62" fill="none" stroke="url(#bdBrass)" strokeWidth="5" />
      <circle cx="86" cy="10" r="6" fill="url(#bdBrass)" />
      <path d="M113 128C126 148 146 151 180 151q5-2 5-9" stroke="url(#bdBrass)" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <g ref={out} transform={`translate(${CHUTE[3][0]} ${CHUTE[3][1]})`}>
        <g><circle r="10" fill="#FFD36B" stroke="#1b2350" strokeOpacity="0.3" /><circle cx="3.4" r="3.8" fill="#fff" opacity="0.92" /></g>
        <circle cx="-3" cy="-3.6" r="2.6" fill="#fff" opacity="0.6" />
      </g>
      <rect x="192" y={top - 22} width="146" height={(rows - 1) * 27 + 44} rx="14" className="bd-rack" />
      {Array.from({ length: places }, (_, i) => {
        const x = 211 + (i % cols) * 27;
        const y = top + Math.floor(i / cols) * 27;
        return (
          <g key={i} style={{ "--i": i }}>
            <circle cx={x} cy={y} r="11" className="bd-slot" />
            <circle cx={x} cy={y} r="11" className="bd-fill" />
            <text x={x} y={y + 3.8} className="bd-no">{i + 1}</text>
          </g>
        );
      })}
    </svg>
  );
}

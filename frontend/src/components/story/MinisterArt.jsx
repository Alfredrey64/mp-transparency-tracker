/** @jsxImportSource react */
// The four places on Laws made by ministers, each drawn 160 by 130: the Act, the minister's desk, Parliament (which changes with the route) and the statute book.
// Movement runs only at the place the instrument has reached (ministerroute.css). The writing and the counting of the 40 days are drawn frame by frame here, so the
// pencil's tip is always exactly where the ink ends and the ring is exactly where the number says.
import { useEffect, useRef } from "react";
import { framesWhileNear } from "../../lib/restOffscreen";
import { INK, penAt, inkPath, WRITING_REST } from "../../lib/handwriting";

export const ActArt = () => (
  <svg viewBox="0 0 160 130" aria-hidden="true">
    <ellipse cx="80" cy="118" rx="54" ry="6" fill="#000" opacity="0.3" />
    <rect x="42" y="22" width="68" height="94" rx="6" fill="#2c4f8f" />
    <rect x="48" y="18" width="68" height="94" rx="6" fill="#f7f3e8" />
    <rect x="48" y="18" width="13" height="94" rx="4" fill="#3f6bb5" />
    <path d="M70 34h36M70 44h36M70 54h28M70 64h36M70 74h22" stroke="#9aa6c4" strokeWidth="3" strokeLinecap="round" />
    <circle cx="80" cy="94" r="9" fill="#b0364b" /><path d="m76 101-4 14 8-5 8 5-4-14z" fill="#8f2a3c" /><circle cx="80" cy="94" r="4.5" fill="none" stroke="#f0c9cf" strokeWidth="1.5" />
    <g className="mr-key">
      <circle cx="120" cy="66" r="24" fill="#ffd24d" opacity="0.2" />
      <circle cx="120" cy="66" r="11" fill="none" stroke="#ffd24d" strokeWidth="6" />
      <path d="M128 74l20 20m-7-7-7 7m12-2-7 7" stroke="#ffd24d" strokeWidth="6" strokeLinecap="round" fill="none" />
    </g>
  </svg>
);

// While `on`, draws the picture frame by frame: `motion(picture)` gives draw(seconds), counted afresh each time, and rest() for when it stops.
function useFrames(on, svg, motion) {
  useEffect(() => {
    if (!on || !svg.current) return undefined;
    const { draw, rest } = motion(svg.current);
    let first = null;
    const stop = framesWhileNear(svg.current, (now) => { first ??= now; draw((now - first) / 1000); });
    draw(0);
    return () => { stop(); rest(); };
  }, [on, svg, motion]);
}

// the ink going down, and the pencil's tip at the end of it
function writingMotion(picture) {
  const lines = picture.querySelectorAll(".mr-write"), pen = picture.querySelector(".mr-pen");
  const ink = (written, strength) => lines.forEach((line, i) => { line.setAttribute("d", inkPath(i, written[i])); line.style.opacity = strength; });
  return {
    draw: (t) => {
      const at = penAt(t);
      ink(at.written, at.fade);
      pen.setAttribute("transform", `translate(${at.x.toFixed(2)} ${at.y.toFixed(2)})`);
    },
    rest: () => { ink(INK.map((line) => line.length), 1); pen.setAttribute("transform", WRITING_REST); },
  };
}

export function DeskArt({ writing }) {
  const svg = useRef(null);
  useFrames(writing, svg, writingMotion);
  return (
  <svg ref={svg} viewBox="0 0 160 130" aria-hidden="true">
    <ellipse cx="80" cy="118" rx="70" ry="6" fill="#000" opacity="0.3" />
    <path d="M22 92v26M138 92v26" stroke="#6b4a32" strokeWidth="8" />
    <rect x="12" y="86" width="136" height="10" rx="3" fill="#a5794f" /><rect x="12" y="92" width="136" height="4" fill="#83603e" />
    <path d="M128 86V52q0-14-18-14" stroke="#c9a14a" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M94 38q16-14 30 0z" fill="#2f7d5c" transform="translate(-4 4)" /><path className="mr-beam" d="M92 44 66 86h54l-6-42z" fill="#ffe9a8" opacity="0.16" />
    <rect x="44" y="34" width="56" height="52" rx="4" fill="#fff" />
    <rect x="44" y="34" width="56" height="10" rx="3" fill="#3f6bb5" />
    {INK.map((line, i) => <path key={line.y} className="mr-write" d={inkPath(i, line.length)} stroke="#41528a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
    <rect x="18" y="72" width="22" height="14" rx="2" fill="#8f2a3c" /><rect x="20" y="66" width="18" height="6" rx="1.5" fill="#e7edf9" />
    <g className="mr-pen" transform={WRITING_REST}>
      <path d="M0 0 3.5-10 12-4z" fill="#f1d3a6" /><path d="M0 0 1.4-4 4.6-1.7z" fill="#1d2742" />
      <path d="M3.500-10 24-38.500 32.500-32.500 12-4z" fill="#ffd24d" /><path d="M7.800-7 28.200-35.500" stroke="#e0a92b" strokeWidth="2" fill="none" />
      <path d="M24-38.500 28-44a5.200 5.200 0 0 1 8.500 6L32.500-32.500z" fill="#b0364b" />
    </g>
  </svg>
  );
}

const Palace = () => (
  <g>
    <rect x="22" y="70" width="98" height="46" fill="#d9c9a3" />
    {[28, 42, 56, 70, 84, 98, 110].map((x) => <path key={x} d={`M${x} 70l3-10 3 10z`} fill="#c2ae83" />)}
    {[30, 44, 58, 72, 86, 100].map((x) => <rect key={x} className="mr-lit" x={x} y="80" width="7" height="20" rx="3.5" />)}
    <rect x="120" y="34" width="22" height="82" fill="#e3d4ae" />
    <path d="M118 35h26l-13-24z" fill="#8f7d52" />
    <circle cx="131" cy="48" r="8" fill="#fff" stroke="#8f7d52" strokeWidth="2" /><path d="M131 43v5l4 2" stroke="#3a3425" strokeWidth="1.6" fill="none" />
    <rect x="16" y="116" width="132" height="5" fill="#a8966b" />
  </g>
);

// The 40 days: the ring fills as the days are counted, all the way round, holds, and starts again.
const RING = "M50 13A21 21 0 1 1 50 55A21 21 0 1 1 50 13Z";
// drawn as an arc and not as a dash, so that it closes exactly and no browser's page zoom can stretch it
const ringTo = (p) => {
  if (p >= 1) return RING;
  const angle = 2 * Math.PI * p;
  return p <= 0 ? "M50 13" : `M50 13A21 21 0 ${p > 0.5 ? 1 : 0} 1 ${(50 + 21 * Math.sin(angle)).toFixed(2)} ${(34 - 21 * Math.cos(angle)).toFixed(2)}`;
};
const countOn = (t) => Math.min(1, (t % 4) / 2.8);

function countingMotion(picture) {
  const ring = picture.querySelector(".mr-clock"), days = picture.querySelector(".mr-40");
  return {
    draw: (t) => {
      const p = countOn(t);
      ring?.setAttribute("d", ringTo(p));
      if (days) days.textContent = String(Math.round(p * 40));
    },
    rest: () => {
      ring?.setAttribute("d", RING);
      if (days) days.textContent = "40";
    },
  };
}

export function ParliamentArt({ route, counting }) {
  const svg = useRef(null);
  useFrames(counting && route === "object", svg, countingMotion);
  return (
  <svg ref={svg} viewBox="0 0 160 130" aria-hidden="true">
    <ellipse cx="80" cy="121" rx="72" ry="6" fill="#000" opacity="0.3" />
    <Palace />
    {route === "object" ? (
      <g>
        <circle cx="50" cy="34" r="27" fill="#101b35" />
        <circle cx="50" cy="34" r="21" fill="none" stroke="#34466f" strokeWidth="7" />
        <path className="mr-clock" d={RING} fill="none" stroke="#e2a93b" strokeWidth="7" strokeLinecap="round" />
        <text x="50" y="36.5" className="mr-40">40</text>
        <text x="50.3" y="45.5" className="mr-days">DAYS</text>
      </g>
    ) : (
      <g className="mr-vote">
        {[28, 52, 76].map((x, i) => (
          <g key={x} style={{ "--i": i }} className="mr-voter">
            <path d={`M${x - 9} 56c0-18 18-18 18 0z`} fill="#3f8f6b" /><circle cx={x} cy="33" r="6.5" fill="#f1c7a2" />
            <path className="mr-arm" d={`M${x + 5} 46l9-20`} stroke="#3f8f6b" strokeWidth="5" strokeLinecap="round" /><circle className="mr-arm" cx={x + 14} cy="25" r="3.4" fill="#f1c7a2" />
          </g>
        ))}
        <g className="mr-tick"><circle cx="106" cy="26" r="15" fill="#4fb58b" /><path d="M98.5 26l5 5 10-10" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" /></g>
      </g>
    )}
  </svg>
  );
}

export const LawArt = () => (
  <svg viewBox="0 0 160 130" aria-hidden="true">
    <ellipse cx="80" cy="118" rx="62" ry="6" fill="#000" opacity="0.3" />
    <path d="M70 92h20l8 26H62z" fill="#83603e" /><rect x="52" y="114" width="56" height="7" rx="2" fill="#a5794f" />
    <path d="M14 34c22-12 46-12 66 2 20-14 44-14 66-2v58c-22-10-46-10-66 2-20-12-44-12-66-2z" fill="#7d2f3e" />
    <path d="M20 30c20-10 42-10 60 4v56c-18-12-40-12-60-4z" fill="#fbf8ef" />
    <path d="M140 30c-20-10-42-10-60 4v56c18-12 40-12 60-4z" fill="#eee9da" />
    <path d="M80 34v56" stroke="#c9c1a8" strokeWidth="2" />
    <path d="M30 42q18-6 40 4M30 54q18-6 40 4M30 66q18-6 40 4M90 46q22-10 40-4M90 58q22-10 40-4M90 70q22-10 26-6" stroke="#9aa6c4" strokeWidth="3" fill="none" strokeLinecap="round" />
    <g className="mr-seal"><circle cx="80" cy="60" r="22" fill="#b0364b" stroke="#fbf8ef" strokeWidth="3" /><circle cx="80" cy="60" r="16.5" fill="none" stroke="#f0c9cf" strokeWidth="1.5" strokeDasharray="3 3" /><path d="M71 60.5l6 6 12-12" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></g>
  </svg>
);

/** @jsxImportSource react */
// What a think tank can be, as a scene in a studio: a funder nobody has to name, the think tank, and the "independent expert" on the television. It opens on what an
// audience is given (the television alone) and then draws back to show the rest. The switches let either be looked at again.
import { useLayoutEffect, useRef } from "react";
import { useActs } from "../../lib/useActs";
import "./stage.css";
import "./thinkstage.css";

// Someone paying, kept in shadow: no face, and the name struck out.
const FunderArt = () => (
  <svg viewBox="0 0 204 202" aria-hidden="true">
    <defs>
      <radialGradient id="tk-pool" cx="50%" cy="38%" r="62%"><stop offset="0" stopColor="#8E3B4B" stopOpacity="0.75" /><stop offset="1" stopColor="#3A1622" /></radialGradient>
    </defs>
    <rect x="4" y="4" width="196" height="194" rx="22" fill="url(#tk-pool)" stroke="#FF9C9C" strokeOpacity="0.55" strokeWidth="2" strokeDasharray="8 6" />
    <path d="M 42 160 C 44 122 68 108 102 108 C 136 108 160 122 162 160 Z" fill="#0B101F" />
    <path d="M 90 112 L 102 134 L 114 112 Z" fill="#F4F1EA" opacity="0.85" />
    <path d="M 99 116 h 6 l -1 6 l 3 14 l -5 6 l -5 -6 l 3 -14 z" fill="#7A2E2E" />
    <circle cx="102" cy="72" r="33" fill="#0B101F" />
    <rect className="tk-redact" x="66" y="63" width="72" height="16" rx="4" fill="#000" stroke="#FF9C9C" strokeWidth="1.500" />
    <rect x="48" y="170" width="108" height="14" rx="7" fill="#000" opacity="0.7" />
    <rect x="60" y="175" width="34" height="4" rx="2" fill="#fff" opacity="0.28" /><rect x="100" y="175" width="44" height="4" rx="2" fill="#fff" opacity="0.28" />
  </svg>
);

// The think tank: a columned front, with the reports it publishes stacked in front of it.
const TankArt = () => (
  <svg viewBox="0 0 204 202" aria-hidden="true">
    <rect x="4" y="4" width="196" height="194" rx="22" fill="#FBF1DD" />
    <path d="M 30 62 L 102 22 L 174 62 Z" fill="#9C6B30" />
    <circle cx="102" cy="48" r="8" fill="#FBF1DD" />
    <rect x="34" y="66" width="136" height="9" rx="2" fill="#7C5424" />
    {[46, 76, 116, 146].map((x) => <rect key={x} x={x} y="79" width="13" height="66" rx="2" fill="#C9924B" />)}
    <rect x="30" y="148" width="144" height="10" rx="3" fill="#7C5424" />
    <rect x="22" y="160" width="160" height="10" rx="3" fill="#9C6B30" />
    <g className="tk-pages">
      <g transform="rotate(-7 90 140)"><rect x="66" y="100" width="56" height="72" rx="5" fill="#fff" stroke="#9C6B30" strokeWidth="2" /></g>
      <g transform="rotate(5 116 140)">
        <rect x="86" y="102" width="56" height="74" rx="5" fill="#fff" stroke="#9C6B30" strokeWidth="2" />
        <rect x="94" y="111" width="30" height="7" rx="2" fill="#9C6B30" />
        {[126, 134, 142].map((y) => <rect key={y} x="94" y={y} width="40" height="3.500" rx="1.500" fill="#C9B48E" />)}
        <path d="M 95 166 v -8 h 8 v 8 z M 108 166 v -15 h 8 v 15 z M 121 166 v -11 h 8 v 11 z" fill="#5A7FA6" />
      </g>
    </g>
  </svg>
);

const VIEWERS = [
  { x: 56, jumper: "#2E7D78", hair: "#3B2A20", d: "M -10.5 -12 C -12 -26 12 -26 10.5 -12 C 10 -6 6 -5 0 -5 C -6 -5 -10 -6 -10.5 -12 Z", ears: true },
  { x: 100, jumper: "#C07A2C", hair: "#8A3F22", d: "M -11 -13 C -13 -28 13 -28 11 -13 C 11 -6 15 -1 13 3 C 6 6 -6 6 -13 3 C -15 -1 -11 -6 -11 -13 Z", ears: false },
  { x: 144, jumper: "#6A4C8C", hair: "#A9AFBC", d: "M -10.5 -12 C -12 -26 12 -26 10.5 -12 C 9 -7 5 -6 0 -6 C -5 -6 -9 -7 -10.5 -12 Z M -5 -24 a 5.5 5.5 0 1 1 10 0 Z", ears: true },
];

// The television: a presentable person, a "LIVE" flag and a caption saying "independent", with three viewers in front. LIVE is drawn as strokes, not type, so it sits
// in the middle of its red flag whichever font and browser draws the page.
const TvArt = () => (
  <svg viewBox="0 0 204 202" aria-hidden="true">
    <defs>
      <linearGradient id="tk-screen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2F6FB0" /><stop offset="1" stopColor="#8DB4E2" /></linearGradient>
      <clipPath id="tk-glass"><rect x="9" y="11" width="186" height="116" rx="12" /></clipPath>
    </defs>
    <path d="M 84 133 h 36 l 6 11 h -48 z" fill="#1B2438" />
    <rect x="2" y="4" width="200" height="130" rx="18" fill="#05080F" stroke="#5B6B93" strokeWidth="2" />
    <g clipPath="url(#tk-glass)">
      <rect x="9" y="11" width="186" height="116" fill="url(#tk-screen)" />
      <path d="M 94 11 h 16 l 46 92 h -108 z" fill="#fff" opacity="0.1" />
      <path d="M 54 103 q 5 -32 48 -32 q 43 0 48 32 z" fill="#2B3A5C" />
      <path d="M 91 72 L 102 93 L 113 72 Z" fill="#fff" />
      <path d="M 98.500 76 h 7 l -1.500 5 l 3 13 l -5 7 l -5 -7 l 3 -13 z" fill="#C23B3B" />
      <rect x="95" y="62" width="14" height="13" rx="6" fill="#D9A57C" />
      <circle cx="102" cy="50" r="19" fill="#EABB93" />
      <path d="M 83 51 q 0 -24 20 -23 q 20 0 18 23 q -4 -12 -10 -13 q -10 6 -24 3 q -3 3 -4 10 z" fill="#4A3526" />
      <circle cx="95" cy="51" r="2" fill="#2B2118" /><circle cx="109" cy="51" r="2" fill="#2B2118" />
      <ellipse className="tk-mouth" cx="102" cy="60" rx="4.600" ry="2.600" fill="#8A4A38" />
      <rect x="9" y="103" width="186" height="24" fill="#fff" />
      <rect x="15" y="108" width="5" height="14" rx="2.500" fill="#C23B3B" />
      <text x="105" y="120" textAnchor="middle" textLength="142" lengthAdjust="spacingAndGlyphs" fontSize="13.500" fontWeight="800" fill="#1B2438" fontFamily="Public Sans, system-ui, sans-serif">&ldquo;Independent&rdquo; expert</text>
    </g>
    <g transform="translate(16 18)">
      <rect width="62" height="21" rx="10.500" fill="#D0342C" />
      <circle className="tk-live" cx="13" cy="10.500" r="3.600" fill="#fff" />
      <path d="M 22 6 V 15 H 27 M 30.5 6 V 15 M 34 6 L 38 15 L 42 6 M 51 6 H 45.5 V 15 H 51 M 45.5 10.5 H 50" fill="none" stroke="#fff" strokeWidth="2.300" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    {VIEWERS.map((v, k) => (
      <g key={v.x} transform={`translate(${v.x + 2} 172)`}>
        <g className="tk-head" style={{ "--k": k }}>
          <path d="M -18 20 C -18 2 -9 -2 0 -2 C 9 -2 18 2 18 20 Z" fill={v.jumper} />
          <rect x="-4" y="-8" width="8" height="9" rx="3" fill="#D9A57C" />
          {v.ears && <><circle cx="-10.500" cy="-13" r="3" fill="#E0AE87" /><circle cx="10.500" cy="-13" r="3" fill="#E0AE87" /></>}
          <path d={v.d} fill={v.hair} />
        </g>
      </g>
    ))}
    <rect x="24" y="180" width="160" height="21" rx="10" fill="#3A4C74" />
    <rect x="12" y="174" width="20" height="28" rx="9" fill="#2C3B5E" />
    <rect x="172" y="174" width="20" height="28" rx="9" fill="#2C3B5E" />
  </svg>
);

const COIN = <svg width="26" height="26" viewBox="-13 -13 26 26"><circle r="12" fill="#E0A62E" stroke="#fff" strokeWidth="2" /><path d="M 4 -4.500 C 2.500 -6.500 -2.500 -6 -2.500 -2.500 V 2 C -2.500 4 -3.500 5 -4.500 5.500 H 4.500 M -4.500 0 H 2" fill="none" stroke="#6E4A06" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const WORD = <svg width="28" height="24" viewBox="0 0 28 24"><path d="M3 1h22a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H12l-7 5v-5H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z" fill="#fff" /><path d="M7 7h14M7 12h9" stroke="#9C6B30" strokeWidth="2.400" strokeLinecap="round" /></svg>;

const Link = ({ mark, label }) => (
  <div className="tk-link" aria-hidden="true">
    <span>{label}</span>
    <p>{[0, 1, 2].map((i) => <i key={i} style={{ "--i": i }}><b>{mark}</b></i>)}</p>
  </div>
);

function Part({ part, hidden, title, text, children }) {
  return (
    <div className="tk-part" data-part={part} data-hidden={hidden ? "1" : undefined}>
      <div className="tk-art">
        {children}
        {hidden && <span className="tk-veil"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12s3.200-6 9-6 9 6 9 6-3.200 6-9 6-9-6-9-6z" /><circle cx="12" cy="12" r="2.500" /><path d="M4 20L20 4" /></svg>Out of sight</span>}
      </div>
      <b>{title}</b>
      <span>{text}</span>
    </div>
  );
}

const SAY = [
  "This is all a viewer gets: someone called an independent expert. Switch to see what can sit behind that word.",
  "The viewer hears advice, without being told who paid for it or what that person stands to gain.",
];

export default function ThinkStage() {
  const { ref, seen, at, pick } = useActs(2, { every: 3, once: true });
  const behind = at === 1;
  // until the rest is shown, the picture stands in the middle of the room that its explanation will later need: half of that room is how far down it starts
  const scene = useRef(null);
  useLayoutEffect(() => {
    const el = scene.current;
    const box = el?.querySelector(".tk-conflict");
    if (!box || typeof ResizeObserver === "undefined") return undefined;
    const set = () => el.style.setProperty("--shift", `${Math.round((box.offsetHeight + parseFloat(getComputedStyle(box).marginTop)) / 2)}px`);
    const ro = new ResizeObserver(set);
    ro.observe(box);
    set();
    return () => ro.disconnect();
  }, []);
  return (
    <figure ref={ref} className="dg dg-frame tk" data-at={at} data-go={seen ? "1" : "0"} aria-label="The possible conflict of interest: a funder who may gain from a policy can pay a think tank without being named, and the think tank's own people can then appear on television as an independent expert arguing for it">
      <div className="dg-tabs" role="group" aria-label="What the audience sees, or what is behind it">
        <button type="button" aria-pressed={!behind} onClick={() => pick(0)}>What you see</button>
        <button type="button" aria-pressed={behind} onClick={() => pick(1)}>What is behind it</button>
      </div>
      <div ref={scene} className="tk-scene">
      <div className="tk-row">
        <Part part="funder" hidden={!behind} title="A funder" text="may gain from a policy, and need not be named"><FunderArt /></Part>
        <Link mark={COIN} label="money" />
        <Part part="tank" hidden={!behind} title="A think tank" text="is paid, writes reports and puts its people forward"><TankArt /></Part>
        <Link mark={WORD} label="its views" />
        <Part part="tv" title="The &ldquo;independent&rdquo; expert" text="argues for that policy on air"><TvArt /></Part>
      </div>
      <div className="tk-conflict" aria-hidden={!behind}>
        <b>The conflict of interest</b>
        <p>Whoever pays for the &ldquo;independent&rdquo; view may be the one who gains if it wins.</p>
      </div>
      </div>
      <p className="dg-say" aria-live="polite">{SAY[at]}</p>
    </figure>
  );
}

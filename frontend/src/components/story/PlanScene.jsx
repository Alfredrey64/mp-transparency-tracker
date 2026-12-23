/** @jsxImportSource react */
// The street on Planning: your house, next door (who wants to extend), the council and the Planning Inspectorate. It is one scene that stays put; choosing a step moves the
// light, the camera (on a phone) and what is happening, so nothing is redrawn from scratch.
import { useSyncExternalStore } from "react";

// On a phone the whole street would be too small to read, so the view moves along it to whatever the step is about: [left edge, width] of the part to show.
const NARROW = "(max-width: 600px)";
const CLOSE = [[96, 520], [0, 520], [150, 520], [250, 550]];
const watchNarrow = (tell) => {
  const q = window.matchMedia?.(NARROW);
  q?.addEventListener?.("change", tell);
  return () => q?.removeEventListener?.("change", tell);
};
const isNarrow = () => Boolean(window.matchMedia?.(NARROW)?.matches);

const Tree = ({ x, s = 1, i = 0 }) => (
  <g transform={`translate(${x} 250) scale(${s})`}>
    <path d="M-3 0h6v-26h-6z" fill="#5d4130" />
    <g className="ps-leaves" style={{ "--i": i }}>
      <circle cy="-42" r="22" fill="#2f7d5c" /><circle cx="-13" cy="-32" r="15" fill="#286e50" /><circle cx="14" cy="-34" r="16" fill="#38906b" /><circle cx="4" cy="-54" r="13" fill="#4aa57d" />
    </g>
  </g>
);

function House({ x, roof, roofDark, wall, shade, door }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <ellipse cx="66" cy="251" rx="80" ry="6" fill="#000" opacity="0.28" />
      <rect x="92" y="100" width="17" height="44" fill={shade} /><rect x="89" y="96" width="23" height="7" rx="1.5" fill={roofDark} />
      <rect x="10" y="152" width="112" height="98" fill={wall} />
      <rect x="94" y="152" width="28" height="98" fill={shade} />
      <path d="M0 156 66 100l66 56z" fill={roof} />
      <path d="M66 100l66 56h-18L66 115z" fill={roofDark} />
      <path d="M0 156h132" stroke={roofDark} strokeWidth="5" strokeLinecap="round" />
      <circle cx="66" cy="135" r="9" className="ps-window" />
      {[22, 80].map((w) => (
        <g key={w}>
          <rect x={w - 3} y="167" width="34" height="32" rx="2" fill="#f4efe4" />
          <rect className="ps-window" x={w} y="170" width="28" height="26" />
          <path d={`M${w + 14} 170v26M${w} 183h28`} stroke="#f4efe4" strokeWidth="2" />
          <rect x={w - 5} y="198" width="38" height="4" rx="1" fill={shade} />
        </g>
      ))}
      <path d="M52 250v-32a14 14 0 0 1 28 0v32z" fill={door} />
      <circle cx="74" cy="228" r="2.2" fill="#ffd98a" />
      <rect x="46" y="248" width="40" height="5" rx="1.5" fill="#c9c2b2" />
    </g>
  );
}

const Person = ({ coat, hair = "#4a3527" }) => (
  <g>
    <ellipse cx="0" cy="1" rx="11" ry="3" fill="#000" opacity="0.25" />
    <path d="M-4 0-2-14M5 0 2-14" stroke="#1d2742" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M-9-13c0-24 18-24 18 0z" fill={coat} />
    <circle cy="-31" r="6.5" fill="#f1c7a2" />
    <path d="M-6.5-32a6.5 6.5 0 0 1 13 0c-4-3-9-3-13 0z" fill={hair} />
  </g>
);

const Stamp = ({ word, colour }) => (
  <g className="ps-stamp">
    <g transform="rotate(-10 386 108)">
      <rect x="338" y="80" width="96" height="56" rx="10" fill={colour} />
      <rect x="343" y="85" width="86" height="46" rx="7" fill="none" stroke="#fff" strokeWidth="2" opacity="0.7" />
      <text x="386" y="119" className="ps-word">{word}</text>
    </g>
  </g>
);

export function PlanScene({ step, label }) {
  const narrow = useSyncExternalStore(watchNarrow, isNarrow, () => false);
  const [left, wide] = narrow ? CLOSE[step] : [0, 800];
  const zoom = 800 / wide;
  const shown = 320 / zoom;
  return (
    <svg className="ps-scene" data-step={step} viewBox={narrow ? "0 0 800 494" : "0 0 800 320"} role="img" aria-label={label}>
      <defs>
        {[["ps-sky0", "#1b2350", "#7a5a8c"], ["ps-sky1", "#2a5c9a", "#9cc4e4"], ["ps-sky2", "#31518f", "#f2b880"], ["ps-sky3", "#0d1533", "#34466f"]].map(([id, a, b]) => (
          <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
        ))}
        <radialGradient id="ps-glow"><stop offset="0" stopColor="#ffe7a8" stopOpacity="0.9" /><stop offset="1" stopColor="#ffe7a8" stopOpacity="0" /></radialGradient>
        <linearGradient id="ps-stone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f6f2e8" /><stop offset="1" stopColor="#cfc6b0" /></linearGradient>
      </defs>
      {[0, 1, 2, 3].map((i) => <rect key={i} className="ps-sky" data-on={step === i ? "1" : undefined} width="800" height={narrow ? 494 : 320} fill={`url(#ps-sky${i})`} />)}
      <g className="ps-camera" style={{ transform: narrow ? `translate(${-left * zoom}px, ${494 - 320 * zoom}px) scale(${zoom})` : "none" }} data-shown={shown}>
        <g className="ps-orb"><circle cx="0" cy="0" r="34" fill="url(#ps-glow)" /><circle cx="0" cy="0" r="14" fill="#ffe9b0" /></g>
        <g className="ps-stars" fill="#fff">{[[40, 30], [180, 18], [330, 44], [470, 22], [600, 52], [760, 28], [250, 58], [540, 12]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r="1.4" style={{ "--i": i }} />)}</g>
        {[[60, 50, 1], [430, 30, 0.8], [690, 66, 1.1]].map(([x, y, s], i) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><g className="ps-cloud" style={{ "--i": i }}><path d="M0 18a14 14 0 0 1 20-12 20 20 0 0 1 36 2 13 13 0 0 1 22 10z" fill="#fff" opacity="0.32" /></g></g>
        ))}
        <path d="M-40 250v-44h40v-22h34v32h46v-20h30v26h70v-34h24v-18h22v52h90v-26h50v26h120v-40h30v40h84v-28h46v28h60v-46h38v46h80v68H-40z" fill="#101a36" opacity="0.3" />
        <rect x="-40" y="250" width="880" height="12" fill="#3d6a4d" />
        <rect x="-40" y="262" width="880" height="16" fill="#8b93a8" />
        <path d="M-40 270h880" stroke="#737c93" strokeWidth="1" strokeDasharray="22 3" />
        <rect x="-40" y="278" width="880" height="42" fill="#232b40" />
        <path d="M-40 308h880" stroke="#e8e2c8" strokeWidth="3" strokeDasharray="26 20" opacity="0.6" />

        <Tree x={14} s={0.85} i={0} />
        <House x={34} roof="#8a67a8" roofDark="#6b4c87" wall="#d8cbe4" shade="#bdaecd" door="#3f5f9e" />
        <House x={206} roof="#c0603f" roofDark="#98452b" wall="#f0d4b4" shade="#d9b893" door="#2f6b55" />
        {/* the extension: a dashed plan until the council says yes, then built */}
        <g className="ps-ext">
          <g className="ps-plan"><path d="M328 204h62v46h-62z" /><path d="M326 204l8-16h50l8 16z" /></g>
          <g className="ps-built">
            <path d="M328 204h62v46h-62z" fill="#f0d4b4" /><path d="M374 204h16v46h-16z" fill="#d9b893" />
            <path d="M326 204l8-16h50l8 16z" fill="#c0603f" />
            <rect x="338" y="214" width="34" height="24" fill="#f4efe4" /><rect className="ps-window" x="341" y="217" width="28" height="18" /><path d="M355 217v18" stroke="#f4efe4" strokeWidth="2" />
          </g>
        </g>
        {/* the site notice on a lamp post */}
        <path d="M416 250V140q0-12 14-12" stroke="#4b5575" strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="432" cy="130" r="20" fill="url(#ps-glow)" className="ps-lamp" /><path d="M424 126h16l-4 9h-8z" fill="#ffe7a8" />
        <g className="ps-notice"><rect x="401" y="176" width="30" height="40" rx="3" fill="#ffd84d" /><path d="M406 186h20M406 193h20M406 200h14" stroke="#5b4400" strokeWidth="2.4" /></g>

        {/* the council */}
        <g className="ps-council">
          <ellipse cx="540" cy="252" rx="96" ry="6" fill="#000" opacity="0.28" />
          <path d="M540 72V50" stroke="#cfd6ea" strokeWidth="2.5" /><path className="ps-flag" d="M541 51h24l-5 7 5 7h-24z" fill="#c2384f" />
          <path d="M462 138 540 78l78 60z" fill="url(#ps-stone)" />
          <path d="M478 133 540 86l62 47" fill="none" stroke="#fff" strokeWidth="2" />
          <circle cx="540" cy="116" r="12" fill="#fff" stroke="#8a7a55" strokeWidth="2" /><path d="M540 109v7l5 3" stroke="#3a3425" strokeWidth="2" fill="none" />
          <rect x="462" y="138" width="156" height="14" fill="#cfc6b0" />
          <rect x="470" y="152" width="140" height="82" fill="#31405f" />
          <rect className="ps-hall" x="470" y="152" width="140" height="82" fill="#ffe3a1" />
          {[476, 504, 564, 592].map((c) => <g key={c}><rect x={c} y="152" width="13" height="82" fill="url(#ps-stone)" /><rect x={c - 2} y="152" width="17" height="6" fill="#cfc6b0" /><rect x={c - 2} y="228" width="17" height="6" fill="#cfc6b0" /></g>)}
          <path d="M527 234v-42a13 13 0 0 1 26 0v42z" fill="#2b3654" />
          <rect x="462" y="234" width="156" height="8" fill="#cfc6b0" /><rect x="454" y="242" width="172" height="8" fill="#b7ae97" />
        </g>
        {/* the Planning Inspectorate */}
        <g className="ps-insp">
          <ellipse cx="714" cy="252" rx="62" ry="5" fill="#000" opacity="0.28" />
          <rect x="664" y="138" width="100" height="112" rx="3" fill="#4a68a0" /><rect x="740" y="138" width="24" height="112" fill="#3a5486" />
          <rect x="658" y="130" width="112" height="10" rx="2" fill="#8aa3d0" />
          {[674, 704, 734].map((c) => [152, 180].map((r) => <g key={`${c}-${r}`}><rect x={c} y={r} width="18" height="18" rx="1.5" className="ps-pane" /><path d={`M${c + 9} ${r}v18`} stroke="#4a68a0" strokeWidth="1.5" /></g>))}
          <rect x="700" y="212" width="28" height="38" rx="2" fill="#1f2c4a" />
          <g className="ps-badge"><circle cx="714" cy="112" r="19" fill="#e2a93b" /><path d="M714 100v22M704 106h20M704 106l-4 9h8zM724 106l-4 9h8z" stroke="#3b2a06" strokeWidth="2" fill="none" strokeLinecap="round" /></g>
        </g>
        <Tree x={642} s={0.75} i={2} />
        <Tree x={786} s={0.9} i={1} />

        <g className="ps-names">
          <text x="100" y="292">Your house</text><text x="272" y="292">Next door</text><text x="540" y="292">The council</text><text x="714" y="292">Inspectorate</text>
        </g>

        <g transform="translate(100 193)"><g className="ps-you"><circle cy="-10" r="6" fill="#f1c7a2" /><path d="M-8 3c0-16 16-16 16 0z" fill="#3f5f9e" /></g></g>

        {step === 0 && (
          <g>
            <path className="ps-trail" d="M286 160C330 60 470 50 540 128" />
            <g className="ps-letter">
              <rect x="-18" y="-12" width="36" height="25" rx="3" fill="#fff" /><path d="M-16-10 0 3l16-13" fill="none" stroke="#2c5f9e" strokeWidth="2.4" />
              <animateMotion dur="2.6s" repeatCount="indefinite" path="M286 160C330 60 470 50 540 128" keyPoints="0;1;1" keyTimes="0;0.75;1" calcMode="linear" />
            </g>
            <g transform="translate(318 262)"><g className="ps-walk-in"><Person coat="#2f6b55" /></g></g>
          </g>
        )}
        {step === 1 && (
          <g>
            {[[100, 0, "#3f5f9e", "#4a3527"], [186, 0.45, "#a8506a", "#1f1a17"], [452, 0.9, "#b98a2e", "#6b4a32"]].map(([x, delay, coat, hair], i) => (
              <g key={x} transform={`translate(${x} 270)`}>
                <g className="ps-arrive" style={{ "--d": `${delay}s` }}><Person coat={coat} hair={hair} /></g>
                <g className="ps-bubble" style={{ "--d": `${delay + 0.3}s` }}>
                  <path d={i === 2 ? "M-64-92h54a9 9 0 0 1 9 9v14a9 9 0 0 1-9 9h-8l4 12-16-12h-34a9 9 0 0 1-9-9v-14a9 9 0 0 1 9-9z" : "M-20-92h52a9 9 0 0 1 9 9v14a9 9 0 0 1-9 9h-34l-14 12 3-12h-7a9 9 0 0 1-9-9v-14a9 9 0 0 1 9-9z"} fill="#fff" />
                  {[0, 1, 2].map((d) => <circle key={d} className="ps-say" style={{ "--k": d }} cx={(i === 2 ? -50 : -8) + d * 14} cy="-76" r="3.6" fill="#3f6bb5" />)}
                </g>
              </g>
            ))}
            {[[118, 180, 0], [204, 165, 0.5], [446, 178, 1]].map(([x, y, delay]) => (
              <circle key={x} r="4.5" fill="#ffd98a">
                <animateMotion dur="2.4s" begin={`${delay}s`} repeatCount="indefinite" path={`M${x} ${y}Q${(x + 540) / 2} 40 540 140`} />
              </circle>
            ))}
          </g>
        )}
        {step === 2 && <Stamp word="Yes" colour="#1f7a5b" />}
        {step === 2 && (
          <g className="ps-confetti">{[[330, 170, "#ffd84d"], [352, 160, "#7fd8c6"], [378, 168, "#ff9fb0"], [398, 176, "#9ec1ff"], [318, 184, "#7fd8c6"], [388, 154, "#ffd84d"]].map(([x, y, c], i) => <rect key={x} x={x} y={y} width="6" height="9" rx="1.5" fill={c} style={{ "--i": i }} />)}</g>
        )}
        {step === 3 && (
          <g>
            <Stamp word="No" colour="#a8364b" />
            <path className="ps-appeal" d="M434 96C500 22 640 20 706 90" />
            <path d="m694 88 17 8-2-19z" fill="#ffd98a" />
            <g>
              <rect x="-13" y="-16" width="26" height="32" rx="3" fill="#fff" /><path d="M-7-7h14M-7 0h14M-7 7h9" stroke="#a8364b" strokeWidth="2.4" />
              <animateMotion dur="2.8s" repeatCount="indefinite" path="M434 96C500 22 640 20 706 90" keyPoints="0;1;1" keyTimes="0;0.8;1" calcMode="linear" />
            </g>
            <text x="570" y="30" className="ps-tag">Appeal</text>
          </g>
        )}
      </g>
    </svg>
  );
}

/** @jsxImportSource react */
// The street on Planning: your house, next door (who wants to extend), the council and the Planning Inspectorate. It is one scene that stays put; choosing a step moves the
// light, the camera (on a phone) and what is happening, so nothing is redrawn from scratch.
import { useEffect, useRef, useSyncExternalStore } from "react";
import { framesWhileNear } from "../../lib/restOffscreen";

// On a phone the whole street would be too small to read, so the view moves along it to whatever the step is about: [left edge, width] of the part to show.
const NARROW = "(max-width: 600px)";
// each window holds whole buildings: the left edge and how wide, for each step
const CLOSE = [[186, 452], [12, 628], [186, 452], [186, 610]];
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

const Person = ({ coat, hair = "#4a3527", talking }) => (
  <g>
    <ellipse cx="0" cy="1" rx="11" ry="3" fill="#000" opacity="0.25" />
    <path d="M-4 0-2-14M5 0 2-14" stroke="#1d2742" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M-9-13c0-24 18-24 18 0z" fill={coat} />
    <circle cy="-31" r="7" fill="#f1c7a2" />
    <path d="M-7-32.500a7 7 0 0 1 14 0c-4-3-10-3-14 0z" fill={hair} />
    {talking && <><circle cx={talking * 2} cy="-32" r="0.9" fill="#27324a" /><ellipse className="ps-mouth" cx={talking * 2.6} cy="-27.6" rx="1.9" ry="1.7" fill="#7a3428" /></>}
  </g>
);

// A speech bubble whose tail ends at the speaker's mouth. side 1 puts the bubble to their right, -1 to their left.
const Bubble = ({ side }) => (
  <g>
    <g transform={`scale(${side} 1)`}><path d="M22-76h48a11 11 0 0 1 11 11v12a11 11 0 0 1-11 11H32L7-29l12-15q-8-3-8-9v-12a11 11 0 0 1 11-11z" fill="#fff" stroke="#1b2350" strokeOpacity="0.18" /></g>
    {[-1, 0, 1].map((d) => <circle key={d} className="ps-say" style={{ "--k": d + 1 }} cx={side * 46 + d * 14} cy="-59" r="3.6" fill="#3f6bb5" />)}
  </g>
);

// The extension as planned: each edge has its own dashes, spaced so that it starts and ends on one, and nothing crawls round the corners.
const EDGES = [[328, 204, 328, 250], [390, 204, 390, 250], [328, 250, 390, 250], [326, 204, 392, 204], [326, 204, 334, 188], [334, 188, 384, 188], [384, 188, 392, 204]];
const Dashed = ([x1, y1, x2, y2]) => {
  const length = Math.hypot(x2 - x1, y2 - y1), dash = 6, count = Math.max(2, Math.round((length + 4) / 10)), gap = (length - count * dash) / (count - 1);
  return <path key={`${x1}-${y1}-${x2}-${y2}`} d={`M${x1} ${y1}L${x2} ${y2}`} strokeDasharray={`${dash} ${gap.toFixed(3)}`} />;
};

// Something sent from one place to another: it leaves small, travels the route drawing its dotted trail behind it, and sinks into where it is going. It is moved frame by
// frame here, not by the browser's own path animation, so the paper, its trail and the ring where it lands stay exactly together.
function Flight({ id, route, still, cycle = 3.4, start = 0, trail = "#fff", children }) {
  const road = useRef(null), ink = useRef(null), dots = useRef(null), paper = useRef(null), ring = useRef(null);
  useEffect(() => {
    const path = road.current;
    if (!path?.getTotalLength || !path.getPointAtLength) return undefined;
    const total = path.getTotalLength();
    if (ink.current) ink.current.style.strokeDasharray = `${total} ${total}`;
    const draw = (t) => {
      const p = Math.min(1, t / 0.68);
      const eased = 0.5 - Math.cos(Math.PI * p) / 2;
      const at = path.getPointAtLength(eased * total);
      const leaving = Math.min(1, p / 0.14), sinking = p > 0.76 ? (1 - p) / 0.24 : 1;
      paper.current?.setAttribute("transform", `translate(${at.x.toFixed(2)} ${at.y.toFixed(2)}) scale(${(0.3 + 0.7 * Math.min(leaving, sinking)).toFixed(3)})`);
      if (paper.current) paper.current.style.opacity = Math.min(leaving, sinking).toFixed(3);
      if (ink.current) ink.current.style.strokeDashoffset = (total * (1 - eased)).toFixed(2);
      if (dots.current) dots.current.style.opacity = t > 0.82 ? ((1 - t) / 0.18).toFixed(3) : "1";
      const landed = (t - 0.62) / 0.26;
      ring.current?.setAttribute("r", (5 + Math.max(0, Math.min(1, landed)) * 24).toFixed(2));
      if (ring.current) ring.current.style.opacity = landed > 0 && landed < 1 ? ((1 - landed) * 0.85).toFixed(3) : "0";
    };
    if (still) { draw(0.34); return undefined; }
    let first = null;
    draw(start % 1);
    return framesWhileNear(path.ownerSVGElement, (now) => {
      first ??= now;
      draw((((now - first) / 1000) / cycle + start) % 1);
    });
  }, [route, still, cycle, start]);
  const end = route.split(/[ CQL]/).slice(-2).map(Number);
  return (
    <g>
      <path ref={road} d={route} fill="none" stroke={trail || "none"} strokeWidth="3" strokeDasharray="0.1 11" strokeLinecap="round" opacity="0.22" />
      {trail && (
        <>
          <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="320"><path ref={ink} d={route} fill="none" stroke="#fff" strokeWidth="16" strokeDasharray="1 2000" /></mask>
          <g ref={dots}><path d={route} fill="none" stroke={trail} strokeWidth="4" strokeDasharray="0.1 11" strokeLinecap="round" mask={`url(#${id})`} /></g>
        </>
      )}
      <circle ref={ring} cx={end[0]} cy={end[1]} r="5" fill="none" stroke={trail || "#ffd98a"} strokeWidth="2.5" style={{ opacity: 0 }} />
      <g ref={paper} className="ps-flyer" style={{ opacity: 0 }}>{children}</g>
    </g>
  );
}

// The names under the street. The ones the step is about are lit.
const PLACES = [["Your house", 100, 98, [1]], ["Next door", 272, 92, [0, 1, 2]], ["The council", 540, 104, [0, 1, 2]], ["Inspectorate", 714, 108, [3]]];

const Stamp = ({ word, colour }) => (
  <g className="ps-stamp">
    <g transform="rotate(-10 386 108)">
      <rect x="338" y="80" width="96" height="56" rx="10" fill={colour} />
      <rect x="343" y="85" width="86" height="46" rx="7" fill="none" stroke="#fff" strokeWidth="2" opacity="0.7" />
      <text x="386" y="119" className="ps-word">{word}</text>
    </g>
  </g>
);

export function PlanScene({ step, label, still }) {
  const narrow = useSyncExternalStore(watchNarrow, isNarrow, () => false);
  const [left, wide] = narrow ? CLOSE[step] : [0, 800];
  const zoom = 800 / wide;
  const shown = 320 / zoom;
  return (
    <svg className="ps-scene" data-step={step} viewBox={narrow ? "0 0 800 494" : "0 0 800 320"} data-narrow={narrow ? "1" : undefined} role="img" aria-label={label}>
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
          <g className="ps-plan"><path className="ps-ghost" d="M326 204l8-16h50l8 16h-2v46h-62v-46z" />{EDGES.map(Dashed)}</g>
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
          {PLACES.map(([name, x, size, lit]) => {
            // on a phone the scene is drawn small, so the names are written larger
            const w = size * (narrow ? 1.34 : 1);
            return (
              <g key={name} data-lit={lit.includes(step) ? "1" : undefined} data-off={x - w / 2 < left - 4 || x + w / 2 > left + wide + 4 ? "1" : undefined}>
                <rect x={x - w / 2} y="281" width={w} height={narrow ? 30 : 24} rx={narrow ? 15 : 12} />
                <text x={x} y={narrow ? 302 : 297.5}>{name}</text>
              </g>
            );
          })}
        </g>

        <g transform="translate(100 193)"><g className="ps-you"><circle cy="-10" r="6" fill="#f1c7a2" /><path d="M-8 3c0-16 16-16 16 0z" fill="#3f5f9e" /></g></g>

        {step === 0 && (
          <g>
            <Flight id="ps-to-council" route="M272 180C300 66 468 58 540 190" still={still}>
              <rect x="-18" y="-12.5" width="36" height="25" rx="3" fill="#fff" stroke="#2c5f9e" strokeWidth="1.4" /><path d="M-16-10 0 3l16-13" fill="none" stroke="#2c5f9e" strokeWidth="2.4" strokeLinejoin="round" />
            </Flight>
            <g transform="translate(318 270) scale(1.15)"><g className="ps-walk-in"><Person coat="#2f6b55" /></g></g>
          </g>
        )}
        {step === 1 && (
          <g>
            {[["M126 190Q330 40 532 176", 0.1], ["M214 188Q370 70 540 180", 0.45], ["M430 196Q478 130 546 184", 0.75]].map(([route, at], i) => (
              <Flight key={route} id={`ps-say-${i}`} route={route} still={still} cycle={3} start={at} trail="">
                <circle r="6" fill="#ffd98a" stroke="#fff" strokeWidth="1.5" />
              </Flight>
            ))}
            {[[96, 0, "#3f5f9e", "#4a3527", 1], [206, 0.45, "#a8506a", "#1f1a17", 1], [452, 0.9, "#b98a2e", "#6b4a32", -1]].map(([x, delay, coat, hair, side]) => (
              <g key={x} transform={`translate(${x} 272) scale(1.2)`}>
                <g className="ps-arrive" style={{ "--d": `${delay}s` }}><Person coat={coat} hair={hair} talking={side} /></g>
                <g className="ps-bubble" style={{ "--d": `${delay + 0.35}s`, transformOrigin: "7px -29px" }}><Bubble side={side} /></g>
              </g>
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
            <Flight id="ps-to-insp" route="M434 96C500 18 660 16 714 112" still={still} trail="#ffd98a">
              <rect x="-13" y="-16" width="26" height="32" rx="3" fill="#fff" stroke="#a8364b" strokeWidth="1.4" /><path d="M-7-7h14M-7 0h14M-7 7h9" stroke="#a8364b" strokeWidth="2.4" strokeLinecap="round" />
            </Flight>
            <text x="574" y="30" className="ps-tag">Appeal</text>
          </g>
        )}
      </g>
    </svg>
  );
}

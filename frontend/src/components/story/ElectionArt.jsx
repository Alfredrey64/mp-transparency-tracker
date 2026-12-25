/** @jsxImportSource react */
// The pictures on How elections work: one seat's vote followed from the booth to the Commons, and each of the UK's voting systems played out with the same made-up
// numbers. Each stage's resting drawing is the finished one, so it reads with animation turned off.
import { useReducedMotion } from "motion/react";
import { useGo } from "./useGo";
import { useStepper } from "./useStepper";
import "../../electionart.css";

const INK = { a: "#2A62C4", b: "#CC3354", c: "#0F7F6C", d: "#A96A10" };
// the Green party in the two-vote example, which is a different colour from candidate C
const GREEN = "#23874A";

function useStill() {
  const reduced = useReducedMotion();
  return reduced || (typeof document !== "undefined" && document.documentElement.hasAttribute("data-calm"));
}

function Playing({ st, still }) {
  if (still) return null;
  return <button type="button" className="vx-play" onClick={st.toggle}>{st.running ? "Pause" : "Play"}</button>;
}

/* ---- One seat, from the booth to the Commons ---------------------------------------------------------------------------------------------- */

// The marked ballot paper, drawn once for the booth and once for the sheet that is carried to the box.
const Ballot = () => (
  <g>
    <rect className="vx-paper" x="0" y="0" width="30" height="38" rx="1.6" />
    <rect x="3" y="3" width="24" height="3" rx="1" fill="#2C5F9E" />
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <rect x="3.5" y={11 + i * 7} width="15" height="2" rx="1" fill="#9aa3b5" />
        <rect className="vx-box" x="21" y={9.4 + i * 7} width="5.2" height="5.2" />
      </g>
    ))}
  </g>
);

// A booth, a ballot paper being marked, and the paper carried over and slipped into the box.
function VoteScene() {
  return (
    <svg viewBox="0 0 200 150" aria-hidden="true">
      <defs><clipPath id="vx-slot"><rect x="0" y="-40" width="200" height="123" /></clipPath></defs>
      <ellipse cx="58" cy="143" rx="54" ry="4" className="vx-floor" />
      <ellipse cx="151" cy="143" rx="40" ry="4" className="vx-floor" />
      {/* the booth: a back wall with a screen on either side, and a shelf to write on */}
      <path className="vx-booth" d="M20 18 H96 V112 H20 Z" />
      <path className="vx-wing" d="M20 18 L6 28 V142 L20 112 Z M96 18 L110 28 V142 L96 112 Z" />
      <path d="M20 18 H96" stroke="#2C5F9E" strokeWidth="5" strokeLinecap="round" />
      <path d="M14 112 H102 L108 119 H8 Z" fill="#a5794f" /><rect x="8" y="119" width="100" height="4" fill="#7c5a3a" /><path d="M16 123 V142 M100 123 V142" stroke="#7c5a3a" strokeWidth="4" />
      <g className="vx-sheet-up" transform="translate(26 29) scale(2.13)">
        <Ballot />
        <path className="vx-cross" d="M21.8 17.2 L25.4 20.8 M25.4 17.2 L21.8 20.8" />
      </g>
      <g className="vx-pencil"><path d="M0 0 L4 -9 L20 -29 L26 -24 L10 -4 Z" fill="#e2a93b" /><path d="M0 0 L4 -9 L10 -4 Z" fill="#f1d5a8" /><path d="M0 0 L1.8 -3.8 L4 -2 Z" fill="#2b2b2b" /><path d="M20 -29 L23 -33 L29 -28 L26 -24 Z" fill="#b0364b" /></g>
      {/* the box */}
      <path className="vx-ballotbox" d="M124 90 H178 L174 141 H128 Z" />
      <path d="M128 96 L131 137" stroke="#fff" strokeOpacity="0.18" strokeWidth="4" strokeLinecap="round" />
      <rect x="137" y="103" width="28" height="18" rx="2" fill="#eef2fb" /><path d="M142 112 L148 117 L160 107" fill="none" stroke="#2C5F9E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path className="vx-lid" d="M120 82 H182 L180 91 H122 Z" />
      <rect x="134" y="81.4" width="34" height="3.2" rx="1.6" fill="#0d1420" />
      {/* the carried paper is whole all the way to the box; only the part that has gone down the slot is trimmed away, by the second copy that takes over above it */}
      <g className="vx-drop"><g><Ballot /><path className="vx-mini" d="M21.8 17.2 L25.4 20.8 M25.4 17.2 L21.8 20.8" /></g></g>
      <g clipPath="url(#vx-slot)">
        <g className="vx-sink"><g><Ballot /><path className="vx-mini" d="M21.8 17.2 L25.4 20.8 M25.4 17.2 L21.8 20.8" /></g></g>
      </g>
      <g className="vx-in"><circle cx="176" cy="60" r="10" fill="#2f8f4e" /><path d="M171 60 L174.5 63.5 L181 56.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></g>
    </svg>
  );
}

const PILES = [["A", 38, INK.a], ["B", 31, INK.b], ["C", 22, INK.c], ["D", 9, INK.d]];

// The papers sorted into a pile for each candidate.
function CountScene() {
  return (
    <svg viewBox="0 0 200 150" aria-hidden="true">
      <rect className="vx-shelf" x="6" y="122" width="188" height="5" />
      {PILES.map(([name, n, colour], i) => {
        const sheets = Math.round(n / 3);
        return (
          <g key={name} transform={`translate(${16 + i * 46} 0)`}>
            {Array.from({ length: sheets }, (_, s) => <rect key={s} className="vx-sheet" x="0" y={116 - s * 7} width="32" height="5.5" rx="1.5" style={{ "--s": s, fill: colour }} />)}
            <text className="vx-n" x="16" y={108 - (sheets - 1) * 7}>{n}</text>
            <text className="vx-l" x="16" y="142">{name}</text>
          </g>
        );
      })}
    </svg>
  );
}

// the frilled edge of a rosette: eighteen small rounded pleats round a circle
const PLEATS = `M${Array.from({ length: 19 }, (_, i) => `${(15 * Math.cos((i * Math.PI) / 9)).toFixed(2)} ${(15 * Math.sin((i * Math.PI) / 9)).toFixed(2)}`).map((point, i) => (i ? `A3.2 3.2 0 0 1 ${point}` : point)).join("")}Z`;

// The same four as bars against the half-way line, and the rosette on the tallest.
function WinnerScene() {
  return (
    <svg viewBox="0 0 200 150" aria-hidden="true">
      <line className="vx-half" x1="6" x2="194" y1="47" y2="47" />
      <text className="vx-note" x="194" y="41" textAnchor="end">half of the votes</text>
      {PILES.map(([name, n, colour], i) => (
        <g key={name} transform={`translate(${16 + i * 46} 0)`}>
          <rect className="vx-bar" x="0" y={122 - n * 1.5} width="32" height={n * 1.5} rx="3" fill={colour} opacity={i ? 0.45 : 1} style={{ "--s": i }} />
          <text className="vx-l" x="16" y="142">{name}</text>
        </g>
      ))}
      {/* the winner's rosette, pinned to the middle of the top of A's bar */}
      <g transform="translate(32 66)">
        <g className="vx-rosette">
          <path d="M-9 8-15 30-8.500 26-4 32 1 11z" fill="#c98f22" /><path d="M9 8 15 30 8.500 26 4 32-1 11z" fill="#b37d18" />
          <path d={PLEATS} fill="#f2c553" stroke="#8a5f12" strokeWidth="1.2" strokeLinejoin="round" />
          <circle r="11.5" fill="#d79f2b" /><circle r="9" fill="#fff6dd" stroke="#8a5f12" strokeWidth="1" />
          <path d="M0-6.400 1.700-2.100 6.300-1.900 2.700 1 3.900 5.500 0 3-3.900 5.500-2.700 1-6.300-1.900-1.700-2.100z" fill="#2C5F9E" />
        </g>
      </g>
    </svg>
  );
}

// 650 seats as dots in a half ring, one of them the seat just won.
const SEATS = (() => {
  const rows = 13;
  const radii = Array.from({ length: rows }, (_, i) => 40 + (i * 54) / (rows - 1));
  const sum = radii.reduce((t, r) => t + r, 0);
  const counts = radii.map((r) => Math.round((650 * r) / sum));
  counts[rows - 1] += 650 - counts.reduce((t, n) => t + n, 0);
  return radii.flatMap((r, i) => Array.from({ length: counts[i] }, (_, k) => {
    const at = Math.PI - (Math.PI * k) / (counts[i] - 1);
    return { x: 100 + r * Math.cos(at), y: 122 - r * Math.sin(at), at: k / (counts[i] - 1) };
  }));
})();
const MINE = SEATS.reduce((best, s, i) => (Math.hypot(s.x - 62, s.y - 56) < Math.hypot(SEATS[best].x - 62, SEATS[best].y - 56) ? i : best), 0);

function CommonsScene() {
  const mine = SEATS[MINE];
  return (
    <svg viewBox="0 0 200 150" aria-hidden="true">
      {SEATS.map((s, i) => <circle key={i} className="vx-seat" cx={s.x} cy={s.y} r="1.75" style={{ "--at": s.at.toFixed(2) }} />)}
      <circle className="vx-ping" cx={mine.x} cy={mine.y} r="9" />
      <circle className="vx-mine" cx={mine.x} cy={mine.y} r="4.2" fill={INK.a} stroke="#fff" strokeWidth="1.4" />
      <text className="vx-big" x="100" y="118">650</text>
      <text className="vx-l" x="100" y="142">seats in the Commons</text>
    </svg>
  );
}

const STAGES = [
  { title: "You vote once", text: "You mark one candidate in your own constituency.", art: VoteScene, say: "A ballot paper is marked with a cross and dropped into a ballot box." },
  { title: "The papers are counted", text: "Sorted into a pile for each candidate. Here, 100 votes.", art: CountScene, say: "Four piles of papers: A 38, B 31, C 22, D 9." },
  { title: "The most votes wins", text: "A wins with 38 of 100. No one needs more than half.", art: WinnerScene, say: "A has the tallest bar, below the half-way line, and gets the rosette." },
  { title: "One seat of 650", text: "A becomes an MP. Every other seat is decided the same way.", art: CommonsScene, say: "One dot lights up among 650 seats." },
];

export function ElectionRoute({ why, figures }) {
  const [ref, go, box] = useGo(0.2);
  const still = useStill();
  const st = useStepper(STAGES.length, go, still, 3400, box);
  return (
    <section ref={ref} className="vx" data-go={go} aria-labelledby="h-vx">
      <h2 id="h-vx" className="vx-h">How one seat is won</h2>
      <p className="vx-why">{why}</p>
      <ol className="vx-stages">
        {STAGES.map((s, i) => {
          const Art = s.art;
          return (
            <li key={s.title} data-on={!still && go === "1" && st.step === i ? "1" : undefined}>
              <button type="button" onClick={() => st.pick(i)}>
                <span className="vx-art" key={!still && st.step === i ? "on" : "off"} aria-hidden="true"><Art /></span>
                <b><i aria-hidden="true">{i + 1}</i>{s.title}</b>
                <small>{s.text}</small>
                <span className="sr-only">{s.say}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="vx-foot"><span>Made-up candidates and votes.</span><Playing st={st} still={still} /></div>
      <ul className="vx-figs">
        {figures.map((f) => <li key={f.label}><b>{f.value}</b><span>{f.label}</span><em>{f.sub}</em></li>)}
      </ul>
    </section>
  );
}

/* ---- The voting systems, played out --------------------------------------------------------------------------------------------------------- */

const bar = (name, n, extra = [], state) => ({ name, n, extra, state });
const SYSTEMS = [
  {
    key: "fptp", title: "First past the post", colour: INK.a, max: 60,
    how: "Pick one candidate. The most votes wins.",
    used: "The House of Commons, mayors in England, Police and Crime Commissioners and councils in England and Wales.",
    steps: [
      { say: "100 people each pick one candidate.", bars: [bar("A", 38), bar("B", 31), bar("C", 22), bar("D", 9)] },
      { say: "A has the most, so A wins, although 62 people voted for someone else.", bars: [bar("A", 38, [], "win"), bar("B", 31), bar("C", 22), bar("D", 9)] },
    ],
  },
  {
    key: "av", title: "Alternative Vote", colour: INK.d, max: 60, line: 50, lineText: "over half",
    how: "Number the candidates. The last one drops out until someone has more than half.",
    used: "Most House of Commons committee chairs, the Lord Speaker and by-elections for hereditary peers.",
    steps: [
      { say: "First choices: A leads with 38, but nobody has more than half.", bars: [bar("A", 38), bar("B", 31), bar("C", 22), bar("D", 9)] },
      { say: "D is last and drops out. D’s 9 papers move to their second choice: 4 to B, 5 to C.", bars: [bar("A", 38), bar("B", 31, [["d", 4]]), bar("C", 22, [["d", 5]]), bar("D", 0, [], "out")] },
      { say: "C drops out next. Of C’s 27 papers, 20 go to B and 7 to A. B now has 55 and wins.", bars: [bar("A", 38, [["c", 7]]), bar("B", 31, [["d", 4], ["c", 20]], "win"), bar("C", 0, [], "out"), bar("D", 0, [], "out")] },
    ],
  },
  {
    key: "stv", title: "Single Transferable Vote", colour: INK.c, max: 44, line: 26, lineText: "quota: 26",
    how: "Number the candidates. Several are elected, each needing a set share called the quota.",
    used: "The Northern Ireland Assembly, local elections in Scotland and Northern Ireland, and Deputy Speakers.",
    steps: [
      { say: "Three seats and 100 votes, so the quota is 26. A passes it with 40 and is elected.", bars: [bar("A", 40, [], "win"), bar("B", 25), bar("C", 20), bar("D", 15)] },
      { say: "A only needed 26. The spare 14 move to second choices: B reaches 35 and is elected.", bars: [bar("A", 26, [], "win"), bar("B", 25, [["a", 10]], "win"), bar("C", 20, [["a", 4]]), bar("D", 15)] },
      { say: "B’s spare 9 move on: C reaches 30 and takes the third seat.", bars: [bar("A", 26, [], "win"), bar("B", 25, [["a", 1]], "win"), bar("C", 20, [["a", 4], ["b", 6]], "win"), bar("D", 15, [["b", 3]])] },
    ],
  },
];

function Demo({ system }) {
  const [ref, go, box] = useGo(0.35);
  const still = useStill();
  const st = useStepper(system.steps.length, go, still, 4200, box);
  const step = system.steps[still ? system.steps.length - 1 : st.step];
  // every bar and the line to beat are measured against the same plot, so a bar that reaches the line meets it
  const size = (n) => `calc(var(--plot) * ${(n / system.max).toFixed(4)})`;
  const total = (b) => b.n + b.extra.reduce((t, [, n]) => t + n, 0);
  // the papers that have just moved: from which column to which
  const had = (name, from) => (!still && st.step > 0 ? system.steps[st.step - 1].bars.find((b) => b.name === name)?.extra.find(([f]) => f === from)?.[1] ?? 0 : 0);
  const flights = still || st.step === 0 ? [] : step.bars.flatMap((b, to) => b.extra
    .filter(([from, n]) => n > had(b.name, from))
    .flatMap(([from]) => [0, 1, 2].map((k) => ({ key: `${st.step}-${from}-${to}-${k}`, from: step.bars.findIndex((x) => x.name.toLowerCase() === from), to, colour: INK[from], k }))));
  return (
    <article ref={ref} className="vx-demo" style={{ "--sc": system.colour }}>
      <h3>{system.title}</h3>
      <p className="vx-how">{system.how}</p>
      <div className="vx-chart" data-go={go} role="img" aria-label={`${step.say} ${step.bars.map((b) => `${b.name}: ${total(b)}${b.state === "win" ? ", elected" : b.state === "out" ? ", out" : ""}`).join(". ")}.`}>
        {system.line && <span className="vx-line" style={{ "--at": system.line / system.max }}><i>{system.lineText}</i></span>}
        {flights.map((f) => <i key={f.key} className="vx-fly" aria-hidden="true" style={{ "--from": f.from, "--to": f.to, "--k": f.k, "--mc": f.colour }} />)}
        {step.bars.map((b) => (
          <span key={b.name} className="vx-col" data-state={b.state} style={{ "--ink": INK[b.name.toLowerCase()] }}>
            <span className="vx-stack">
              <span className="vx-fill">
                <u style={{ height: size(b.n) }} />
                {["a", "b", "c", "d"].map((from) => <u key={from} className="vx-moved" style={{ height: size(b.extra.find(([f]) => f === from)?.[1] ?? 0), "--mc": INK[from] }} />)}
              </span>
              <em style={{ bottom: size(total(b)) }}><span className={b.state === "out" ? "vx-tag" : "vx-tally"}>{b.state === "out" ? "Out" : total(b)}</span>{b.state === "win" && <strong>Elected</strong>}</em>
            </span>
            <span className="vx-name">{b.name}</span>
          </span>
        ))}
      </div>
      <p className="vx-say">{step.say}</p>
      <Steps n={system.steps.length} st={st} still={still} />
      <p className="vx-used"><b>Used for</b> {system.used}</p>
    </article>
  );
}

function Steps({ n, st, still }) {
  if (still) return null;
  return (
    <div className="vx-steps">
      {Array.from({ length: n }, (_, i) => <button key={i} type="button" aria-label={`Step ${i + 1} of ${n}`} aria-current={st.step === i ? "step" : undefined} onClick={() => st.pick(i)}>{i + 1}</button>)}
      <Playing st={st} still={still} />
    </div>
  );
}

// Ten seats: six local ones won first, then four handed to the parties that have fewer than their share of the second vote.
const AMS = [
  { say: "Vote 1 picks your local member. In this region the Red party wins all six local seats.", won: 6 },
  { say: "Vote 2 picks a party: Red 44, Blue 30, Green 18, Gold 8 in every 100.", won: 6, shares: true },
  { say: "Four top-up seats go to parties with too few: Blue gets 3 and Green 1.", won: 10, shares: true },
];
const TOPUP = [INK.a, INK.a, GREEN, INK.a];
const SHARES = [["Red", 44, INK.b], ["Blue", 30, INK.a], ["Green", 18, GREEN], ["Gold", 8, INK.d]];

function AmsDemo() {
  const [ref, go, box] = useGo(0.35);
  const still = useStill();
  const st = useStepper(AMS.length, go, still, 4200, box);
  const at = still ? AMS.length - 1 : st.step;
  const step = AMS[at];
  return (
    <article ref={ref} className="vx-demo" style={{ "--sc": INK.b }}>
      <h3>Additional Member System</h3>
      <p className="vx-how">Two votes: one for a local member and one for a party. Extra seats even things up.</p>
      <div className="vx-ams" role="img" aria-label={`${step.say}${at === 2 ? " In all: Red 6 seats, Blue 3, Green 1, Gold none." : ""}`}>
        <p>Local seats</p>
        <div className="vx-seats">{Array.from({ length: 6 }, (_, i) => <i key={i} style={{ "--f": INK.b, "--s": i }} data-on="1" />)}</div>
        <p>Top-up seats</p>
        <div className="vx-seats">{TOPUP.map((c, i) => <i key={i} style={{ "--f": c, "--s": i }} data-on={step.won > 6 ? "1" : undefined} />)}</div>
        <ul className="vx-shares" data-on={step.shares ? "1" : undefined}>
          {SHARES.map(([name, n, colour]) => <li key={name} style={{ "--f": colour }}><span>{name}</span><em><u style={{ width: `${n * 2}%` }} /></em><b>{n}</b></li>)}
        </ul>
      </div>
      <p className="vx-say">{step.say}</p>
      <Steps n={AMS.length} st={st} still={still} />
      <p className="vx-used"><b>Used for</b> The Scottish Parliament and the London Assembly.</p>
    </article>
  );
}

export function VotingSystems() {
  const [fptp, av, stv] = SYSTEMS;
  return (
    <div className="vx-demos">
      <Demo system={fptp} />
      <AmsDemo />
      <Demo system={stv} />
      <Demo system={av} />
      <p className="vx-made">The candidates, parties and numbers in these pictures are made up to show how each count works. In a real count, spare votes are shared out as fractions.</p>
    </div>
  );
}

import { useMemo, useState } from "react";
import { PAGE_PADDING } from "../theme";
import { PageHeader } from "./shared";
import { LoadFailedNote } from "./LoadFailedNote";
import Loading from "./Loading";
import FaceImg from "./FaceImg";
import { IconFrontBench } from "./icons";
import { useDataFile } from "../lib/useDataFile";
import { frontBench, frontBenchExamples } from "../lib/dataFiles";
import { pairBenches, benchParty, people } from "../lib/frontBench";
import { departmentOf } from "../lib/cabinetSeats";
import { formatDate } from "../lib/format";
import { glide } from "../lib/scrollBehavior";
import { lowData } from "../lib/lowData";
import { DRAWINGS, PLAIN } from "../lib/deptDrawings";
import NationFlag from "./story/NationFlag";
import BenchExamples from "./BenchExamples";
import { useGo } from "./story/useGo";
import { useStepper } from "./story/useStepper";
import { useReducedMotion } from "motion/react";
import "../frontbench.css";

// Posts whose department says too little, or the wrong thing, about what the pair argue over.
const BRIEFS = [
  [/leader of the house of lords/i, "Leader of the Lords", "Manages the government's business in the House of Lords."],
  [/chief secretary to the treasury/i, "Public spending", "What each department is allowed to spend."],
  [/^prime minister/i, "Leading the country", "The two people who would each lead a government."],
  [/chancellor of the exchequer/i, "Tax and the economy", "Taxes, borrowing and how the economy is run."],
  [/chief whip/i, "Chief Whips", "Each gets their own side to turn up and vote."],
];

function briefFor(title) {
  const d = departmentOf(title);
  const own = BRIEFS.find(([test]) => test.test(title));
  return { key: d.key, name: own?.[1] ?? d.name, what: own?.[2] ?? d.what, colour: d.colour };
}

const initials = (name) => name.split(/\s+/).filter((w) => !/^(sir|dame|lord|baroness|of)$/i.test(w)).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

function Face({ who, size }) {
  const [gone, setGone] = useState(false);
  return (
    <span className="fb-face" style={{ "--p": who.colour ?? "#5B6B84", width: size, height: size }} aria-hidden="true">
      {who.image && !gone ? <FaceImg size={size} src={who.image} loading="lazy" onError={() => setGone(true)} /> : <b>{initials(who.name)}</b>}
    </span>
  );
}

const FLAGS = { scotland: "S", wales: "W", ni: "NI" };

// What the pair look after, drawn (the three national offices have their flags).
function Badge({ dept }) {
  if (FLAGS[dept]) return <span className="fb-badge" aria-hidden="true"><NationFlag kind={FLAGS[dept]} className="fb-flag" /></span>;
  const { fill, lines } = DRAWINGS[dept] ?? PLAIN;
  return (
    <span className="fb-badge" aria-hidden="true">
      <svg viewBox="0 0 32 32">
        <path className="fb-tint" d={fill} />
        {lines.map((line, i) => {
          const [d, turn] = Array.isArray(line) ? line : [line, 0];
          return <path key={i} d={d} transform={turn ? `rotate(${turn} 16 16)` : undefined} />;
        })}
      </svg>
    </span>
  );
}

const Mace = () => (
  <svg className="fb-mace" viewBox="0 0 120 22" aria-hidden="true">
    <rect x="22" y="8.5" width="72" height="5" rx="2.5" />
    <circle cx="14" cy="11" r="8" />
    <path d="M9 4l2 4M14 2v5M19 4l-2 4" />
    <rect x="92" y="6" width="6" height="10" rx="2" /><circle cx="104" cy="11" r="5" />
  </svg>
);

// The two front benches facing across the table. Each face sits across from the person they are paired with; the pair on the table changes by itself until one is pointed at.
function Chamber({ pairs, sides, onPick }) {
  const [ref, go, box] = useGo(0.2);
  const still = useReducedMotion() || lowData();
  const [hot, setHot] = useState(null);
  const st = useStepper(pairs.length, go, still || hot !== null, 3600, box);
  const at = hot ?? st.step;
  const shown = pairs[at];
  const brief = briefFor(shown.gov.title);
  const bench = (side) => (
    <div className="fb-bench" data-side={side} style={{ "--p": sides[side].colour ?? "#5B6B84" }}>
      <p><b>{side === "gov" ? "Government" : "Opposition"}</b><span>{sides[side].name}</span></p>
      <div className="fb-seats">
        {pairs.map((pair, i) => {
          const who = pair[side].holders[0];
          return (
            <button key={pair.gov.id} type="button" data-hot={at === i ? "1" : undefined} data-dim={hot !== null && hot !== i ? "1" : undefined}
              aria-label={`${who.name}, ${pair[side].title}`} onPointerEnter={(e) => { if (e.pointerType === "mouse") setHot(i); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") setHot(null); }}
              onFocus={() => setHot(i)} onBlur={() => setHot(null)} onClick={() => { setHot(i); onPick(i); }}>
              <Face who={who} size={46} />
            </button>
          );
        })}
      </div>
    </div>
  );
  return (
    <section className="fb-chamber" ref={ref} aria-label="The two front benches">
      {bench("gov")}
      <div className="fb-floor">
        <Mace />
        <div className="fb-say" key={shown.gov.id} style={{ "--d": brief.colour }} aria-live={hot === null ? "off" : "polite"}>
          <Badge dept={brief.key} />
          <strong>{brief.name}</strong>
          <div className="fb-say-two">
            {["gov", "opp"].map((side) => {
              const who = shown[side].holders[0];
              return (
                <p key={side} style={{ "--p": who.colour ?? "#5B6B84" }}>
                  <Face who={who} size={76} />
                  <span>{who.name}</span>
                </p>
              );
            })}
            <i aria-hidden="true">faces</i>
          </div>
          <button type="button" className="fb-say-go" onClick={() => onPick(at)}>See this pair</button>
        </div>
        <span className="fb-boxes" aria-hidden="true"><b /><b /></span>
      </div>
      {bench("opp")}
    </section>
  );
}

function Person({ post, side }) {
  const who = post.holders[0];
  return (
    <div className="fb-person" data-side={side} style={{ "--p": who.colour ?? "#5B6B84" }}>
      <span className="fb-arch"><Face who={who} size={132} /></span>
      <a href={`https://members.parliament.uk/member/${who.id}/contact`} target="_blank" rel="noreferrer">{who.name}</a>
      <div>
        <span className="fb-title">{post.title}</span>
        <span className="fb-small">{who.seat ? `MP for ${who.seat}` : who.house === "Lords" ? "Sits in the House of Lords" : ""}</span>
        {who.since && <span className="fb-small">In post since {formatDate(who.since)}</span>}
        {post.holders.slice(1).map((h) => <span key={h.id} className="fb-small">Shared with {h.name}</span>)}
      </div>
    </div>
  );
}

function Lone({ posts, title, note }) {
  if (!posts.length) return null;
  return (
    <section className="fb-lone">
      <h3>{title}</h3>
      <p>{note}</p>
      <ul>
        {posts.map((post) => (
          <li key={post.id}><Face who={post.holders[0]} size={44} /><span><b>{post.holders[0].name}</b><span>{post.title}</span></span></li>
        ))}
      </ul>
    </section>
  );
}

export default function FrontBench() {
  const { data, failed } = useDataFile(frontBench);
  const { data: examples } = useDataFile(frontBenchExamples);
  const benches = useMemo(() => (data ? pairBenches(data) : null), [data]);
  const [hot, setHot] = useState(null);
  const [query, setQuery] = useState("");
  const sides = data ? { gov: benchParty(data.government), opp: benchParty(data.opposition) } : null;
  const q = query.trim().toLowerCase();
  const rows = benches?.pairs.map((pair, i) => ({ pair, i, brief: briefFor(pair.gov.title) }))
    .filter(({ pair, brief }) => !q || `${brief.name} ${brief.what} ${pair.gov.title} ${pair.opp.title} ${pair.gov.holders[0].name} ${pair.opp.holders[0].name}`.toLowerCase().includes(q));
  const pick = (i) => {
    setQuery("");
    setHot(i);
    requestAnimationFrame(() => document.getElementById(`fb-pair-${i}`)?.scrollIntoView({ behavior: glide(), block: "center" }));
  };
  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: PAGE_PADDING }}>
      <PageHeader icon={IconFrontBench} kicker="Who's in charge" title="Shadow cabinet" subtitle="The opposition's own team: who sits across from each minister, and what the two of them argue over." />
      {failed && <LoadFailedNote item="the list of posts" />}
      {!failed && !data && <Loading />}
      {benches && (
        <div className="fb">
          <Chamber pairs={benches.pairs} sides={sides} onPick={pick} />

          {examples && <BenchExamples examples={examples} posts={data} colours={{ gov: sides.gov.colour, opp: sides.opp.colour }} />}

          <section aria-labelledby="h-pairs">
            <h2 id="h-pairs">Who faces whom</h2>
            <p className="fb-lead">{benches.pairs.length} government jobs have someone directly opposite. {people(data.opposition).length} people hold an opposition post.</p>
            <input type="search" className="fb-find" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a subject or a name" aria-label="Find a subject or a name" />
            <div className="fb-pairs">
              {rows.map(({ pair, i, brief }) => (
                <article key={pair.gov.id} id={`fb-pair-${i}`} className="fb-pair" data-hot={hot === i ? "1" : undefined} style={{ "--d": brief.colour, "--g": pair.gov.holders[0].colour ?? "#5B6B84", "--o": pair.opp.holders[0].colour ?? "#5B6B84" }}>
                  <header><Badge dept={brief.key} /><h3>{brief.name}</h3><p>{brief.what}</p></header>
                  <div className="fb-two">
                    <Person post={pair.gov} side="gov" />
                    <span className="fb-vs" aria-hidden="true">faces</span>
                    <Person post={pair.opp} side="opp" />
                  </div>
                </article>
              ))}
            </div>
            {rows.length === 0 && <p className="fb-none">Nothing matches. Try a subject such as health, or a surname.</p>}
          </section>

          <div className="fb-lones">
            <Lone posts={benches.governmentOnly} title="Ministers with no one directly opposite" note="Their subject is covered by another member of the opposition team." />
            <Lone posts={benches.oppositionOnly} title="Opposition posts with no minister to match" note="Jobs the opposition has that the government does not." />
          </div>

          <p className="fb-source">From Parliament&rsquo;s record of government and opposition posts, checked every day. Last change: {formatDate(data.changed)}. Other parties have their own spokespeople, who are not shown here.</p>
        </div>
      )}
    </div>
  );
}

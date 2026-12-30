/** @jsxImportSource react */
// The two ways of reaching a minister: through a firm hired to lobby, which has to be on the register, and through an organisation's own people, which does not.
// The switches fill the second route with real cases. Both cases are past events that do not change: Greensill (lobbying in 2020, the Registrar's decision in 2021)
// and the Society of Motor Manufacturers and Traders (the Registrar's finding in November 2026, also written up further down the page).
import { useState } from "react";
import { useInView } from "../../lib/useInView";
import { useCalm } from "../../lib/useCalm";
import "./stage.css";
import "./lobbyroutes.css";

// The pictures on the cards: solid two-tone drawings on a 72 by 56 field.
const ART = {
  company: (
    <>
      <rect x="8" y="16" width="24" height="36" rx="2" fill="#5B74B8" /><rect x="32" y="4" width="30" height="48" rx="2" fill="#2F4470" />
      {[10, 19, 28, 37].map((y) => [37, 45, 53].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="4" height="5" rx="1" fill={(x + y) % 3 === 0 ? "#FFD36B" : "#B9C8EE"} />))}
      {[22, 31, 40].map((y) => [13, 22].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="5" height="5" rx="1" fill="#DCE5FB" />))}
      <rect x="43" y="44" width="8" height="8" rx="1" fill="#FFD36B" /><rect x="2" y="52" width="68" height="3" rx="1.500" fill="#9AA8CB" />
    </>
  ),
  firm: (
    <>
      <path d="M26 16V9a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v7h-5v-5.500H31V16z" fill="#2F4470" />
      <rect x="7" y="15" width="58" height="37" rx="7" fill="#3E5693" /><path d="M7 22a7 7 0 0 1 7-7h44a7 7 0 0 1 7 7v7c-9 5-19 7-29 7S16 34 7 29z" fill="#5B74B8" />
      <rect x="30" y="31" width="12" height="10" rx="2.500" fill="#FFD36B" /><rect x="34.500" y="34" width="3" height="4" rx="1" fill="#7A5A12" />
    </>
  ),
  staff: (
    <>
      {[[15, 22, "#8B6FC4", "#E7B48F"], [57, 22, "#2E9E83", "#8C5A3C"]].map(([x, y, suit, skin]) => <g key={x}><circle cx={x} cy={y} r="8" fill={skin} /><path d={`M${x - 13} 52c0-12 5-18 13-18s13 6 13 18z`} fill={suit} /></g>)}
      <circle cx="36" cy="17" r="10.500" fill="#C68863" /><path d="M19 52c0-15 7-22 17-22s17 7 17 22z" fill="#2F4470" />
      <path d="M32 31l4 4 4-4-2 14-2 4-2-4z" fill="#FFD36B" /><rect x="2" y="52" width="68" height="3" rx="1.500" fill="#9AA8CB" />
    </>
  ),
  hall: (
    <>
      <path d="M36 2v10" stroke="#2F4470" strokeWidth="2.500" /><path d="M37 2h12l-3.500 3.500L49 9H37z" fill="#D9485F" />
      <path d="M8 24L36 10l28 14z" fill="#2F4470" /><circle cx="36" cy="19" r="3.200" fill="#FFD36B" />
      <rect x="10" y="24" width="52" height="4" fill="#5B74B8" />
      {[14, 25, 36, 47, 58].map((x) => <rect key={x} x={x - 3.500} y="28" width="7" height="19" rx="1" fill="#B9C8EE" />)}
      <rect x="8" y="47" width="56" height="4" fill="#5B74B8" /><rect x="3" y="51" width="66" height="4" rx="1.500" fill="#2F4470" />
    </>
  ),
};
const Art = ({ name }) => <svg className="lb-art" viewBox="0 0 72 56" aria-hidden="true">{ART[name]}</svg>;

const Mark = ({ tick }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {tick ? <path d="M5 12.500l4.500 4.500L19 7.500" /> : <path d="M3 3l18 18M10.600 5.200A10 10 0 0 1 12 5c5 0 8.500 4 10 7a17 17 0 0 1-2.600 3.600M6.600 6.700C4.400 8.200 2.900 10.400 2 12c1.500 3 5 7 10 7a9.600 9.600 0 0 0 4.400-1.100" />}
  </svg>
);

const HIRED = [["company", "A company", "wants a decision changed"], ["firm", "A consultancy", "paid to lobby for it"], ["hall", "A minister", "or a department's top civil servant"]];

const VIEWS = {
  how: {
    label: "How it works",
    own: [["company", "The same company", "or any other organisation"], ["staff", "Its own staff", "directors and in-house teams"], HIRED[2]],
  },
  greensill: {
    label: "Greensill, 2020",
    own: [
      ["company", "Greensill Capital", "a finance firm wanting into a government Covid loan scheme"],
      ["staff", "David Cameron", "its paid adviser, and a former Prime Minister", "/people/david-cameron.webp"],
      ["hall", "Chancellor and officials", "messaged and asked to let the firm in"],
    ],
    say: "Nothing had to be registered: he worked for the firm, so he was not a consultant lobbyist. The Treasury did not let Greensill into the scheme.",
  },
  smmt: {
    label: "Car makers, 2026",
    own: [
      ["company", "Car makers' trade body", "the Society of Motor Manufacturers and Traders"],
      ["staff", "Its own people", "speaking for the organisation as a whole"],
      ["hall", "Ministers", "eight meetings listed in government releases"],
    ],
    say: "The Registrar found it did not need to register: its messages give the organisation's own collective view, not one on behalf of a single member.",
  },
};

function Node({ node: [art, title, sub, photo], step }) {
  return (
    <span className="lb-node" data-step={step}>
      <span className="lb-pic">{photo ? <img src={photo} alt="" width="68" height="68" loading="lazy" decoding="async" /> : <Art name={art} />}</span>
      <b>{title}</b>
      <span>{sub}</span>
    </span>
  );
}

const Envelope = () => (
  <svg width="34" height="24" viewBox="0 0 34 24"><rect x="1" y="1" width="32" height="22" rx="4.500" fill="#fff" /><path d="M3 4.500l14 10 14-10" fill="none" stroke="#33436B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><circle cx="17" cy="14.500" r="4" fill="#E8A53A" /></svg>
);

// The one unbroken line a message travels along, under (or, on a narrow screen, beside) the four cards, with a stop at the middle of each. It fills as the letter passes.
const Rail = () => (
  <span className="lb-rail" aria-hidden="true">
    <span className="lb-track">
      <i className="lb-fill" />
      {[0, 1, 2, 3].map((k) => <i key={k} className="lb-stop" style={{ "--k": k }} />)}
      <span className="lb-post"><Envelope /></span>
    </span>
  </span>
);

const Seal = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10l9-6 9 6M5 10v8M9.700 10v8M14.300 10v8M19 10v8M3 21h18" /></svg>
);

// The register itself, a page standing in the middle of the route: it gains a line as the letter goes past, or gains nothing.
const Book = ({ entry }) => (
  <span className="lb-book" data-entry={entry ? "1" : "0"} data-step="3">
    <span className="lb-book-head"><Seal />The register</span>
    <span className="lb-rows" aria-hidden="true">
      {[0, 1].map((k) => <span key={k} className="lb-old"><i /><i /></span>)}
    </span>
    <span className="lb-line">{entry ? <><Mark tick />{entry}</> : <><Mark />Nothing added</>}</span>
  </span>
);

function Lane({ kind, tag, nodes, entry, off, aside }) {
  return (
    <div className="lb-lane" data-kind={kind} data-off={off ? "1" : undefined}>
      <p className="lb-tag"><span><Mark tick={kind === "hired"} /></span>{tag}</p>
      {aside && <p className="lb-aside">{aside}</p>}
      <div className="lb-route">
        <div className="lb-row">
          <Node node={nodes[0]} step="1" /><Node node={nodes[1]} step="2" /><Book entry={entry} /><Node node={nodes[2]} step="4" />
        </div>
        <Rail />
      </div>
    </div>
  );
}

// `firms` is the register itself, refreshed automatically: its length is the count shown, and if the trade body in the second case ever joins it, the case says so.
export function TwoRoutes({ register }) {
  const firms = register.length;
  const joined = register.some((f) => /motor manufacturers and traders|\bSMMT\b/i.test(f.name));
  const [view, setView] = useState("how");
  const calm = useCalm();
  const [watch, seen] = useInView(0.2);
  const v = VIEWS[view];
  const say = view === "smmt" && joined ? `${v.say} It has since joined the register.` : v.say;
  const real = view !== "how";
  return (
    <figure ref={watch} className="dg dg-frame lb" data-go={seen || calm ? "1" : "0"}>
      <div className="dg-tabs" role="group" aria-label="Show how it works, or a real case">
        {Object.entries(VIEWS).map(([id, x]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>{x.label}</button>)}
      </div>
      <div className="lb-lanes">
        <Lane kind="hired" tag="On the public register" nodes={HIRED} entry="Client named" off={real} aside={real ? "Not the route taken here. A hired firm would have had to register and name its client." : null} />
        <Lane key={view} kind="own" tag="Not on any register" nodes={v.own} entry={view === "smmt" && joined ? "Since listed" : null} />
      </div>
      <p className="dg-say" aria-live="polite">{real ? say : `${firms} consultancies are on the register. Lobbying done by an organisation's own people is not counted at all.`}</p>
      {view === "greensill" && <p className="lb-credit">Portrait: UK Parliament, <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">CC BY 3.0<span className="sr-only"> (opens in a new tab)</span></a>.</p>}
    </figure>
  );
}

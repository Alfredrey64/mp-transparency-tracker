/** @jsxImportSource react */
// The two ways of reaching a minister: through a firm hired to lobby, which has to be on the register, and through an organisation's own people, which does not.
// The switches fill the second route with real cases. Both cases are past events that do not change: Greensill (lobbying in 2020, the Registrar's decision in 2021)
// and the Society of Motor Manufacturers and Traders (the Registrar's finding in November 2026, also written up further down the page).
import { useState } from "react";
import { useInView } from "../../lib/useInView";
import { useCalm } from "../../lib/useCalm";
import "./stage.css";
import "./lobbyroutes.css";

const ICONS = {
  building: <><path d="M5 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17" /><path d="M16 10h2a1 1 0 0 1 1 1v10M3 21h18M9 7h3M9 11h3M9 15h3" /></>,
  briefcase: <><rect x="3" y="8" width="18" height="12" rx="2" /><path d="M9 8V5.500A1.500 1.500 0 0 1 10.500 4h3A1.500 1.500 0 0 1 15 5.500V8M3 13h18" /></>,
  people: <><circle cx="9" cy="8" r="3.500" /><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6" /><path d="M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.800 3.500 2.700 3.500 5.500" /></>,
  hall: <><path d="M3 9l9-5.500L21 9M4 21h16M6 18v-7M10 18v-7M14 18v-7M18 18v-7M4 18h16" /></>,
  tick: <path d="M5 12.500l4.500 4.500L19 7.500" />,
  hidden: <><path d="M3 12s3.200-6 9-6 9 6 9 6-3.200 6-9 6-9-6-9-6z" /><circle cx="12" cy="12" r="2.500" /><path d="M4 20L20 4" /></>,
};
const Icon = ({ name, size = 22, width = 1.9 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name]}</svg>;

const HIRED = [["building", "A company", "wants a decision changed"], ["briefcase", "A consultancy", "paid to lobby for it"], ["hall", "A minister", "or a department's top civil servant"]];

const VIEWS = {
  how: {
    label: "How it works",
    own: [["building", "The same company", "or any other organisation"], ["people", "Its own staff", "directors and in-house teams"], HIRED[2]],
  },
  greensill: {
    label: "Greensill, 2020",
    own: [
      ["building", "Greensill Capital", "a finance firm wanting into a government Covid loan scheme"],
      ["people", "David Cameron", "its paid adviser, and a former Prime Minister", "/people/david-cameron.webp"],
      ["hall", "Chancellor and officials", "messaged and asked to let the firm in"],
    ],
    say: "Nothing had to be registered: he worked for the firm, so he was not a consultant lobbyist. The Treasury did not let Greensill into the scheme.",
  },
  smmt: {
    label: "Car makers, 2026",
    own: [
      ["building", "Car makers' trade body", "the Society of Motor Manufacturers and Traders"],
      ["people", "Its own people", "speaking for the organisation as a whole"],
      ["hall", "Ministers", "eight meetings listed in government releases"],
    ],
    say: "The Registrar found it did not need to register: its messages give the organisation's own collective view, not one on behalf of a single member.",
  },
};

function Node({ node: [icon, title, sub, photo] }) {
  return (
    <span className="lb-node">
      <span className="lb-ico">{photo ? <img src={photo} alt="" width="46" height="46" loading="lazy" decoding="async" /> : <Icon name={icon} />}</span>
      <b>{title}</b>
      <span>{sub}</span>
    </span>
  );
}

const Link = () => (
  <span className="lb-link" aria-hidden="true">
    {[0, 1].map((i) => (
      <i key={i} style={{ "--i": i }}>
        <svg width="24" height="18" viewBox="0 0 24 18"><rect x="1" y="1" width="22" height="16" rx="3" fill="#fff" /><path d="M3 4l9 7 9-7" fill="none" stroke="#33436B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </i>
    ))}
  </span>
);

function Lane({ kind, tag, icon, nodes, off, aside }) {
  return (
    <div className="lb-lane" data-kind={kind} data-off={off ? "1" : undefined}>
      <p className="lb-tag"><span><Icon name={icon} size={15} width={2.8} /></span>{tag}</p>
      {aside && <p className="lb-aside">{aside}</p>}
      <div className="lb-row">
        <Node node={nodes[0]} /><Link /><Node node={nodes[1]} /><Link /><Node node={nodes[2]} />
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
        <Lane kind="hired" tag="On the public register" icon="tick" nodes={HIRED} off={real} aside={real ? "Not the route taken here. A hired firm would have had to register and name its client." : null} />
        <Lane key={view} kind="own" tag="Not on any register" icon="hidden" nodes={v.own} />
      </div>
      <p className="dg-say" aria-live="polite">{real ? say : `${firms} consultancies are on the register. Lobbying done by an organisation's own people is not counted at all.`}</p>
      {view === "greensill" && <p className="lb-credit">Portrait: UK Parliament, <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">CC BY 3.0<span className="sr-only"> (opens in a new tab)</span></a>.</p>}
    </figure>
  );
}

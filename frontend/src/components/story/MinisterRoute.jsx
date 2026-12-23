/** @jsxImportSource react */
// The picture at the top of Laws made by ministers: one instrument carried from the Act that allows it to the statute book, down either of the two usual routes through
// Parliament, with the answer to "what if they say no?". The counts are passed in from the page, which reads them from data/statutoryInstruments.json.
import { useState } from "react";
import { useReducedMotion } from "motion/react";
import { useGo } from "./useGo";
import { useStepper } from "./useStepper";
import "../../ministerroute.css";

const ROUTES = {
  object: {
    button: "No vote needed", name: "the negative route", colour: "#E2A93B",
    check: { title: "Parliament may object", text: "It stands unless a House votes to stop it within 40 days, not counting recesses. No vote is needed and no debate is guaranteed." },
    end: { title: "It is law", text: "Silence is enough. Nobody had to say yes." },
    no: "If either House objects in time, the instrument is stopped.",
  },
  approve: {
    button: "A vote is needed", name: "the affirmative route", colour: "#4FB58B",
    check: { title: "Parliament must approve", text: "MPs, and usually peers, have to vote for it. A draft cannot become law without that yes." },
    end: { title: "It is law", text: "The minister can sign it once it has been approved." },
    no: "If a House votes it down, the instrument cannot go ahead.",
  },
};
const FIRST = [
  { title: "An Act gives a power", text: "Parliament passes an Act saying a minister may make rules about something." },
  { title: "The minister writes the rules", text: "The department drafts them as a statutory instrument and lays it before Parliament." },
];
const AT = ["12.5%", "37.5%", "62.5%", "87.5%"];

const Art = [
  // the Act, with its power as a key
  <svg key="act" viewBox="0 0 120 90" aria-hidden="true"><rect x="28" y="10" width="54" height="70" rx="5" fill="#E7EDF9" /><rect x="28" y="10" width="12" height="70" fill="#3F6BB5" /><path d="M48 28h26M48 38h26M48 48h18" stroke="#7A8DB8" strokeWidth="3" /><g className="mr-key"><circle cx="84" cy="62" r="11" fill="none" stroke="#FFD24D" strokeWidth="6" /><path d="M93 66h20m-8 0v10m8-10v7" stroke="#FFD24D" strokeWidth="6" fill="none" /></g></svg>,
  // the desk and pen
  <svg key="desk" viewBox="0 0 120 90" aria-hidden="true"><rect x="12" y="66" width="96" height="7" rx="3" fill="#8A6A4A" /><path d="M22 73v14M98 73v14" stroke="#8A6A4A" strokeWidth="6" /><rect x="34" y="16" width="46" height="50" rx="3" fill="#fff" /><path className="mr-write" d="M41 28h32M41 37h32M41 46h32M41 55h20" stroke="#3F6BB5" strokeWidth="3" fill="none" /><g className="mr-pen"><path d="m74 52 22-30 8 6-22 30-10 5z" fill="#FFD24D" /></g></svg>,
];

const ParliamentArt = ({ route }) => (
  <svg viewBox="0 0 120 90" aria-hidden="true">
    <path d="M14 40 60 14l46 26z" fill="#D9E2F4" />
    {[22, 40, 58, 76, 90].map((x) => <rect key={x} x={x} y="44" width="9" height="32" fill="#E7EDF9" />)}
    <rect x="12" y="76" width="96" height="8" fill="#B9C6E2" />
    {route === "object"
      ? <g><circle cx="96" cy="24" r="17" fill="#14213A" /><circle className="mr-clock" cx="96" cy="24" r="12" fill="none" stroke="#E2A93B" strokeWidth="6" pathLength="100" strokeDasharray="100 100" transform="rotate(-90 96 24)" /><text x="96" y="28" className="mr-40">40</text></g>
      : <g className="mr-tick"><circle cx="96" cy="24" r="17" fill="#4FB58B" /><path d="m87 24 7 7 12-13" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></g>}
  </svg>
);

const LawArt = () => (
  <svg viewBox="0 0 120 90" aria-hidden="true"><path d="M20 20c14-8 28-8 40 0 12-8 26-8 40 0v56c-14-8-28-8-40 0-12-8-26-8-40 0z" fill="#E7EDF9" /><path d="M60 20v56" stroke="#7A8DB8" strokeWidth="3" /><path d="M29 34h22M29 44h22M29 54h22M69 34h22M69 44h22" stroke="#7A8DB8" strokeWidth="3" /><g className="mr-seal"><circle cx="88" cy="66" r="14" fill="#B0364B" /><path d="m82 66 4 4 8-9" fill="none" stroke="#fff" strokeWidth="3.5" /></g></svg>
);

export function MinisterRoute({ why, total, approve, pct, median, period }) {
  const [ref, go] = useGo(0.2);
  const reduced = useReducedMotion();
  const still = reduced || (typeof document !== "undefined" && document.documentElement.hasAttribute("data-calm"));
  const st = useStepper(4, go, still, 3400);
  const [route, setRoute] = useState("object");
  const r = ROUTES[route];
  const stations = [...FIRST, r.check, r.end];
  const n = (x) => x.toLocaleString("en-GB");
  return (
    <section ref={ref} className="mr" data-go={go} data-route={route} aria-labelledby="h-mr" style={{ "--rc": r.colour }}>
      <h2 id="h-mr">How a minister’s rule becomes law</h2>
      <p className="mr-why">{why}</p>
      <div className="mr-pick" role="group" aria-label="Which route through Parliament">
        {Object.entries(ROUTES).map(([key, x]) => (
          <button key={key} type="button" aria-pressed={route === key} onClick={() => { setRoute(key); st.pick(2); }}>{x.button}</button>
        ))}
      </div>
      <div className="mr-stage" style={{ "--at": AT[st.step] }}>
        <div className="mr-track" aria-hidden="true"><i /><span className="mr-paper"><b>SI</b></span></div>
        <ol>
          {stations.map((s, i) => (
            <li key={i} data-on={st.step === i ? "1" : undefined} data-done={i < st.step ? "1" : undefined}>
              <button type="button" onClick={() => st.pick(i)} aria-pressed={st.step === i}>
                <span className="mr-art">{i < 2 ? Art[i] : i === 2 ? <ParliamentArt route={route} /> : <LawArt />}</span>
                <b>{s.title}</b>
                <small>{s.text}</small>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="mr-rules">
        <p><span aria-hidden="true">✕</span><b>What if Parliament says no?</b> {r.no}</p>
        <p><span aria-hidden="true"><svg width="18" height="20" viewBox="0 0 18 20" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="9" width="14" height="10" rx="2" /><path d="M5 9V6a4 4 0 0 1 8 0v3" /></svg></span><b>Can it change the wording?</b> No. With very few exceptions it can only accept the whole instrument or reject it.</p>
      </div>
      {!still && <div className="mr-foot"><button type="button" onClick={st.toggle}>{st.running ? "Pause" : "Play"}</button></div>}

      <div className="mr-share">
        <h3>Of every 100 instruments laid {period}, {pct} needed a yes</h3>
        <div className="mr-squares" aria-hidden="true">
          {Array.from({ length: 100 }, (_, i) => <i key={i} data-kind={i < pct ? "approve" : "object"} style={{ "--i": i }} />)}
        </div>
        <ul>
          <li data-kind="approve"><b>{n(approve)}</b> had to be approved</li>
          <li data-kind="object"><b>{n(total - approve)}</b> went ahead unless objected to</li>
          <li><b>{n(total)}</b> laid in all</li>
          <li><b>{n(median)}</b> in a typical month</li>
        </ul>
      </div>
    </section>
  );
}

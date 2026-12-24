/** @jsxImportSource react */
// The picture at the top of Laws made by ministers: one instrument carried from the Act that allows it to the statute book, down either of the two usual routes through
// Parliament, with the answer to "what if they say no?". The counts are passed in from the page, which reads them from data/statutoryInstruments.json.
import { useState } from "react";
import { useReducedMotion } from "motion/react";
import { useGo } from "./useGo";
import { useStepper } from "./useStepper";
import { ActArt, DeskArt, LawArt, ParliamentArt } from "./MinisterArt";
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

export function MinisterRoute({ why, total, approve, pct, median, period }) {
  const [ref, go, box] = useGo(0.2);
  const reduced = useReducedMotion();
  const still = reduced || (typeof document !== "undefined" && document.documentElement.hasAttribute("data-calm"));
  const st = useStepper(4, go, still, 3400, box);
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
        <ol data-running={st.running && !still ? "1" : undefined}>
          {stations.map((x, i) => (
            <li key={i} data-on={st.step === i ? "1" : undefined} data-done={i < st.step ? "1" : undefined}>
              <button type="button" onClick={() => st.pick(i)} aria-pressed={st.step === i}>
                <span className="mr-art">{i === 0 ? <ActArt /> : i === 1 ? <DeskArt writing={!still && go === "1" && st.step === 1} /> : i === 2 ? <ParliamentArt route={route} counting={!still && go === "1" && st.step === 2} /> : <LawArt />}</span>
                <i aria-hidden="true">{i + 1}</i>
                <b>{x.title}</b>
              </button>
            </li>
          ))}
        </ol>
        <div className="mr-track" aria-hidden="true">
          <i /><em />
          <span className="mr-paper"><svg viewBox="0 0 30 36"><path d="M3 2h17l7 7v25H3z" fill="#fff" /><path d="M20 2v7h7z" fill="#cfd8ee" /><path d="M8 14h14M8 19h14M8 24h9" stroke="#3f6bb5" strokeWidth="2" strokeLinecap="round" /><circle cx="21" cy="28" r="4.5" fill="#b0364b" /></svg></span>
        </div>
        <div className="mr-says" aria-live="polite">
          {stations.map((x, i) => (
            <p key={i} data-on={st.step === i ? "1" : undefined} aria-hidden={st.step === i ? undefined : "true"}><b>{x.title}</b><span>{x.text}</span></p>
          ))}
        </div>
      </div>
      <div className="mr-rules">
        <p><span aria-hidden="true"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M4 4l10 10M14 4 4 14" /></svg></span><b>What if Parliament says no?</b> {r.no}</p>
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

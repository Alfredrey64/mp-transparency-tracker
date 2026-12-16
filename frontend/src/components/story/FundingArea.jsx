/** @jsxImportSource react */
import { useId, useRef, useState } from "react";
import Loading from "../Loading";
import { policeFor, mayorFor } from "../../lib/areaReps";
import { areaFundingCards } from "../../lib/fundingArea";
import "../../fundingart.css";

// "Who handles the money where you live": type a postcode and see which council, NHS board and police force cover it, and who answers for each. The postcode is looked up with postcodes.io, the same service the My area page uses. It is not saved or sent to us.
// The saved My area postcode, if there is one, only fills the box: nothing is looked up until the button is pressed.

const KEY = "mp-transparency-my-postcode";
function saved() { try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; } }

async function lookUp(postcode) {
  const res = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(postcode.trim())}`);
  if (res.status === 404 || res.status === 400) throw new Error("postcode");
  const json = await res.json();
  if (!res.ok || json.status !== 200) throw new TypeError("service");
  return json.result;
}

export default function FundingArea({ colour }) {
  const id = useId();
  const [value, setValue] = useState(saved);
  const [state, setState] = useState({ phase: "idle" });
  const latest = useRef(0); // only the newest lookup may update the cards
  const go = async (e) => {
    e.preventDefault();
    if (value.trim().length < 5) { latest.current++; setState({ phase: "error", text: "Enter a full postcode, for example SW1A 1AA." }); return; }
    const mine = ++latest.current;
    setState({ phase: "loading" });
    try {
      const [r, reps, tax] = await Promise.all([lookUp(value), import("../../data/representatives.json").then((m) => m.default), import("../../data/councilTaxByCouncil.json").then((m) => m.default)]);
      const police = policeFor({ pfa: r.pfa, country: r.country }, reps);
      const mayor = mayorFor({ country: r.country, districtCode: r.codes?.admin_district }, reps);
      if (mine === latest.current) setState({ phase: "done", cards: areaFundingCards({ r, police, mayor, tax }) });
    } catch (err) {
      const missing = err instanceof Error && err.message === "postcode";
      if (mine === latest.current) setState({ phase: "error", text: missing ? "We could not find that postcode. Check it and try again." : "The postcode service could not be reached. Check your connection and try again." });
    }
  };
  return (
    <div className="ffd-area" style={{ "--cc": colour }}>
      <form onSubmit={go} className="ffd-area-form">
        <label htmlFor={id}><span>Your postcode</span><input id={id} type="text" inputMode="text" autoComplete="postal-code" placeholder="For example SW1A 1AA" value={value} onChange={(e) => setValue(e.target.value)} /></label>
        <button type="submit">Show who handles the money</button>
      </form>
      <p className="ffd-area-priv">The postcode is sent to postcodes.io to find the council, NHS board and police force. It is not saved and we never see it.</p>
      <div aria-live="polite">
        {state.phase === "loading" && <div style={{ minHeight: 120 }}><Loading compact /></div>}
        {state.phase === "error" && <p className="ffd-area-err" role="alert">{state.text}</p>}
        {state.phase === "done" && (
          <ul className="ffd-area-cards">
            {state.cards.map((c) => (
              <li key={c.key}>
                <span className="ffd-area-k">{c.kicker}</span>
                <b>{c.name}</b>
                {c.fig && <div className="ffd-area-fig"><strong>{c.fig.value}</strong><small>{c.fig.label}</small></div>}
                <p>{c.text}</p>
                {c.more && <p className="ffd-area-more">{c.more}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

import { useMemo, useState } from "react";
import { COLORS, FONT_BODY, FONT_DISPLAY, numeric, readable, solid, TEXT_WIDTH } from "../theme";
import { IconSearch } from "./icons";
import { card, cardTitle } from "../lib/onsStyles";
import { searchCouncils, councilsForCodes, controlColourOf, replacedText } from "../lib/councils";
import { atStake, nationOf } from "../lib/localElections";

// Look a council up by postcode or name and say when it next votes. Shared by the Local elections and Next election day pages.

const ACCENT = "#1FA97C";
const ink = readable(ACCENT);
const fmt = (n) => Math.round(n).toLocaleString("en-GB");
const field = { fontFamily: FONT_BODY, fontSize: 16, padding: "11px 14px", borderRadius: 12, border: `1.5px solid ${COLORS.hairline}`, background: COLORS.paper, color: COLORS.ink, width: "100%", boxSizing: "border-box" };
const para = { fontFamily: FONT_BODY, fontSize: 14.5, lineHeight: 1.65, color: COLORS.inkSoft, margin: "6px 0 0", maxWidth: TEXT_WIDTH };

function When({ council, data }) {
  const a = atStake(council, data.parties);
  const colour = controlColourOf(council.control_by_seats);
  return (
    <div aria-live="polite" style={{ marginTop: 18, padding: "18px 20px", borderRadius: 14, background: COLORS.paper, border: `1px solid ${COLORS.hairline}`, borderLeft: `6px solid ${colour}` }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 21, fontWeight: 700, color: COLORS.ink }}>{council.name}</div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft, marginTop: 2 }}>{nationOf(council.id)} · {council.control}</div>
      {a ? (
        <>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "6px 14px", margin: "14px 0 4px" }}>
            <span style={{ ...numeric, fontSize: "clamp(34px, 7vw, 52px)", fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1, color: COLORS.ink }}>{a.days === 0 ? "Today" : fmt(a.days)}</span>
            {a.days > 0 && <span style={{ fontFamily: FONT_BODY, fontSize: 15, color: COLORS.inkSoft }}>{a.days === 1 ? "day" : "days"} to go</span>}
          </div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 600, color: COLORS.ink }}>{a.dateText}</div>
          <p style={{ ...para, color: COLORS.ink }}>{a.scope}</p>
          <p style={para}>{a.control}</p>
        </>
      ) : (
        <p style={para}>{council.replaced ? replacedText(council) : "No future election date is recorded for this council."}</p>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
        <a className="ons-tap" href={`#/councils/${council.id}`} style={{ fontFamily: FONT_BODY, fontSize: 14, fontWeight: 700, color: ink, textDecoration: "none", padding: "9px 16px", borderRadius: 999, border: `1px solid ${ACCENT}66`, background: `${ACCENT}12` }}>See the councillors</a>
        <a className="ons-tap" href="#/myBallot" style={{ fontFamily: FONT_BODY, fontSize: 14, fontWeight: 700, color: ink, textDecoration: "none", padding: "9px 16px", borderRadius: 999, border: `1px solid ${ACCENT}66`, background: `${ACCENT}12` }}>Who is standing</a>
        <a className="ons-tap" href="#/howtovote" style={{ fontFamily: FONT_BODY, fontSize: 14, fontWeight: 700, color: ink, textDecoration: "none", padding: "9px 16px", borderRadius: 999, border: `1px solid ${ACCENT}66`, background: `${ACCENT}12` }}>How to vote</a>
      </div>
    </div>
  );
}

export default function CouncilFinder({ data, title = "When do I next vote?" }) {
  const [query, setQuery] = useState("");
  const [postcode, setPostcode] = useState("");
  const [picked, setPicked] = useState(null);
  const [state, setState] = useState({ busy: false, error: null });
  const matches = useMemo(() => (picked ? [] : searchCouncils(data.index, query, 6)), [data.index, query, picked]);

  async function lookUp(e) {
    e.preventDefault();
    if (!postcode.trim()) return;
    setState({ busy: true, error: null });
    try {
      const res = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(postcode.trim())}`);
      const json = await res.json();
      if (!res.ok || json.status !== 200) { setState({ busy: false, error: "We couldn't find that postcode. Check it is a full, valid UK postcode." }); return; }
      const { district, county } = councilsForCodes(data.index, json.result.codes);
      const main = district ?? county;
      if (!main) { setState({ busy: false, error: "We found the area but could not match it to a council. Try searching by name instead." }); return; }
      setPicked(main);
      setQuery(main.name);
      setState({ busy: false, error: null });
    } catch {
      setState({ busy: false, error: "The postcode lookup is not working right now. Try searching by council name instead." });
    }
  }

  return (
    <section aria-labelledby="h-when" style={{ ...card, marginTop: 24 }}>
      <h2 id="h-when" style={cardTitle}>{title}</h2>
      <p style={para}>Search for your council, or look it up by postcode. Nothing you type is stored.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "16px 22px", marginTop: 16 }}>
        <form onSubmit={lookUp}>
          <label htmlFor="le-pc" style={{ display: "block", fontFamily: FONT_BODY, fontSize: 13, fontWeight: 700, color: COLORS.ink, marginBottom: 6 }}>Your postcode</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input id="le-pc" value={postcode} onChange={(e) => setPostcode(e.target.value)} placeholder="For example SW1A 1AA" autoComplete="postal-code" style={field} />
            <button type="submit" disabled={state.busy} className="ons-chip" style={{ fontFamily: FONT_BODY, fontSize: 14.5, fontWeight: 700, color: "#fff", background: solid(ACCENT), border: "none", borderRadius: 12, padding: "0 18px", cursor: "pointer", flexShrink: 0 }}>{state.busy ? "Looking…" : "Find"}</button>
          </div>
          {state.error && <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: readable("#B3382E"), marginTop: 8 }}>{state.error}</div>}
          <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: COLORS.inkSoft, marginTop: 7 }}>Looked up once with postcodes.io. Your postcode isn&apos;t stored.</div>
        </form>
        <div>
          <label htmlFor="le-name" style={{ display: "block", fontFamily: FONT_BODY, fontSize: 13, fontWeight: 700, color: COLORS.ink, marginBottom: 6 }}>Or a council name</label>
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: ink, display: "flex" }}><IconSearch size={16} /></span>
            <input id="le-name" type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPicked(null); }} placeholder="For example Hackney or Kent" autoComplete="off" style={{ ...field, paddingLeft: 38 }} />
          </div>
          {matches.length > 0 && (
            <ul style={{ listStyle: "none", margin: "6px 0 0", padding: 0, border: `1px solid ${COLORS.hairline}`, borderRadius: 12, overflow: "hidden", background: COLORS.paperCard }}>
              {matches.map((c) => (
                <li key={c.id} style={{ borderTop: `1px solid ${COLORS.hairline}` }}>
                  <button type="button" onClick={() => { setPicked(c); setQuery(c.name); }} style={{ display: "flex", justifyContent: "space-between", gap: 10, width: "100%", textAlign: "left", background: "none", border: "none", padding: "10px 14px", cursor: "pointer", fontFamily: FONT_BODY, fontSize: 14.5, color: COLORS.ink }}>
                    <strong>{c.name}</strong><span style={{ color: COLORS.inkSoft, fontSize: 12.5 }}>{nationOf(c.id)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {picked && <When council={picked} data={data} />}
    </section>
  );
}

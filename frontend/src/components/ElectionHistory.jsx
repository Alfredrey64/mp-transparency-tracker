import { useCallback, useEffect, useMemo, useState } from "react";
import { COLORS, FONT_BODY, FONT_DISPLAY, numeric, TEXT_WIDTH } from "../theme";
import { card, cardTitle, pillStyle } from "../lib/onsStyles";
import { scrollRegion } from "../lib/a11y";
import history from "../data/electionsHistory.json";
import LEADERS from "../data/electionLeaders.json";
import hexes2019 from "../data/seatHexes2019.json";
import hexes2024 from "../data/seatHexes.json";
import { REPLACED_SEAT_WINNERS } from "../lib/generalElection";
import { GROUPS, GROUP_ORDER, NO_MATCH, electionLabel, seatResults2024, shadeFor } from "../lib/electionHistory";
import { ELECTIONS, electionSpec, headline } from "../lib/electionSpecs";
import ShareButton from "./ShareButton";
import { GOVERNMENTS } from "../data/governments";
import { REGIONS } from "../lib/seatMap";
import ElectionMap from "./ElectionMap";
import Hemicycle from "./Hemicycle";
import Loading from "./Loading";
import SeatTimeline from "./SeatTimeline";
import SeatLookup from "./SeatLookup";
import CompareElections from "./CompareElections";
import { loadConstituencies } from "../lib/electionData";
import { Reveal, CountUp } from "./Motion";
import "../electionhistory.css";

// The past elections tab: pick any general election since 1945 to see the balance of seats and votes, the government that followed, and a map
// of who won where. Results are from Parliament's constituency data (see scripts/build-election-history.mjs).

// Left to right on the half-circle: from the left of politics to the right, then the rest.
const ORDER = ["g", "l", "p", "s", "d", "x", "n", "k", "c", "u"];

const para = { fontFamily: FONT_BODY, fontSize: 15, lineHeight: 1.65, color: COLORS.inkSoft, margin: "6px 0 0", maxWidth: TEXT_WIDTH };
const pctText = (v) => (v == null ? "n/a" : v > 0 && v < 0.5 ? "<1%" : `${Math.round(v)}%`);
const dateText = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const governmentFor = (id) => GOVERNMENTS.find((g) => g.elections.includes(id));

function Stack({ e, kind }) {
  const total = kind === "seats" ? e.seats : 100;
  const data = kind === "seats" ? e.seatsWon : e.voteShare;
  const parts = GROUP_ORDER.filter((k) => (data[k] ?? 0) > 0).map((k) => ({ k, v: data[k] }));
  const sum = parts.reduce((n, p) => n + p.v, 0);
  return (
    <div role="img" aria-label={`${kind === "seats" ? "Seats" : "Share of the vote"}: ${parts.map((p) => `${GROUPS[p.k].label} ${kind === "seats" ? p.v : `${Math.round(p.v)}%`}`).join(", ")}`} style={{ display: "flex", gap: 2, height: 22, borderRadius: 11, overflow: "hidden", background: COLORS.paper }}>
      {parts.map((p) => (
        <span key={p.k} title={`${GROUPS[p.k].label}: ${kind === "seats" ? p.v : `${p.v}%`}`} style={{ flex: `${p.v / (sum || total)} 1 0`, background: GROUPS[p.k].colour, minWidth: 2 }} />
      ))}
    </div>
  );
}

function ResultTable({ e, prev }) {
  const rows = GROUP_ORDER.filter((k) => (e.seatsWon[k] ?? 0) > 0 || (e.voteShare[k] ?? 0) >= 1);
  const change = (k) => (e.seatsWon[k] ?? 0) - (prev?.seatsWon[k] ?? 0);
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: FONT_BODY, fontSize: 14, marginTop: 14 }}>
      <caption style={{ position: "absolute", left: -9999 }}>Seats and share of the vote by party, {electionLabel(e)}</caption>
      <thead>
        <tr style={{ color: COLORS.inkSoft, textAlign: "right", fontSize: 12.5 }}>
          <th scope="col" style={{ textAlign: "left", fontWeight: 600, padding: "6px 0" }}>Party</th>
          <th scope="col" style={{ fontWeight: 600, padding: "6px 0" }}>Seats</th>
          <th scope="col" style={{ fontWeight: 600, padding: "6px 0 6px 14px" }}>Change</th>
          <th scope="col" style={{ fontWeight: 600, padding: "6px 0 6px 14px" }}>Votes</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((k) => (
          <tr key={k} style={{ borderTop: `1px solid ${COLORS.hairline}` }}>
            <th scope="row" style={{ textAlign: "left", fontWeight: 600, color: COLORS.ink, padding: "8px 0" }}>
              <span aria-hidden="true" style={{ display: "inline-block", width: 10, height: 10, borderRadius: "50%", background: GROUPS[k].colour, marginRight: 8 }} />
              {GROUPS[k].label}
              {LEADERS.elections[e.id]?.[k] && <LedBy people={LEADERS.elections[e.id][k]} colour={GROUPS[k].colour} />}
            </th>
            <td style={{ ...numeric, textAlign: "right", color: COLORS.ink, fontWeight: 700 }}>{e.seatsWon[k] ?? 0}</td>
            <td style={{ ...numeric, textAlign: "right", paddingLeft: 14, fontWeight: 600, color: change(k) > 0 ? "color-mix(in srgb, #14603A 60%, var(--c-ink))" : change(k) < 0 ? "color-mix(in srgb, #9E2F27 60%, var(--c-ink))" : COLORS.inkSoft }}>{prev ? (change(k) > 0 ? `+${change(k)}` : change(k) < 0 ? `−${Math.abs(change(k))}` : "0") : "n/a"}</td>
            <td style={{ ...numeric, textAlign: "right", color: COLORS.inkSoft, paddingLeft: 14 }}>{pctText(e.voteShare[k])}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Who led a party into this election: faces and names under the party's own. Nothing is shown where the source names nobody.
function LedBy({ people, colour }) {
  return (
    <span className="eh-led" style={{ "--gc": colour }}>
      <span aria-hidden="true" className="eh-faces">
        {people.map((p) => (p.photo
          ? <img key={p.page} src={p.photo} alt="" width="44" height="44" loading="lazy" decoding="async" />
          : <i key={p.page}>{p.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</i>))}
      </span>
      <span>led by {people.map((p) => p.name).join(" and ")}</span>
    </span>
  );
}

// Every election at a glance: one column for each, as tall as the Commons, split by how many seats each party won. Pick a column to open that
// election. The colours are the parties', so the swings between Labour and Conservative years are visible at once.
function ElectionStrip({ selected, onPick }) {
  return (
    <div {...scrollRegion("Elections, pick one")} role="group" aria-label="Choose an election" className="eh-strip">
      {ELECTIONS.map((x, i) => {
        const parts = GROUP_ORDER.filter((k) => (x.seatsWon[k] ?? 0) > 0);
        const month = x.id === "1974a" ? "Feb" : x.id === "1974b" ? "Oct" : null;
        return (
          <button
            key={x.id}
            type="button"
            aria-pressed={x.id === selected}
            aria-label={`${month ? `1974 ${month}` : electionLabel(x)}: ${x.majority ? `${GROUPS[x.leader].label} majority` : "no majority"}`}
            onClick={() => onPick(x.id)}
            className="eh-col ge-fadein"
            style={{ animationDelay: `${i * 28}ms`, "--gc": GROUPS[x.leader].colour }}
          >
            <span className="eh-pill">
              <span aria-hidden="true" className="eh-bar">
                {parts.map((k) => <span key={k} style={{ height: `${(x.seatsWon[k] / x.seats) * 100}%`, background: GROUPS[k].colour }} />)}
              </span>
              <span className="eh-year">{month ? "1974 " : x.id}{month && <small>{month}</small>}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}


export default function ElectionHistory({ electionId, onPick, seat = null }) {
  const e = ELECTIONS.find((x) => x.id === electionId) ?? ELECTIONS[ELECTIONS.length - 1];
  const is2024 = e.id === "2024";
  const [mode, setMode] = useState("winner");
  // The chosen seat belongs to the election it was chosen in, so changing election clears it without an effect.
  const [sel, setSel] = useState({ id: null, i: null });
  const picked = sel.id === e.id ? sel.i : null;
  const setPicked = (i) => setSel({ id: e.id, i });
  const [constituencies, setConstituencies] = useState(null);

  useEffect(() => {
    if (!is2024 || constituencies) return undefined;
    let alive = true;
    loadConstituencies().then((c) => alive && setConstituencies(c));
    return () => { alive = false; };
  }, [is2024, constituencies]);

  const hexes = is2024 ? hexes2024.hexes : hexes2019.hexes;
  const flat = !is2024;

  // What each hexagon shows for this election.
  const results = useMemo(() => {
    if (is2024) return constituencies ? seatResults2024(hexes2024.hexes, constituencies, REPLACED_SEAT_WINNERS) : null;
    const entry = history.maps[e.id];
    if (!entry) return null;
    return hexes2019.hexes.map((_, i) => (entry.w[i] === "." ? null : { group: entry.w[i], band: Number(entry.b[i]) }));
  }, [e.id, is2024, constituencies]);

  const paint = useCallback((i) => {
    const r = results?.[i];
    if (!r) return { fill: NO_MATCH, swatch: NO_MATCH, note: results ? "No seat of this name at this election" : "Loading" };
    const colour = GROUPS[r.group].colour;
    const fill = mode === "lead" ? shadeFor(colour, r.band) : colour;
    const leadText = r.lead != null ? ` · ${r.lead.toFixed(1)} point lead` : r.band != null && !is2024 ? ` · lead of ${r.band * 5} to ${r.band === 9 ? "50+" : r.band * 5 + 5} points` : "";
    return { fill, swatch: colour, note: `${GROUPS[r.group].label}${leadText}` };
  }, [results, mode, is2024]);

  const gov = governmentFor(e.id);
  const prev = ELECTIONS[ELECTIONS.findIndex((x) => x.id === e.id) - 1] ?? null;
  const leadColour = GROUPS[e.leader].colour;
  const coverage = !is2024 && results ? results.filter(Boolean).length : null;
  const present = results ? GROUP_ORDER.filter((k) => results.some((r) => r?.group === k)) : [];
  const parties = GROUP_ORDER.filter((k) => (e.seatsWon[k] ?? 0) > 0).map((k) => ({ key: k, colour: GROUPS[k].colour, count: e.seatsWon[k], name: GROUPS[k].short ?? GROUPS[k].label })).sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key));
  const pickedName = picked != null ? hexes[picked]?.[1] : null;
  const pickedResult = picked != null ? results?.[picked] : null;

  return (
    <div>
      <ElectionStrip selected={e.id} onPick={onPick} />

      <Reveal key={e.id} as="section" aria-labelledby="h-eh-result" style={{ ...card, marginTop: 8, boxShadow: `var(--shadow-1), inset 0 5px 0 ${leadColour}`, background: `color-mix(in srgb, ${leadColour} 6%, ${COLORS.paperCard})` }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "baseline" }}>
          <p style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft, margin: 0 }}>{dateText(e.date)}</p>
          <ShareButton filename={`${electionLabel(e)}-general-election`.toLowerCase().replace(/\s+/g, "-")} getSpec={() => electionSpec(e, window.location.href)} />
        </div>
        <h2 id="h-eh-result" style={{ ...cardTitle, fontSize: "clamp(22px, 4.2vw, 32px)", lineHeight: 1.2, marginTop: 4 }}>
          {electionLabel(e)}: {headline(e)}
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 10, marginTop: 16 }}>
          {[
            [e.leaderSeats, "", `${GROUPS[e.leader].label} seats`, leadColour, true],
            [Math.round(e.voteShare[e.leader] ?? 0), "%", `${GROUPS[e.leader].label} votes`, leadColour, false],
            [e.turnout, "%", "turnout", "#0E9AA7", false],
          ].map(([n, suffix, label, c, solid]) => (
            <div key={label} style={{ padding: "12px 15px", borderRadius: 15, background: solid ? c : COLORS.paper, border: solid ? "none" : `1px solid ${COLORS.hairline}`, borderLeft: solid ? "none" : `4px solid ${c}`, color: solid ? "#fff" : COLORS.ink }}>
              <div style={{ ...numeric, fontSize: "clamp(28px, 7vw, 40px)", fontWeight: 600, lineHeight: 1, letterSpacing: "-0.03em" }}><CountUp value={n} decimals={label === "turnout" ? 1 : 0} suffix={suffix} /></div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 13, marginTop: 5, color: solid ? "#fff" : COLORS.inkSoft }}>{label}</div>
            </div>
          ))}
        </div>
        <p style={para}>
          {e.majority
            ? `${GROUPS[e.leader].label} won ${e.leaderSeats} of the ${e.seats} seats, with ${Math.round(e.voteShare[e.leader] ?? 0)}% of the votes. ${e.needed} were needed for a majority.`
            : `${e.needed} of the ${e.seats} seats were needed for a majority. ${GROUPS[e.leader].label} won ${e.leaderSeats} (${Math.round(e.voteShare[e.leader] ?? 0)}% of the votes), ${e.shortBy} short.`}{" "}
          {e.moreVotesFewerSeats && `${GROUPS[e.moreVotesFewerSeats].label} won more votes (${Math.round(e.voteShare[e.moreVotesFewerSeats])}%) but fewer seats. `}
          {`Turnout was ${e.turnout}%.`}
        </p>
        <div style={{ marginTop: 16 }}>
          <Hemicycle replayKey={e.id} parties={parties} label={`The ${e.seats} seats after the ${electionLabel(e)} election: ${parties.map((p) => `${GROUPS[p.key].label} ${p.count}`).join(", ")}`} />
        </div>
        <div style={{ display: "grid", gap: 10, marginTop: 6 }}>
          <div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 12.5, fontWeight: 600, color: COLORS.inkSoft, marginBottom: 4 }}>Seats</div>
            <Stack e={e} kind="seats" />
          </div>
          <div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 12.5, fontWeight: 600, color: COLORS.inkSoft, marginBottom: 4 }}>Votes</div>
            <Stack e={e} kind="votes" />
          </div>
        </div>
        <ResultTable e={e} prev={prev} />
        {gov && (
          <p style={{ ...para, marginTop: 16 }}>
            Government that followed: <a href={`#/generalElection/governments/${gov.id}`} style={{ color: COLORS.ink, fontWeight: 700 }}>{gov.pm}</a>, {GROUPS[gov.party]?.label ?? "Conservative and Liberal Democrat coalition"}.
          </p>
        )}
        <p style={{ ...para, fontSize: 12.5, marginTop: 12 }}>
          Seats are as won on election day. Where the record lists the Speaker separately they are counted on their own, so some published tables are one seat different for the Speaker's party. Shares of the vote are rounded to whole numbers.
          {e.id === "1945" && " The 1945 figures are the published totals: the 1945 data lists two-member and university seats by votes, not winners, so there is no seat map."}
          {" "}Conservative includes allied parties (the Scottish Unionists and National Liberals, and the Ulster Unionists until 1970). Liberal Democrat includes the Liberals, the SDP and the Alliance. Sources: UK Parliament's constituency results for 1950 to 2019 and its 2024 results. Turnout and the 1945 and 1950 totals are the figures published by the House of Commons Library, as reported by UK Political Info and Wikipedia.
        </p>
      </Reveal>

      {e.id !== "1945" && (
        <Reveal as="section" aria-labelledby="h-eh-map" style={{ ...card, marginTop: 18 }}>
          <h2 id="h-eh-map" style={cardTitle}>Who won where</h2>
          <p style={para}>
            {is2024
              ? "One hexagon for each of the 650 seats, shaped so that every seat is the same size."
              : e.matchedSeats >= 650
                ? "One hexagon for each of the 650 seats on the boundaries used from 2010 to 2019, all the same size."
                : `One hexagon for each of today's seats on the 2010 map that kept its name from ${e.id === "1974a" ? "February 1974" : e.id === "1974b" ? "October 1974" : e.id}: ${coverage ?? e.matchedSeats} of 650. The grey ones had a different name or did not exist yet. Boundaries were redrawn many times, so a seat with the same name may cover a different area.`}
          </p>
          <div role="group" aria-label="What the map shows" style={{ display: "flex", gap: 8, margin: "14px 0", flexWrap: "wrap" }}>
            {[["winner", "Winner"], ["lead", "How big the lead was"]].map(([k, label]) => (
              <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)} style={pillStyle(mode === k)}>{label}</button>
            ))}
          </div>
          {results ? (
            <ElectionMap
              key={e.id}
              seats={hexes}
              flat={flat}
              paint={paint}
              selected={picked}
              onSelect={(i) => setPicked(i)}
              label={`Hexagon map of the seats at the ${electionLabel(e)} election, coloured by ${mode === "lead" ? "how big the winner's lead was" : "the winning party"}. Use the search box to look up a seat.`}
            />
          ) : <Loading />}
          <ul style={{ listStyle: "none", margin: "12px 0 0", padding: 0, display: "flex", gap: "6px 16px", flexWrap: "wrap", fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft }}>
            {present.map((k) => (
              <li key={k} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <span aria-hidden="true" style={{ width: 11, height: 11, borderRadius: 3, background: GROUPS[k].colour }} />
                {GROUPS[k].label}
              </li>
            ))}
            {coverage != null && coverage < 650 && (
              <li style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <span aria-hidden="true" style={{ width: 11, height: 11, borderRadius: 3, background: NO_MATCH, border: `1px solid ${COLORS.hairline}` }} />
                No seat of that name
              </li>
            )}
          </ul>
          {mode === "lead" && <p style={{ ...para, fontSize: 13, marginTop: 8 }}>Pale seats were close contests. Deep colour means the winner was well ahead: the colour deepens with each five points of lead, up to 45 or more.</p>}

          {pickedName && (
            <div aria-live="polite" style={{ marginTop: 18, paddingTop: 16, borderTop: `1px solid ${COLORS.hairline}` }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <h3 style={{ fontFamily: FONT_DISPLAY, fontSize: 22, margin: 0, color: COLORS.ink }}>{pickedName}</h3>
                <span style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft }}>{REGIONS[hexes[picked][4]] ?? ""}</span>
              </div>
              <p style={{ ...para, marginTop: 6 }}>
                {pickedResult
                  ? `${electionLabel(e)}: ${GROUPS[pickedResult.group].label}${pickedResult.lead != null ? `, ahead by ${pickedResult.lead.toFixed(1)} points${pickedResult.runnerUp ? ` of ${pickedResult.runnerUp === "Independent" ? "an independent" : pickedResult.runnerUp} in second place` : ""}` : ""}${pickedResult.byElection ? ". There has been a by-election here since" : ""}.`
                  : `No seat with this name at the ${electionLabel(e)} election.`}
              </p>
              <SeatTimeline key={pickedName} name={pickedName} />
            </div>
          )}
        </Reveal>
      )}

      <SeatLookup key={seat ?? ""} initial={seat} />
      <CompareElections />
    </div>
  );
}


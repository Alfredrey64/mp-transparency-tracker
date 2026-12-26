/** @jsxImportSource react */
import { useEffect, useRef, useState } from "react";
import Portrait from "../Portrait";
import { controlColourOf, majorityOf, nextElectionText, seatsByParty } from "../../lib/councils";
import { partyColourByName } from "../../lib/careerTimeline";
import "../../councilpanel.css";

// One council from the map of mayors: who runs it and how its seats are split, and the MPs whose Westminster seats cover it. The figures are the ones the Councils and
// constituency pages use, so they change when those are refreshed. They are fetched the first time a council is pressed, not with the page.
let loading;
const load = () => {
  loading ??= Promise.all([import("../../data/councilsIndex.json"), import("../../data/councilSeats.json"), import("../../data/constituencies.json")])
    .then(([c, s, k]) => ({ index: c.default.index, parties: c.default.parties, seats: s.default.councils, constituencies: k.default.constituencies }))
    .catch((err) => { loading = undefined; throw err; });
  return loading;
};
const keyOf = (name) => name.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
const titleOf = (name) => (name === "City of London" ? "The City of London" : name);

export default function CouncilPanel({ code, name, still, onClose }) {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let on = true;
    load().then((d) => { if (on) setData(d); }, () => { if (on) setFailed(true); });
    return () => { on = false; };
  }, [attempt]);

  // Bring it on to the screen once it has its full height: from its top if it is a tall one, otherwise moving no further than needed.
  const box = useRef(null);
  useEffect(() => {
    const el = box.current;
    if (data) el?.scrollIntoView?.({ behavior: still ? "auto" : "smooth", block: el.offsetHeight > window.innerHeight * 0.7 ? "start" : "nearest" });
  }, [data, still]);

  const council = data?.index.find((c) => c.id === code);
  const parties = council ? seatsByParty(council, data.parties).sort((a, b) => b.count - a.count) : [];
  const members = data ? (data.seats[code] ?? []).map((seat) => ({ seat: data.constituencies[keyOf(seat)]?.name ?? seat, mp: data.constituencies[keyOf(seat)]?.mp ?? null })) : [];
  const half = council ? majorityOf(council.total) : 0;

  return (
    <section ref={box} className="cpan" aria-label={`${name} council and MPs`} style={{ "--c": council ? controlColourOf(council.control_by_seats) : "var(--c-hairline)" }}>
      <header className="cpan-head">
        <h3>{titleOf(name)}</h3>
        <button type="button" className="cpan-close" onClick={onClose} aria-label={`Close ${name}`}>Close</button>
      </header>
      {!data ? (
        failed
          ? <p className="cpan-wait">We could not load this council just now. <button type="button" onClick={() => { setFailed(false); setAttempt((n) => n + 1); }}>Try again</button></p>
          : <p className="cpan-wait" aria-busy="true">Loading {name}…</p>
      ) : (
        <div className="cpan-body">
          <div className="cpan-run">
            {council ? (
              <>
                <p className="cpan-control"><span>Who runs it</span><b>{council.control}</b></p>
                <div className="cpan-bar" role="img" aria-label={`${council.total} councillors: ${parties.map((p) => `${p.short} ${p.count}`).join(", ")}. ${half} are needed for a majority.`}>
                  <span className="cpan-fill">{parties.map((p) => <i key={p.idx} style={{ "--p": p.colour, flexGrow: p.count }} />)}</span>
                  <span className="cpan-half" style={{ left: `${(half / council.total) * 100}%` }} />
                </div>
                <p className="cpan-need">{half} of {council.total} seats are needed for a majority</p>
                <ul className="cpan-parties">{parties.map((p) => <li key={p.idx} style={{ "--p": p.colour }}><i aria-hidden="true" />{p.short}<b>{p.count}</b></li>)}</ul>
                <p className="cpan-next">{nextElectionText(council)}</p>
                <a className="cpan-more" href={`#/councils/${council.id}`}>Wards, councillors and past results</a>
              </>
            ) : (
              <p className="cpan-wait">We hold no seat-by-seat figures for this council.</p>
            )}
          </div>
          <div className="cpan-mps">
            <p className="cpan-sub">{members.length === 1 ? "The MP whose seat covers it" : `The ${members.length} MPs whose seats cover it`}</p>
            <ul>
              {members.map(({ seat, mp }) => {
                const party = mp?.party ?? "";
                const colour = mp?.colour ? `#${mp.colour}` : partyColourByName(party);
                return (
                  <li key={seat}>
                    <a href={mp?.memberId ? `#/mp/${mp.memberId}` : `#/constituency/${encodeURIComponent(seat)}`} style={{ "--p": colour }}>
                      <Portrait name={mp?.name ?? seat} photo={mp?.memberId ? `/portraits/${mp.memberId}.webp` : null} colour={colour} size={72} />
                      <span><b>{mp?.name ?? "Seat vacant"}</b><small>{seat}</small>{party && <em>{party}</em>}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
            <p className="cpan-note">A seat can reach into a neighbouring council area, so an MP may appear under more than one.</p>
          </div>
        </div>
      )}
    </section>
  );
}

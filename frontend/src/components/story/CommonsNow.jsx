/** @jsxImportSource react */
import { useEffect, useState } from "react";
import Portrait from "../Portrait";
import { useDataFile } from "../../lib/useDataFile";
import { useGrow } from "../../lib/useGrow";
import { parliamentCalendar } from "../../lib/dataFiles";
import { explain, isOn, londonDay, nextSitting } from "../../lib/commonsNow";
import "../../commonsnow.css";

// "On now in the Commons": what the screens inside Parliament are saying, read every half minute while the house sits. When it does not, the last day it sat can be
// stepped through, clearly labelled as past. The capitals on the green screen are Parliament's own words; the explanation beside it is this site's.

const EVERY = 30e3;
const STEP = 3200;

function useScreens() {
  const [state, setState] = useState({ data: null, failed: false });
  useEffect(() => {
    let alive = true;
    let timer = null;
    const read = () => {
      fetch("/api/commons-now", { signal: AbortSignal.timeout(15000) })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((data) => {
          if (!data?.commons) throw new Error("not the screens");
          if (!alive) return;
          setState({ data, failed: false });
          // a sitting house is read again soon; a quiet one is left alone until the page is come back to
          if (isOn(data.commons)) timer = setTimeout(read, EVERY);
        })
        .catch(() => { if (alive) setState((s) => ({ ...s, failed: true })); });
    };
    const back = () => { if (!document.hidden) { clearTimeout(timer); read(); } };
    read();
    document.addEventListener("visibilitychange", back);
    return () => { alive = false; clearTimeout(timer); document.removeEventListener("visibilitychange", back); };
  }, []);
  return state;
}

const dayName = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const memberPhoto = (id) => `https://members-api.parliament.uk/api/Members/${id}/Thumbnail`;

export default function CommonsNow() {
  const { data, failed } = useScreens();
  const calendar = useDataFile(parliamentCalendar).data;
  const [picked, setPicked] = useState(null); // which of the past screens is showing
  const [playing, setPlaying] = useState(false);
  const live = data ? isOn(data.commons) : false;
  const past = !live ? data?.replay : null;
  const count = past?.screens.length ?? 0;

  useEffect(() => {
    if (!playing || !count) return undefined;
    const timer = setTimeout(() => {
      const next = (picked ?? -1) + 1;
      if (next >= count) setPlaying(false); else setPicked(next);
    }, picked === null ? 0 : STEP);
    return () => clearTimeout(timer);
  }, [playing, picked, count]);

  const shown = live ? data.commons : past && picked !== null ? past.screens[picked] : null;
  const what = explain(shown);
  const back = calendar ? nextSitting(calendar, londonDay()) : null;
  const tone = live ? "live" : shown ? "past" : "off";
  // the card eases to its new size once it knows what there is to show, so the drawing below never jumps
  const grow = useGrow(data ? past ? count : "plain" : failed ? "failed" : "waiting");

  return (
    <section ref={grow} className="onnow" data-tone={tone} aria-labelledby="onnow-title" style={{ "--cc": what?.colour ?? "#1F6E55" }}>
      <header>
        <h2 id="onnow-title">On now in the Commons</h2>
        <span className="onnow-chip">
          <i aria-hidden="true" />
          {!data ? (failed ? "Not available" : "Checking") : live ? "Sitting now" : shown ? "From an earlier day" : "Not sitting"}
        </span>
      </header>
      <div className="onnow-body">
        <div className="onnow-tv">
          <div className="onnow-screen" aria-live="polite">
            <div className="onnow-slide" key={shown?.id ?? tone}>
              {shown ? (
                <>
                  {shown.lines.map((line) => <p key={line}>{line}</p>)}
                  {shown.member && (
                    <div className="onnow-who">
                      <Portrait name={shown.member.name} photo={memberPhoto(shown.member.id)} colour="#2b6b52" size={56} />
                      <span><b>{shown.member.name}</b><small>speaking</small></span>
                    </div>
                  )}
                  {shown.division && <p className="onnow-division">Division</p>}
                </>
              ) : !data ? <p className="onnow-soft">{failed ? "The screens can’t be read just now" : "Reading the screens…"}</p>
                : <p className="onnow-soft">The House is not sitting</p>}
            </div>
            <span className="onnow-clock">{shown ? shown.time : ""}</span>
          </div>
        </div>
        <div className="onnow-say">
          {what ? (
            <div key={shown.id} className="onnow-what">
              <h3>{what.label}</h3>
              <p>{what.text}</p>
              {live && data.commons.notes.map((n) => <p key={n} className="onnow-note">{n}</p>)}
            </div>
          ) : (
            <div className="onnow-what">
              <h3>{!data ? (failed ? "Watch it directly" : "One moment") : back ? `MPs are due back on ${dayName(back)}` : "Nothing on the screens"}</h3>
              <p>{!data ? (failed ? "Parliament TV shows the chamber as it sits." : "Asking Parliament what its screens are showing.") : past ? `Meanwhile, step through ${dayName(past.day)}, the last day the screens showed business.` : "When the Commons sits, what it is doing appears here."}</p>
            </div>
          )}
          <a href="https://parliamentlive.tv/Commons" target="_blank" rel="noreferrer">{live ? "Watch it live" : "Parliament TV"}<span className="sr-only"> (opens in a new tab)</span></a>
        </div>
      </div>
      {past && (
        <div className="onnow-past">
          <div className="onnow-pasthead">
            <b>{dayName(past.day)}</b>
            <button type="button" aria-pressed={playing} onClick={() => { if (!playing) setPicked(null); setPlaying(!playing); }}>{playing ? "Stop" : "Play the day"}</button>
          </div>
          <ol>
            {past.screens.map((s, i) => (
              <li key={s.id}>
                <button type="button" aria-pressed={picked === i} data-done={picked !== null && i <= picked ? "1" : undefined} style={{ "--cc": explain(s).colour }} aria-label={`${s.time}, ${explain(s).label}`} onClick={() => { setPlaying(false); setPicked(i); }}>
                  <i aria-hidden="true" />
                  <b>{s.time}</b>
                  <span>{explain(s).label}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
      {/* room for the last sitting day's moments while the first read is on its way */}
      {!data && !failed && <div className="onnow-past" aria-hidden="true"><div className="onnow-pasthead" /><ol>{Array.from({ length: 8 }, (_, i) => <li key={i} className="onnow-wait" />)}</ol></div>}
      <p className="onnow-source">
        {data?.lords && (isOn(data.lords) ? `The Lords is sitting: ${data.lords.lines.join(" ").toLowerCase()}. ` : "The Lords is not sitting. ")}
        Read from Parliament’s own screen service{live ? " every half minute" : ""}.
      </p>
    </section>
  );
}

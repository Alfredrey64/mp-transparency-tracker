/** @jsxImportSource react */
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { MOMENTS, PARTS } from "../../data/watchingMoments";
import { lowData } from "../../lib/lowData";
import { useGlideHeight } from "../../lib/useGlideHeight";
import CommonsStage from "./CommonsStage";
import CommonsRecord from "./CommonsRecord";
import * as data from "../../data/watchingExamples";
import { recordFor } from "./realWords";
import "../../watching.css";

// The "broadcast" at the top of "Watching Parliament, decoded": the Chamber acts out one moment at a time, with a caption under it saying what you just heard and what it means.
// Nothing moves on by itself unless "Play the day" is pressed. Each moment plays once and holds, so there is time to read; anyone who has asked for calmer motion sees
// each moment already finished.

// The stage the open moment has reached. It starts again from the beginning whenever the moment changes or "Replay" is pressed, and waits until the picture is on screen.
function useBeat(moment, run, onScreen, calm) {
  const id = `${moment.key}:${run}`;
  const [at, setAt] = useState({ id, beat: 0 });
  useEffect(() => {
    if (calm || !onScreen) return undefined;
    const timers = moment.beats.slice(1).map((b, i) => setTimeout(() => setAt({ id, beat: i + 1 }), b.at * 1000));
    return () => timers.forEach(clearTimeout);
  }, [id, moment, onScreen, calm]);
  if (calm) return moment.beats.length - 1;
  return at.id === id ? at.beat : 0;
}

// A phone shows the middle of the picture, larger; a wider screen shows all of it.
const WIDE = { x: 0, w: 800 }, NARROW = { x: 90, w: 620 };
function useCrop() {
  const narrow = () => typeof window.matchMedia === "function" && window.matchMedia("(max-width: 600px)").matches;
  const [is, setIs] = useState(narrow);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return undefined;
    const m = window.matchMedia("(max-width: 600px)");
    const on = () => setIs(m.matches);
    m.addEventListener?.("change", on);
    return () => m.removeEventListener?.("change", on);
  }, []);
  return is ? NARROW : WIDE;
}

export default function CommonsPlayer() {
  const [at, setAt] = useState(0);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [real, setReal] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const tv = useRef(null);
  const calm = useReducedMotion() || lowData() || document.documentElement.hasAttribute("data-calm");
  const crop = useCrop();
  const moment = MOMENTS[at];
  const beat = useBeat(moment, run, onScreen, calm);
  // Real examples differ in length, so there the words change height: the box glides to it, and what is below moves rather than jumps.
  const glide = useGlideHeight(`${at}:${real}`, calm);

  useEffect(() => {
    const el = tv.current;
    if (!el || typeof IntersectionObserver === "undefined") { setOnScreen(true); return undefined; }
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !onScreen) return undefined;
    const t = setTimeout(() => {
      if (at === MOMENTS.length - 1) setPlaying(false);
      else setAt(at + 1);
    }, moment.hold * 1000);
    return () => clearTimeout(t);
  }, [playing, onScreen, at, moment, run]);

  const go = (i) => { setPlaying(false); setAt(Math.max(0, Math.min(MOMENTS.length - 1, i))); setRun((r) => r + 1); };
  // Chosen from the list, which sits under the picture on a narrow screen: bring the picture back into view.
  const pick = (i) => {
    go(i);
    const el = tv.current;
    if (!el || el.getBoundingClientRect().top >= 0) return;
    el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    // A smooth scroll aims at where the picture was when it began. Parts of the page above can be laid out, and the words below can change height, while it runs, so it can stop
    // short or be dropped. If the top of the picture is still above the screen once it should have arrived, go straight to it.
    setTimeout(() => { if (el.getBoundingClientRect().top < -8) el.scrollIntoView({ block: "start" }); }, 900);
  };
  const play = () => {
    if (playing) { setPlaying(false); return; }
    if (at === MOMENTS.length - 1) setAt(0);
    setRun((r) => r + 1);
    setPlaying(true);
  };
  const keys = (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(at + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(at - 1); }
  };

  return (
    <section className="wp" aria-label="A sitting day in the Commons, one moment at a time" data-calm={calm ? "1" : "0"} data-playing={playing ? "1" : undefined}>
      <div className="wp-tv" ref={tv}>
        <CommonsStage moment={moment} beat={beat} run={run} crop={crop} active={onScreen} calm={calm} record={real ? recordFor(moment.key, data) : undefined} />
        <div className="wp-bar" onKeyDown={keys}>
          <button type="button" onClick={() => go(at - 1)} disabled={at === 0}>Back</button>
          <button type="button" className="wp-play" onClick={play} aria-pressed={playing}>{playing ? "Pause" : "Play the day"}</button>
          <button type="button" onClick={() => go(at + 1)} disabled={at === MOMENTS.length - 1}>Next</button>
          <button type="button" onClick={() => go(at)}>Replay</button>
          <span className="wp-count">{at + 1} of {MOMENTS.length}</span>
          <span className="wp-progress" aria-hidden="true">{MOMENTS.map((m, i) => <i key={m.key} data-done={i < at ? "1" : undefined} data-now={i === at ? "1" : undefined} style={i === at && playing ? { "--hold": `${m.hold}s` } : undefined} />)}</span>
        </div>
        <div className="wp-mode" role="group" aria-label="Which words to show">
          <button type="button" aria-pressed={!real} onClick={() => { setReal(false); setRun((r) => r + 1); }}>The usual words</button>
          <button type="button" aria-pressed={real} onClick={() => { setReal(true); setRun((r) => r + 1); }}>Real, recent examples</button>
        </div>
        <div ref={glide} className="wp-captions" data-real={real ? "1" : undefined} aria-live={playing ? "off" : "polite"}>
          {MOMENTS.map((m, i) => (
            <div key={m.key} className="wp-caption" data-on={i === at ? "1" : undefined}>
              <p className="wp-heard">{m.heard}</p>
              {real ? <CommonsRecord record={recordFor(m.key, data)} /> : (
                <>
                  {m.who && <p className="wp-who">{m.who}</p>}
                  {m.means.map((p) => <p key={p} className="wp-means">{p}</p>)}
                </>
              )}
            </div>
          ))}
        </div>
      </div>
      <nav className="wp-order" aria-label="The running order of a sitting day" onKeyDown={keys}>
        <h2>What did you just see?</h2>
        {PARTS.map((part) => (
          <div key={part.key} className="wp-part">
            <h3>{part.title}</h3>
            <ul>
              {MOMENTS.map((m, i) => m.part === part.key && (
                <li key={m.key}><button type="button" aria-current={i === at ? "step" : undefined} onClick={() => pick(i)}>{m.label}</button></li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </section>
  );
}

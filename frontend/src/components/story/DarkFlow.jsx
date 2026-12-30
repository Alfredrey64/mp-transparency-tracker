/** @jsxImportSource react */
// Named people's money goes into one box and comes out the other side all one colour, so the party's entry can only say who the box is. A switch puts the real
// names on the same picture: the £435,000 given to the DUP in 2016, with nothing filled in that has not been made public.
import { useInView } from "../../lib/useInView";
import { useCalm } from "../../lib/useCalm";
import { useState } from "react";
import "./stage.css";
import "./darkflow.css";

const COLOURS = ["#4C8DF0", "#2FC394", "#F59A3A"];

const Person = ({ unknown }) => (
  <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
    <circle cx="16" cy="11" r="7" fill="#fff" /><path d="M3 31c0-9 5.800-12.500 13-12.500S29 22 29 31z" fill="#fff" />
    {unknown && <text x="16" y="15.500" textAnchor="middle" fontSize="12" fontWeight="900" fill="#4A2530">?</text>}
  </svg>
);

const EyeOff = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.600 5.200A10 10 0 0 1 12 5c5 0 8.500 4 10 7a17 17 0 0 1-2.600 3.600M6.600 6.700C4.400 8.200 2.900 10.400 2 12c1.500 3 5 7 10 7a9.600 9.600 0 0 0 4.400-1.100" /></svg>
);

// Coins running along a track. Three sit on it at once, spaced by their delays.
const Track = ({ grey, colour }) => (
  <span className="dk-track" aria-hidden="true" style={{ "--c": grey ? "#C9D0E0" : colour }}>
    {[0, 1, 2].map((k) => <i key={k} style={{ "--k": k }}>£</i>)}
  </span>
);

// The coins inside the box, which go in as three colours and lose them.
const SWIRL = Array.from({ length: 9 }, (_, n) => ({ x: 18 + ((n * 37) % 68), y: 20 + ((n * 53) % 56), c: COLOURS[n % 3], d: -(n * 0.62) }));

export default function DarkFlow() {
  const calm = useCalm();
  const [watch, seen] = useInView(0.25);
  const [real, setReal] = useState(false);
  return (
    <figure ref={watch} className="dg dg-frame dk" data-go={seen && !calm ? "1" : "0"} data-real={real ? "1" : "0"}>
      <div className="dg-tabs" role="group" aria-label="Show how it works, or a real case">
        <button type="button" aria-pressed={!real} onClick={() => setReal(false)}>How it works</button>
        <button type="button" aria-pressed={real} onClick={() => setReal(true)}>The DUP case, 2016</button>
      </div>
      <div className="dk-flow" key={real ? "real" : "how"}>
        <p className="dk-head" data-col="1"><i>1</i>{real ? "Where it came from" : "People give"}</p>
        <p className="dk-head" data-col="2"><i>2</i>{real ? "Who handed it over" : "The money is pooled"}</p>
        <p className="dk-head" data-col="3"><i>3</i>{real ? "What the public was told" : "The party declares it"}</p>

        <ul className="dk-givers">
          {real ? (
            // the file there would be on whoever paid, with every line of it blacked out
            <li className="dk-secret">
              <span className="dk-mystery" aria-hidden="true"><Person unknown /></span>
              <b>The original source</b>
              <span className="dk-file" aria-hidden="true">
                {["Name", "Based in", "Gave how much"].map((field, k) => <span key={field}><span>{field}</span><i style={{ "--k": k }} /></span>)}
              </span>
              <em><EyeOff />Never disclosed</em>
            </li>
          ) : [["Donor A", "Not named"], ["Donor B", "Not named"], ["Donor C", "Not named"]].map(([who, note], k) => (
            <li key={who} style={{ "--c": COLOURS[k] }}>
              <span className="dk-face"><Person /></span>
              <span><b>{who}</b><em><EyeOff />{note}</em></span>
            </li>
          ))}
        </ul>

        <div className="dk-tracks" data-side="in">{(real ? [1] : [0, 1, 2]).map((k) => <Track key={k} colour={real ? "#E58AA6" : COLOURS[k]} />)}</div>

        <div className="dk-box">
          <span className="dk-lid" aria-hidden="true" />
          <span className="dk-swirl" aria-hidden="true">
            {SWIRL.map((s, n) => <i key={n} style={{ left: `${s.x}%`, top: `${s.y}%`, "--c": s.c, animationDelay: `${s.d}s` }}><b>£</b></i>)}
          </span>
          <p>
            <b>{real ? "Constitutional Research Council" : "An unincorporated association"}</b>
            <span>{real ? "A group chaired by Richard Cook" : "A club or group with no duty to say who is behind it"}</span>
          </p>
        </div>

        <div className="dk-tracks" data-side="out"><Track grey /></div>

        <div className="dk-sheet">
          <p className="dk-sheet-head">{real ? "Democratic Unionist Party" : "The party"}</p>
          <span className="dk-rule" aria-hidden="true" /><span className="dk-rule" aria-hidden="true" />
          <p className="dk-entry">
            <span>Donor</span>
            <b>{real ? "Constitutional Research Council" : "The association"}</b>
            {real && <strong>£435,000</strong>}
          </p>
          <span className="dk-stamp" aria-hidden="true">Declared</span>
        </div>

        <p className="dk-under" data-k="hidden"><EyeOff /><span>{real ? "Richard Cook has refused to say where the money came from" : "Hidden: who really paid"}</span></p>
        <p className="dk-under" data-k="seen">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12c1.500-3 5-7 10-7s8.500 4 10 7c-1.500 3-5 7-10 7S3.500 15 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
          <span>{real ? "The public learned a group's name, not a person's" : "The public sees only the group's name"}</span>
        </p>
      </div>
      <figcaption aria-live="polite">{real
        ? "Around £425,000 of the gift was spent on the Vote Leave campaign in England, including a four-page advert in the Metro newspaper."
        : "Three people's money goes in. What comes out carries one name: the association's."}</figcaption>
    </figure>
  );
}

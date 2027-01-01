/** @jsxImportSource react */
import { lazy, Suspense, useRef, useState } from "react";
import { careerStrips } from "../lib/careerGlance";
import { careerPath, climb, contests, contestsFor } from "../lib/careerClimb";
import { ms, partyColourByName } from "../lib/careerTimeline";
import { useBenchmarks } from "../lib/useBenchmarks";
import { useOpenPanel } from "../lib/useOpenPanel";
import CareerPath, { Entries } from "./CareerPath";
import SlidePanel from "./SlidePanel";
import "../career.css";

// What the boxes say, and the records they read, are fetched when first pressed.
const RolePopup = lazy(() => import("./RolePopup"));
const ElectionPopup = lazy(() => import("./ElectionPopup"));

const factId = (key) => `cg-fact-${key}`;
const same = () => true;
const AS = { whip: "a whip", junior: "a junior post", state: "Minister of State", cabinet: "Cabinet level", leader: "party leader" };
// a party post needs no "in their party": the only one on the ladder is leader
const IN = { gov: " in government", opp: " in opposition" };

// the headline, in words: the highest they have been, and where they are today
function headline(ladder) {
  const top = ladder.steps[ladder.top];
  if (ladder.top === 0) return { say: "A backbencher throughout", sub: "No government or shadow post on record." };
  const best = top.items.find((e) => e.current) ?? top.items[0];
  const say = best.current ? `Now ${AS[top.key]}${IN[best.side] ?? ""}` : `Highest so far: ${AS[top.key]}${IN[best.side] ?? ""}`;
  const sub = ladder.now ? `${ladder.now === best ? "" : "Today: "}${ladder.now.title}, since ${ladder.now.when.replace(/ to now$/, "")}.` : `Last held in ${best.when.split(" to ").pop()}. A backbencher since.`;
  return { say, sub };
}

// Four answers in one row, each drawn the same way: the question, the figure, a line about it and a small picture.
function Facts({ facts, onPick }) {
  const { openKey, closingKey, from, toggle, dropClosing } = useOpenPanel({ idFor: factId, sameRow: same, reveal: true });
  return (
    <div className="cg-facts">
      <ul>
        {facts.map((f) => (
          <li key={f.key} style={{ "--tc": f.colour }}>
            <button type="button" disabled={!f.items.length} aria-expanded={f.items.length ? openKey === f.key : undefined} aria-controls={f.items.length ? factId(f.key) : undefined} onClick={() => toggle(f.key)}>
              <span className="cg-ask">{f.ask}{f.items.length > 0 && <i className="cg-chev" aria-hidden="true" />}</span>
              <b data-long={f.value.length > 8 ? "1" : undefined}>{f.value}</b>
              <span className="cg-sub">{f.sub}</span>
              <span className="cg-art" aria-hidden="true">{f.art}</span>
            </button>
          </li>
        ))}
      </ul>
      {facts.map((f) => (openKey === f.key || closingKey === f.key) && (
        <SlidePanel key={f.key} id={factId(f.key)} aria-label={`${f.ask}: the entries`} open={openKey === f.key} from={openKey === f.key ? from : 0} onGone={dropClosing}>
          <div className="cg-panel" style={{ "--tc": f.colour }}><h4>{f.heading ?? f.ask}</h4><Entries items={f.items} onPick={onPick} /></div>
        </SlidePanel>
      ))}
    </div>
  );
}

// "Career so far" on the Career tab: the headline in words, the career drawn as rank against time, then four facts. Everything opens to the dated entries behind it.
// `lede` is the sentences the pictures cannot say (the seats, and any time in the Lords). `compare` is whether it is fair to set the years against other MPs'.
export default function CareerGlance({ summary, detail, person, now, lede = [], compare }) {
  const bench = useBenchmarks();
  const all = compare ? bench?.distributions?.years : null;
  const { commons, lords, elections, committees, party } = careerStrips(summary, detail, now);
  const ladder = climb(detail, now);
  const path = careerPath(detail, now);
  const { say, sub } = headline(ladder);
  const [picked, setPicked] = useState(null);
  const opener = useRef(null);
  // a pressed tick brings its own vote; a seat brings the votes that filled it; anything else says what it was
  const pick = (item, el) => {
    opener.current = el;
    const all = item.seat || item.lost ? contests(detail) : [];
    if (item.votes) return setPicked(item);
    if (item.lost) return setPicked({ title: item.lost.name, votes: all.filter((v) => !v.won && v.seat === item.lost.name && v.at === ms(item.lost.date)) });
    if (!item.seat) return setPicked({ event: item.event });
    const { name, start, end } = item.seat;
    const votes = contestsFor(all, item.seat);
    return setPicked(votes.length ? { title: name, votes } : { event: { kind: "seat", title: `MP for ${name}`, start, end } });
  };
  const shut = () => setPicked(null);

  const facts = [];
  if (commons) {
    const typical = all?.length ? Math.floor(all[Math.floor(all.length / 2)]) : null;
    const below = all?.length ? Math.round((all.filter((n) => Math.floor(n) < commons.value).length / all.length) * 100) : null;
    const value = commons.head.replace(/ in the Commons$/, "");
    facts.push({
      key: "time", ask: "Time as an MP", colour: "#6B55D6", value, items: [...commons.items, ...(lords?.items ?? [])],
      sub: all?.length ? (commons.value > typical ? `Longer than ${below}% of MPs sitting now` : `The typical MP has served ${typical} years`) : commons.line,
      art: all?.length ? <span className="cg-meter"><i style={{ width: `${Math.max(4, below)}%` }} /></span> : <span className="cg-meter"><i style={{ width: "100%" }} /></span>,
    });
  }
  if (elections) {
    const { medals } = elections;
    const won = medals.filter((m) => m.won).length;
    facts.push({
      key: "elections", ask: "Elections", colour: "#1F9D55", value: `${won} of ${medals.length}`, items: elections.items,
      sub: won === medals.length ? "Won every time they stood" : `Won, with ${medals.length - won} lost`,
      art: <span className="cg-seg">{medals.slice(-16).map((m, i) => <i key={i} data-on={m.won ? "1" : "0"} />)}</span>,
    });
  }
  const sitting = committees.tags.filter((t) => t.current);
  facts.push({
    key: "committees", ask: "Committees now", heading: "Every committee, current ones first", colour: "#0E8C9A", value: String(summary.committeesNow), items: committees.items,
    sub: sitting.length ? `${sitting[0].name}${sitting.length > 1 ? ` and ${sitting.length - 1} more` : ""}` : committees.items.length ? "None at the moment" : "None on record",
    art: <span className="cg-seg">{(committees.tags.length ? committees.tags.slice(0, 16) : [{}]).map((t, i) => <i key={i} data-on={t.current ? "1" : "0"} />)}</span>,
  });
  if (party) {
    facts.push({
      key: "party", ask: "Party", colour: partyColourByName(party.name), value: party.name, items: party.items,
      sub: summary.partyChanges ? party.line : "The whole time",
      art: <span className="cg-ribbon">{party.segments.map((s, i) => <i key={i} style={{ flexGrow: s.weight, background: partyColourByName(s.name) }} title={`${s.name}, ${s.from} to ${s.to}`} />)}</span>,
    });
  }

  return (
    <section className="cg" aria-labelledby="cg-title">
      <div className="cg-head">
        <h2 id="cg-title">Career so far</h2>
        {lede.map((line) => <p key={line}>{line}</p>)}
      </div>
      <div className="cg-card">
        <div className="cg-say">
          <h3>{say}</h3>
          <p>{sub}</p>
        </div>
        {path && <CareerPath path={path} ladder={ladder} person={person} parties={detail.p} onPick={pick} />}
        <Facts facts={facts} onPick={pick} />
      </div>
      {picked && (
        <Suspense fallback={null}>
          {picked.event
            ? <RolePopup event={picked.event} person={person.name} now={now} onClose={shut} returnFocusRef={opener} />
            : <ElectionPopup title={picked.title} votes={picked.votes} parties={detail.p} person={person.name} memberId={person.parliament_member_id} photo={person.thumbnail_url} onClose={shut} returnFocusRef={opener} />}
        </Suspense>
      )}
    </section>
  );
}

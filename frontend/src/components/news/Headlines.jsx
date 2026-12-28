/** @jsxImportSource react */
import { useMemo, useState } from "react";
import Loading from "../Loading";
import { SOURCES } from "../../lib/newsFeeds";
import { sectorOf, sectorsIn, NO_SECTOR } from "../../lib/sectors";
import { Byline, Out, OutletMark, People, Stance } from "./bits";
import { arrange, LEAD_OUTLET, OWN, OWN_FLAGGED } from "../../lib/newsPick";
import { STANCE } from "../../lib/newsStance";
import Desks from "./Desks";
import GetToKnow from "./GetToKnow";
import { ago, GROUPS, NAMES, SHORT } from "./words";
import { useGrow } from "../../lib/useGrow";

// The headlines: the stories carried in the most places set out large, then everything else by subject or newest first. An outlet's logo can be pressed to read only that outlet.

// A headline whose words name no subject is just general politics here: "Not sorted" suits a register, and reads as unfinished on a front page.
const named = (s) => (s.key === NO_SECTOR.key ? { ...s, label: "General politics" } : s);
const titleOf = (s) => ({ title: s.items.map((i) => i.title).join(". ") });
const weight = (s) => s.outlets + (s.items.some((i) => i.source === LEAD_OUTLET) ? 2 : 0);

// Every outlet read, as its logo: the ones running the story in colour, the rest faded.
function Coverage({ story, answered }) {
  const running = new Set(story.items.map((i) => i.source));
  return (
    <div className="nw-cover">
      <span aria-hidden="true">{answered.map((k) => <i key={k} data-on={running.has(k) ? "1" : undefined}><OutletMark source={k} size={22} /></i>)}</span>
      <b>{story.outlets} of {answered.length} outlets</b>
    </div>
  );
}

function BigStory({ story, answered, people, lead }) {
  const [first, ...rest] = story.items;
  const [all, setAll] = useState(false);
  const shown = all ? rest : rest.slice(0, lead ? 4 : 3);
  const faces = people(story.items.map((i) => i.title).join(" . "), 3);
  return (
    <article className="nw-story" data-lead={lead ? "1" : undefined} style={{ "--sc": story.sector.colour }}>
      <div className="nw-top">
        <p className="nw-meta"><span className="nw-tag">{story.sector.label}</span><span>{ago(story.at)}</span></p>
        <h3><Out href={first.link}>{first.title}</Out></h3>
        <p className="nw-by"><OutletMark source={first.source} size={34} /><Byline source={first.source} /></p>
        <People people={faces} size={lead ? 56 : 40} />
        <Coverage story={story} answered={answered} />
      </div>
      <div className="nw-others">
        <h4>How others put it</h4>
        <ul>
          {shown.map((i) => <li key={i.link}><OutletMark source={i.source} size={30} /><span><Byline source={i.source} /><Out href={i.link}>{i.title}</Out></span></li>)}
        </ul>
        {rest.length > shown.length && <button type="button" className="nw-more" onClick={() => setAll(true)}>Show {rest.length - shown.length} more</button>}
      </div>
    </article>
  );
}

function Card({ story, people, only }) {
  const item = only ? story.items.find((i) => i.source === only) : story.items[0];
  const also = story.items.filter((i) => i !== item);
  return (
    <li style={{ "--sc": story.sector.colour }}>
      <div className="nw-src"><OutletMark source={item.source} size={30} /><span><b>{NAMES[item.source]}</b><small>{ago(item.at)}</small><Stance source={item.source} /></span><People people={people(item.title, 2)} size={44} names={false} /></div>
      <Out href={item.link} className="nw-title">{item.title}</Out>
      <p className="nw-foot">
        <span className="nw-tag">{story.sector.label}</span>
        {also.length > 0 && <span className="nw-also"><span aria-hidden="true">{also.slice(0, 5).map((i) => <OutletMark key={i.source} source={i.source} size={18} />)}</span><small>also in {also.length}<span className="nw-sr">: {also.map((i) => NAMES[i.source]).join(", ")}</span></small></span>}
      </p>
    </li>
  );
}

// a picture for each kind of outlet, on its banner
const GROUP_ICONS = {
  broadcast: "M4 9h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1ZM8 3l4 5 4-5",
  papers: "M4 4h13v15a1.500 1.500 0 0 0 3 0V9h-3M4 4v14a2 2 0 0 0 2 2h12M8 8h5M8 12h5M8 16h5",
  specialist: "M10.500 18a7.500 7.500 0 1 0 0-15 7.500 7.500 0 0 0 0 15ZM16 16l5 5M7.500 10.500l2.200 2.200 3.800-4.200",
  party: "M3 10v4h3l8 5V5l-8 5H3ZM18 9a4.500 4.500 0 0 1 0 6M7 14l1.500 6h3",
};
const GroupIcon = ({ name }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={GROUP_ICONS[name]} /></svg>
);

export default function Headlines({ news, people }) {
  const [subject, setSubject] = useState("all");
  const [outlet, setOutlet] = useState(null);
  const [count, setCount] = useState(18);
  const [order, setOrder] = useState("subject");
  const all = useMemo(() => arrange(news.data?.stories ?? []).map((s) => ({ ...s, sector: named(sectorOf(titleOf(s))) })), [news.data]);
  // one outlet read on its own shows everything it sent; together, each has its share
  const stories = useMemo(() => all.filter((s) => (outlet ? s.items.some((i) => i.source === outlet) : !s.spare)), [all, outlet]);
  const subjects = useMemo(() => sectorsIn(stories.map(titleOf)).map(named), [stories]);

  const viewGrow = useGrow(outlet, { fade: true });
  const listGrow = useGrow(count);
  if (!news.data && !news.failed) return <div className="nw-wait"><Loading compact /></div>;
  if (!news.data) {
    return (
      <div className="nw-empty">
        <h2>The headlines can’t be loaded just now</h2>
        <p>Try again in a minute, or go straight to the outlets:</p>
        <ul>{SOURCES.map((s) => <li key={s.key}><OutletMark source={s.key} size={20} /><Out href={s.home}>{s.name}</Out></li>)}</ul>
        <button type="button" className="nw-btn" aria-busy={news.busy || undefined} onClick={news.again}>{news.busy ? "Trying again…" : "Try again"}</button>
      </div>
    );
  }

  const answered = news.data.answered;
  const shown = stories.filter((s) => subject === "all" || s.sector.key === subject);
  // widest carried first, and a story the BBC is carrying counts for more
  const big = outlet ? [] : shown.filter((s) => s.outlets > 1).sort((a, b) => weight(b) - weight(a)).slice(0, 3);
  const rest = shown.filter((s) => !big.includes(s)).sort((a, b) => b.at - a.at);
  const pick = (next) => { setOutlet(next); setCount(18); };
  return (
    <>
      <div className="nw-rail">
        <p className="nw-status">
          {news.failed
            ? <><b>The live read failed just now.</b> These are the headlines read {ago(news.data.at)}. </>
            : <>Read from {answered.length} of {SOURCES.length} outlets {ago(news.data.at)}. Press a logo to read just that one and get to know it. A dashed logo has posted nothing in the last two days. </>}
          <button type="button" className="nw-link" aria-busy={news.busy || undefined} onClick={news.again}>{news.busy ? "Checking…" : "Check again"}</button>
        </p>
        <div className="nw-outlets" role="group" aria-label="Read one outlet">
          {GROUPS.map((g) => (
            <div key={g.key} className="nw-group" data-group={g.key} style={{ "--gc": g.colour }} role="group" aria-label={g.label}>
              <p>
                <i aria-hidden="true"><GroupIcon name={g.key} /></i>
                <span><b>{g.label}</b><small>{g.note}</small></span>
                <em>{g.keys.length} <span className="sr-only">outlets</span></em>
              </p>
              {/* every outlet, so each one can be got to know, including one with nothing new just now */}
              <div>
                {g.keys.map((k) => {
                  const label = answered.includes(k) ? NAMES[k] : `${NAMES[k]}, nothing in the last two days`;
                  return <button key={k} type="button" data-quiet={answered.includes(k) ? undefined : "1"} aria-pressed={outlet === k} aria-label={label} title={label} onClick={() => pick(outlet === k ? null : k)}><OutletMark source={k} size={34} /><span aria-hidden="true">{SHORT[k]}</span></button>;
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div ref={viewGrow} style={{ display: "flow-root" }}>
      <div className="nw-subjects" role="group" aria-label="Show headlines about">
        <button type="button" aria-pressed={subject === "all"} onClick={() => { setSubject("all"); setCount(18); }}>Everything <b>{stories.length}</b></button>
        {subjects.map((s) => <button key={s.key} type="button" aria-pressed={subject === s.key} style={{ "--sc": s.colour }} onClick={() => { setSubject(s.key); setCount(18); }}><i aria-hidden="true" />{s.label} <b>{s.n}</b></button>)}
      </div>

      {big.length > 0 && (
        <>
          <h2 className="nw-h">Running in the most places</h2>
          <div className="nw-big">
            <BigStory key={big[0].items[0].link} story={big[0]} answered={answered} people={people.about} lead />
            {big.length > 1 && <div className="nw-pair" data-n={big.length - 1}>{big.slice(1).map((s) => <BigStory key={s.items[0].link} story={s} answered={answered} people={people.about} />)}</div>}
          </div>
        </>
      )}

      <div className="nw-restbar">
        <h2 className="nw-h">{outlet ? (rest.length ? `${NAMES[outlet]}, newest first` : NAMES[outlet]) : big.length ? "Everything else" : "The headlines"}</h2>
        {!outlet && (
          <div className="nw-switch nw-order" role="group" aria-label="Arrange the headlines">
            <button type="button" aria-pressed={order === "subject"} onClick={() => setOrder("subject")}>By subject</button>
            <button type="button" aria-pressed={order === "new"} onClick={() => setOrder("new")}>Newest first</button>
          </div>
        )}
      </div>
      {outlet && <p className="nw-intro"><button type="button" className="nw-link" onClick={() => pick(null)}>Back to every outlet</button></p>}
      {outlet && <GetToKnow source={outlet} />}
      {rest.length === 0 && (outlet && !answered.includes(outlet)
        ? <p className="nw-intro">Nothing from {NAMES[outlet]} in the last two days, or its feed could not be read just now. <Out href={SOURCES.find((s) => s.key === outlet).home}>Go to its own site</Out></p>
        : <p className="nw-intro">No headlines on that subject here.</p>)}
      {!outlet && order === "subject" ? <Desks stories={rest} people={people.about} /> : (
        <>
          <div ref={listGrow} style={{ display: "flow-root" }}>
            <ul className="nw-list nw-cards">
              {rest.slice(0, count).map((s) => <Card key={s.items[0].link} story={s} people={people.about} only={outlet} />)}
            </ul>
          </div>
          {rest.length > count && <button type="button" className="nw-btn" onClick={() => setCount((n) => n + 18)}>Show more headlines</button>}
        </>
      )}
      <details className="nw-where">
        <summary>Where each outlet stands, and how headlines are chosen</summary>
        <p>BBC News fronts a story whenever it is carrying it. So that no single feed fills the page, each other outlet adds at most {OWN} stories that nobody else has, and an outlet flagged as leaning adds {OWN_FLAGGED}. Press an outlet’s logo to read all it has sent. Some outlets publish one feed for everything, so from those only headlines that mention UK politics are kept.</p>
        <p>Newspapers are free to take sides. Broadcasters are not: the law requires them to be duly impartial. A label is about the outlet as a whole, not about any one headline.</p>
        <ul>
          {SOURCES.map((s) => (
            <li key={s.key}>
              <OutletMark source={s.key} size={26} />
              <div><b>{s.name}</b><Stance source={s.key} /><p>{STANCE[s.key].note}</p>
                {STANCE[s.key].sources.map((from) => <Out key={from.url} href={from.url} className="nw-from">{from.name}</Out>)}
              </div>
            </li>
          ))}
        </ul>
      </details>
      <p className="nw-note">Each headline is the outlet’s own wording, shown as published and not checked by this site. A story carried by more outlets is more widely covered, not more true or more important. Stories are matched by the words in their headlines, so two can occasionally be joined or kept apart by mistake. A face means the headline names that MP. Logos belong to the outlets.</p>
      </div>
    </>
  );
}

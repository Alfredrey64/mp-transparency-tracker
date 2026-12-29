/** @jsxImportSource react */
import { useMemo, useState } from "react";
import Loading from "../Loading";
import { arrange } from "../../lib/newsPick";
import { CAMPS, campOf, comparable, compareWords, onlyPhrases, sameHeadlines } from "../../lib/headlineWords";
import { OutletMark, Out, Stance } from "./bits";
import { NAMES, ago } from "./words";
import { useGrow } from "../../lib/useGrow";
import "./compare.css";

// "Same story, compared": pick a story that several outlets are carrying and read their headlines one by one, each with the words no other headline used.
// Nothing is interpreted: it counts words. Outlets that printed the same headline, word for word, share a card.

const BADGE = { broadcast: "Broadcaster: must be impartial", lab: "Backed Labour in 2024", con: "Backed the Conservatives in 2024", sided: "Openly on a side", other: "No party backed or recorded" };
const order = (source) => CAMPS.findIndex((c) => c.key === campOf(source));

// one event on the left, the headlines it turns into on the right
function Fork() {
  return (
    <svg className="hc-fork" viewBox="0 0 250 120" aria-hidden="true" focusable="false">
      {[22, 60, 98].map((y, i) => <path key={y} className="hc-wire" style={{ "--i": i }} d={`M62 60C96 60 92 ${y} 122 ${y}`} pathLength="1" />)}
      <circle className="hc-halo" cx="40" cy="60" r="26" />
      <circle cx="40" cy="60" r="22" fill="#fff" />
      <path d="M40 46l4 9.500 10 .8-7.600 6.600 2.300 9.800L40 67.500l-8.700 5.200 2.300-9.800L26 56.300l10-.8z" fill="#1F8A70" />
      {[22, 60, 98].map((y, i) => (
        <g key={y} className="hc-slip" style={{ "--i": i }}>
          <rect x="122" y={y - 15} width="120" height="30" rx="8" fill="#fff" />
          <rect x="132" y={y - 7} width="98" height="5" rx="2.500" fill="#c9d4e6" />
          <rect x="132" y={y + 3} width="66" height="5" rx="2.500" fill="#c9d4e6" />
          <rect className="hc-swipe" x={[180, 132, 206][i]} y={i === 1 ? y + 1 : y - 9} width={[36, 30, 24][i]} height="9" rx="3" fill="#ffc53d" />
        </g>
      ))}
    </svg>
  );
}

function Card({ card, n }) {
  const [first] = card;
  const camp = CAMPS[order(first.source)];
  const same = card.length > 1;
  const only = same ? [] : onlyPhrases(first.parts);
  return (
    <li style={{ "--i": n, "--cc": camp.colour }} data-same={same ? "1" : undefined}>
      {same && <p className="hc-same">{card.length} outlets printed this word for word</p>}
      <ul className="hc-who">
        {card.map((i) => (
          <li key={i.source}>
            <OutletMark source={i.source} size={38} />
            <span><b>{NAMES[i.source]}</b><small>{BADGE[campOf(i.source)]}</small>{i.source === "gbnews" && <Stance source={i.source} />}</span>
          </li>
        ))}
      </ul>
      <Out className="hc-line" href={first.link}>{first.parts.map((p, i) => (p.kind === "only" && !same ? <mark key={i} data-kind="only">{p.text}</mark> : p.text))}</Out>
      <div className="hc-only">
        {same ? <span className="hc-none">Often the sign of shared news-agency copy.</span>
          : only.length ? <><b>Only here:</b>{only.map((w) => <span key={w}>{w}</span>)}</>
            : <span className="hc-none">No words that the others did not also use.</span>}
      </div>
      <p className="hc-read">{same ? <>Read it at {card.map((i) => <Out key={i.link} href={i.link}>{NAMES[i.source]}</Out>)}</> : <>Press the headline to read the article</>}</p>
    </li>
  );
}

export default function Compare({ news }) {
  const stories = useMemo(() => comparable(arrange(news.data?.stories ?? [])), [news.data]);
  const [at, setAt] = useState(null); // the link of the chosen story's first headline, which survives a fresh read
  const [every, setEvery] = useState(false); // on a narrow screen the list of stories starts short
  const story = stories.find((s) => s.items[0].link === at) ?? stories[0];
  const got = useMemo(() => (story ? compareWords(story.items) : null), [story]);
  const grow = useGrow(story?.items[0].link, { fade: true });

  if (!news.data && !news.failed) return <div className="nw-wait"><Loading compact /></div>;
  if (!story) {
    return (
      <div className="nw-empty">
        <h2>{news.data ? "No story is widely enough covered to compare just now" : "The headlines can’t be loaded just now"}</h2>
        <p>A story appears here once two or more outlets are carrying it.</p>
        <button type="button" className="nw-btn" aria-busy={news.busy || undefined} onClick={news.again}>{news.busy ? "Checking…" : "Check again"}</button>
      </div>
    );
  }
  const cards = sameHeadlines([...got.items].sort((a, b) => order(a.source) - order(b.source)));
  const present = new Set(got.items.map((i) => campOf(i.source)));
  const absent = CAMPS.filter((c) => !present.has(c.key) && c.key !== "other");
  const choose = (s, button) => {
    setAt(s.items[0].link);
    // where the list sits above the headlines, take the reader down to them
    const stage = button.closest(".hc-board")?.querySelector(".hc-stage");
    if (stage && stage.getBoundingClientRect().top > button.closest(".hc-side").getBoundingClientRect().bottom - 2) stage.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  return (
    <div className="hc">
      <header className="hc-intro">
        <div>
          <h2>One story, told different ways</h2>
          <p>Outlets often report the same event in different words. Pick a story, read each headline, and see the words that only one of them chose.</p>
        </div>
        <Fork />
      </header>
      <div className="hc-board">
        <section className="hc-side" aria-labelledby="hc-one">
          <h3 id="hc-one" className="hc-step"><i aria-hidden="true">1</i>Pick a story</h3>
          <ol className="hc-pick" data-every={every ? "1" : undefined}>
            {stories.map((s) => (
              <li key={s.items[0].link}>
                <button type="button" aria-pressed={s === story} onClick={(e) => choose(s, e.currentTarget)}>
                  <b>{s.items[0].title}</b>
                  <span className="hc-marks" aria-hidden="true">{s.items.slice(0, 6).map((i) => <OutletMark key={i.source} source={i.source} size={22} />)}</span>
                  <small>{s.items.length} outlets, {ago(s.at)}</small>
                </button>
              </li>
            ))}
          </ol>
          {stories.length > 3 && !every && <button type="button" className="hc-every" onClick={() => setEvery(true)}>Show all {stories.length} stories</button>}
        </section>
        <section className="hc-stage" aria-labelledby="hc-two">
          <h3 id="hc-two" className="hc-step"><i aria-hidden="true">2</i>Compare what they wrote</h3>
          <div ref={grow} style={{ display: "flow-root" }}>
            <div className="hc-shared">
              <b>What most of them mention</b>
              {got.common.length
                ? <ul key={story.items[0].link}>{got.common.map((c, i) => <li key={c.word} style={{ "--i": i }}><b>{c.word}</b><small>{c.n} of {story.items.length}</small></li>)}</ul>
                : <p>No single word is in half of these headlines.</p>}
            </div>
            <p className="hc-key"><mark data-kind="only">Highlighted</mark> words appear in that headline and no other: that is where they differ.</p>
            <ul className="hc-camps" key={story.items[0].link} data-n={cards.length}>
              {cards.map((card, n) => <Card key={card[0].link} card={card} n={n} />)}
            </ul>
            {absent.length > 0 && <p className="hc-absent">No headline on this from: {absent.map((c) => c.label.replace(/^Backed /, "papers that backed ").toLowerCase()).join("; ")}.</p>}
          </div>
        </section>
      </div>
      <p className="nw-note">Each headline is the outlet’s own wording. Stories are matched by the words in their headlines, so two can occasionally be joined by mistake: open the article before drawing a conclusion. A difference in words is not by itself a sign of bias.</p>
    </div>
  );
}

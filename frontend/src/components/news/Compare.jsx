/** @jsxImportSource react */
import { useMemo, useState } from "react";
import Loading from "../Loading";
import { arrange } from "../../lib/newsPick";
import { CAMPS, TONES, campOf, comparable, compareWords, sameHeadlines } from "../../lib/headlineWords";
import { OutletMark, Out, Stance } from "./bits";
import { NAMES, ago } from "./words";
import { useGrow } from "../../lib/useGrow";
import "./compare.css";
import Glyph from "../Glyph";

// "Same story, compared": pick a story where outlets plainly chose different words and read their headlines one by one, with those words marked.
// Nothing is interpreted: the words come from fixed lists (lib/headlineWords.js). Outlets that printed the same headline, word for word, share a card.

const BADGE = { broadcast: "Broadcaster: must be impartial", lab: "Backed Labour in 2024", con: "Backed the Conservatives in 2024", sided: "Openly on a side", other: "No party backed or recorded" };
const order = (source) => CAMPS.findIndex((c) => c.key === campOf(source));

function Step({ n, id, children }) {
  return (
    <h3 id={id} className="sbs-step">
      <i aria-hidden="true"><Glyph text={n} /></i>
      <span>{children}</span>
    </h3>
  );
}

// one event on the left, the headlines it turns into on the right
function Fork() {
  return (
    <svg className="sbs-fork" viewBox="0 0 250 120" aria-hidden="true" focusable="false">
      {[22, 60, 98].map((y, i) => <path key={y} className="sbs-wire" style={{ "--i": i }} d={`M62 60C96 60 92 ${y} 122 ${y}`} pathLength="1" />)}
      <circle className="sbs-halo" cx="40" cy="60" r="26" />
      <circle cx="40" cy="60" r="22" fill="#fff" />
      <path d="M40 46l4 9.500 10 .8-7.600 6.600 2.300 9.800L40 67.500l-8.700 5.200 2.300-9.800L26 56.300l10-.8z" fill="#1F8A70" />
      {[22, 60, 98].map((y, i) => (
        <g key={y} className="sbs-slip" style={{ "--i": i }}>
          <rect x="122" y={y - 15} width="120" height="30" rx="8" fill="#fff" />
          <rect x="132" y={y - 7} width="98" height="5" rx="2.500" fill="#c9d4e6" />
          <rect x="132" y={y + 3} width="66" height="5" rx="2.500" fill="#c9d4e6" />
          <rect className="sbs-swipe" x={[180, 132, 206][i]} y={i === 1 ? y + 1 : y - 9} width={[36, 30, 24][i]} height="9" rx="3" fill={["#ffc53d", "#ff8a75", "#63b3ff"][i]} />
        </g>
      ))}
    </svg>
  );
}

function Card({ card, n }) {
  const [first] = card;
  const camp = CAMPS[order(first.source)];
  const same = card.length > 1;
  return (
    <li style={{ "--i": n, "--cc": camp.colour }} data-same={same ? "1" : undefined}>
      {same && <p className="sbs-same">{card.length} outlets printed this word for word</p>}
      <ul className="sbs-who">
        {card.map((i) => (
          <li key={i.source}>
            <OutletMark source={i.source} size={38} />
            <span><b>{NAMES[i.source]}</b><small>{BADGE[campOf(i.source)]}</small>{i.source === "gbnews" && <Stance source={i.source} />}</span>
          </li>
        ))}
      </ul>
      <p className="sbs-tone" data-tone={first.tone}><span aria-hidden="true"><i /><i /><i /></span><b>{TONES[first.tone]}</b></p>
      <Out className="sbs-line" href={first.link}>{first.parts.map((p, i) => (p.kind && p.kind !== "shared" ? <mark key={i} data-kind={p.kind}>{p.text}</mark> : p.text))}</Out>
      <div className="sbs-found">
      <div className="sbs-only">
        {first.ownWords.length > 0 && <><b>Loaded words:</b>{first.ownWords.map((w) => <span key={w}>{w}</span>)}</>}
        {first.quotedWords.length > 0 && <><b>Quoting someone else:</b>{first.quotedWords.map((w) => <span key={w} data-quoted="1">‘{w}’</span>)}</>}
        {first.loaded.length === 0 && <span className="sbs-none">No loaded words from our list.</span>}
      </div>
      {first.devices.length > 0 && (
        <dl className="sbs-how">
          {first.devices.map((d) => <div key={d.key}><dt>{d.name}</dt><dd>{d.found.length ? d.found.join(", ") : "the headline is a question"}</dd></div>)}
        </dl>
      )}
      </div>
      <p className="sbs-read">{same ? <>Read it at {card.map((i) => <Out key={i.link} href={i.link}>{NAMES[i.source]}</Out>)}</> : <Out href={first.link}>Read the article</Out>}</p>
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
        <h2>{news.data ? "No story shows a clear difference in wording just now" : "The headlines can’t be loaded just now"}</h2>
        <p>A story appears here when two or more outlets report it and at least one chooses noticeably different words.</p>
        <button type="button" className="nw-btn" aria-busy={news.busy || undefined} onClick={news.again}>{news.busy ? "Checking…" : "Check again"}</button>
      </div>
    );
  }
  const cards = sameHeadlines([...got.items].sort((a, b) => order(a.source) - order(b.source)));
  const present = new Set(got.items.map((i) => campOf(i.source)));
  const devices = [...new Map(got.items.flatMap((i) => i.devices).map((d) => [d.key, d])).values()];
  const absent = CAMPS.filter((c) => !present.has(c.key) && c.key !== "other");
  const choose = (s, button) => {
    setAt(s.items[0].link);
    // where the list sits above the headlines, take the reader down to them
    const stage = button.closest(".sbs-board")?.querySelector(".sbs-stage");
    if (stage && stage.getBoundingClientRect().top > button.closest(".sbs-side").getBoundingClientRect().bottom - 2) stage.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  return (
    <div className="sbs">
      <header className="sbs-intro">
        <div>
          <h2>One story, told different ways</h2>
          <p>Outlets can report one event in very different words. Pick a story, read each headline, and see which words were chosen to stir a feeling.</p>
        </div>
        <Fork />
      </header>
      <div className="sbs-board">
        <section className="sbs-side" aria-labelledby="sbs-one">
          <Step n={1} id="sbs-one">Pick a story</Step>
          <ol className="sbs-pick" data-every={every ? "1" : undefined}>
            {stories.map((s) => (
              <li key={s.items[0].link}>
                <button type="button" aria-pressed={s === story} onClick={(e) => choose(s, e.currentTarget)}>
                  <b>{s.items[0].title}</b>
                  <span className="sbs-marks" aria-hidden="true">{s.items.slice(0, 6).map((i) => <OutletMark key={i.source} source={i.source} size={22} />)}</span>
                  <small>{s.items.length} outlets, {ago(s.at)}</small>
                </button>
              </li>
            ))}
          </ol>
          {stories.length > 3 && !every && <button type="button" className="sbs-every" onClick={() => setEvery(true)}>Show all {stories.length} stories</button>}
        </section>
        <section className="sbs-stage" aria-labelledby="sbs-two">
          <Step n={2} id="sbs-two">Compare what they wrote</Step>
          <div ref={grow} style={{ display: "flow-root" }}>
            {got.swaps.length > 0 && (
              <div className="sbs-swaps" key={`words ${story.items[0].link}`}>
                <b>Same thing, <em>different words</em></b>
                {got.swaps.map((swap) => (
                  <dl key={swap.family}>
                    <dt>{swap.about}</dt>
                    {swap.uses.map((use, i) => (
                      <dd key={use.word} style={{ "--i": i }}>
                        <q>{use.word}</q>
                        <span className="sbs-marks">{use.sources.map((source) => <OutletMark key={source} source={source} size={24} />)}</span>
                        <span className="nw-sr">{use.sources.map((source) => NAMES[source]).join(", ")}</span>
                      </dd>
                    ))}
                  </dl>
                ))}
              </div>
            )}
            <p className="sbs-key">
              <span><mark data-kind="loaded">Loaded words</mark> carry a judgement or a feeling</span>
              {got.swaps.length > 0 && <span><mark data-kind="swap">Blue words</mark> are different choices for the same thing</span>}
              {devices.some((d) => d.key !== "question") && <span><mark data-kind="device">Underlined words</mark> are a writing device, named under the headline</span>}
            </p>
            <ul className="sbs-camps" key={`headlines ${story.items[0].link}`} data-n={cards.length}>
              {cards.map((card, n) => <Card key={card[0].link} card={card} n={n} />)}
            </ul>
            {devices.length > 0 && (
              <div className="sbs-means">
                <b>What those devices do</b>
                <dl>{devices.map((d) => (
                  <div key={d.key}>
                    <dt>{d.name}</dt>
                    <dd>{d.means}{d.sources && <span className="sbs-src">{d.sources.map((from) => <Out key={from.href} href={from.href}>{from.name}</Out>)}</span>}</dd>
                  </div>
                ))}</dl>
              </div>
            )}
            {absent.length > 0 && <p className="sbs-absent">No headline on this from: {absent.map((c) => c.label.replace(/^Backed /, "papers that backed ").replace(/^./, (x) => x.toLowerCase())).join("; ")}.</p>}
          </div>
        </section>
      </div>
      <p className="nw-note">Only stories with a visible difference in wording are listed. Words and devices are found by fixed lists and patterns, applied to every outlet alike, so they can miss some and catch a few used innocently. The strength shown on each headline is a count of what was found, not a verdict: it cannot tell what was meant or whether the story is true. Open the article and judge.</p>
    </div>
  );
}

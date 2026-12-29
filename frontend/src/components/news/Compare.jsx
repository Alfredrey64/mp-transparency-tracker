/** @jsxImportSource react */
import { useMemo, useState } from "react";
import Loading from "../Loading";
import { arrange } from "../../lib/newsPick";
import { CAMPS, campOf, comparable, compareWords } from "../../lib/headlineWords";
import { OutletMark, Out, Stance } from "./bits";
import { NAMES, ago } from "./words";
import { useGrow } from "../../lib/useGrow";
import "./compare.css";

// "Same story, different headlines": pick a story that several outlets are carrying and read their headlines side by side, grouped by where each outlet stands.
// Nothing is interpreted: the words most of them share are underlined, and the words only one of them uses are marked.

function Words({ parts }) {
  return parts.map((p, i) => (p.kind ? <mark key={i} data-kind={p.kind}>{p.text}</mark> : p.text));
}

export default function Compare({ news }) {
  const stories = useMemo(() => comparable(arrange(news.data?.stories ?? [])), [news.data]);
  const [at, setAt] = useState(null); // the link of the chosen story's first headline, which survives a fresh read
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
  const camps = CAMPS.map((c) => ({ ...c, items: got.items.filter((i) => campOf(i.source) === c.key) }));
  const present = camps.filter((c) => c.items.length);
  const absent = camps.filter((c) => !c.items.length && c.key !== "other");
  let n = 0;
  return (
    <div className="hc">
      <h2 className="hc-h">Choose a story</h2>
      <ol className="hc-pick">
        {stories.map((s) => (
          <li key={s.items[0].link}>
            <button type="button" aria-pressed={s === story} onClick={() => setAt(s.items[0].link)}>
              <b>{s.items[0].title}</b>
              <span className="hc-marks" aria-hidden="true">{s.items.slice(0, 7).map((i) => <OutletMark key={i.source} source={i.source} size={22} />)}</span>
              <small>{s.items.length} outlets, {ago(s.at)}</small>
            </button>
          </li>
        ))}
      </ol>
      <div ref={grow} style={{ display: "flow-root" }}>
        <div className="hc-shared">
          <h3>Words most of them use</h3>
          {got.common.length ? (
            <ul key={story.items[0].link}>
              {got.common.map((c, i) => (
                <li key={c.word} style={{ "--i": i, "--f": c.n / story.items.length }}>
                  <b>{c.word}</b>
                  <i aria-hidden="true"><span /></i>
                  <small>{c.n} of {story.items.length}</small>
                </li>
              ))}
            </ul>
          ) : <p>No single word is in half of these headlines.</p>}
          <p className="hc-key"><span><mark data-kind="shared">Underlined</mark> used by at least half</span><span><mark data-kind="only">Highlighted</mark> used by that outlet alone</span></p>
        </div>
        <div className="hc-camps" key={story.items[0].link} data-n={Math.min(present.length, 3)}>
          {present.map((c) => (
            <section key={c.key} style={{ "--cc": c.colour }} aria-label={c.label}>
              <header><h3>{c.label}</h3><p>{c.note}</p></header>
              <ul>
                {c.items.map((i) => (
                  <li key={i.link} style={{ "--i": n++ }}>
                    <p><OutletMark source={i.source} size={28} /><b>{NAMES[i.source]}</b>{(c.key === "sided" || c.key === "other" || i.source === "gbnews") && <Stance source={i.source} />}</p>
                    <Out href={i.link}><Words parts={i.parts} /></Out>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        {absent.length > 0 && <p className="hc-absent">No headline on this from: {absent.map((c) => c.label.replace(/^Backed /, "papers that backed ").toLowerCase()).join("; ")}.</p>}
      </div>
      <p className="nw-note">Each headline is the outlet’s own wording. Stories are matched by the words in their headlines, so two can occasionally be joined by mistake: open the article before drawing a conclusion. A difference in words is not by itself a sign of bias.</p>
    </div>
  );
}

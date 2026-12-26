import { useMemo, useState } from "react";
import { PAGE_PADDING } from "../theme";
import { PageHeader } from "./shared";
import { LoadFailedNote } from "./LoadFailedNote";
import Loading from "./Loading";
import FaceImg from "./FaceImg";
import { IconFrontBench } from "./icons";
import { useDataFile } from "../lib/useDataFile";
import { frontBench } from "../lib/dataFiles";
import { pairBenches, benchParty, people } from "../lib/frontBench";
import { departmentOf } from "../lib/cabinetSeats";
import { formatDate } from "../lib/format";
import { glide } from "../lib/scrollBehavior";
import "../frontbench.css";

// Posts whose department says too little, or the wrong thing, about what the pair argue over.
const BRIEFS = [
  [/leader of the house of lords/i, "Leader of the Lords", "Manages the government's business in the House of Lords."],
  [/chief secretary to the treasury/i, "Public spending", "What each department is allowed to spend."],
  [/^prime minister/i, "Leading the country", "The two people who would each lead a government."],
  [/chancellor of the exchequer/i, "Tax and the economy", "Taxes, borrowing and how the economy is run."],
  [/chief whip/i, "Chief Whips", "Each gets their own side to turn up and vote."],
];

function briefFor(title) {
  const d = departmentOf(title);
  const own = BRIEFS.find(([test]) => test.test(title));
  return { name: own?.[1] ?? d.name, what: own?.[2] ?? d.what, colour: d.colour };
}

const initials = (name) => name.split(/\s+/).filter((w) => !/^(sir|dame|lord|baroness|of)$/i.test(w)).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

function Face({ who, size }) {
  const [gone, setGone] = useState(false);
  return (
    <span className="fb-face" style={{ "--p": who.colour ?? "#5B6B84", width: size, height: size }} aria-hidden="true">
      {who.image && !gone ? <FaceImg size={size} src={who.image} loading="lazy" onError={() => setGone(true)} /> : <b>{initials(who.name)}</b>}
    </span>
  );
}

// The two sides of the chamber. Each face sits across the table from the person they are paired with.
function Chamber({ pairs, sides, hot, setHot, onPick }) {
  const bench = (side, key) => (
    <div className="fb-bench" data-side={key} style={{ "--p": sides[key].colour ?? "#5B6B84" }}>
      <p><b>{key === "gov" ? "Government" : "Opposition"}</b><span>{sides[key].name}</span></p>
      <div className="fb-seats">
        {pairs.map((pair, i) => {
          const who = pair[side].holders[0];
          return (
            <button key={pair.gov.id} type="button" data-hot={hot === i ? "1" : undefined} data-dim={hot !== null && hot !== i ? "1" : undefined}
              aria-label={`${who.name}, ${pair[side].title}`} onPointerEnter={() => setHot(i)} onPointerLeave={() => setHot(null)} onFocus={() => setHot(i)} onBlur={() => setHot(null)} onClick={() => onPick(i)}>
              <Face who={who} size={46} />
            </button>
          );
        })}
      </div>
    </div>
  );
  const shown = hot === null ? null : pairs[hot];
  return (
    <section className="fb-chamber" aria-label="The two front benches">
      {bench("gov", "gov")}
      <div className="fb-floor">
        <span className="fb-box" aria-hidden="true" data-side="gov" />
        <div className="fb-say" aria-live="polite">
          {shown ? (
            <>
              <strong>{briefFor(shown.gov.title).name}</strong>
              <span>{shown.gov.holders[0].name}</span>
              <i>faces</i>
              <span>{shown.opp.holders[0].name}</span>
            </>
          ) : (
            <span>Point at a face to see who they are up against. Press for more.</span>
          )}
        </div>
        <span className="fb-box" aria-hidden="true" data-side="opp" />
      </div>
      {bench("opp", "opp")}
    </section>
  );
}

function Person({ post, side }) {
  const who = post.holders[0];
  return (
    <div className="fb-person" data-side={side} style={{ "--p": who.colour ?? "#5B6B84" }}>
      <Face who={who} size={76} />
      <div>
        <a href={`https://members.parliament.uk/member/${who.id}/contact`} target="_blank" rel="noreferrer">{who.name}</a>
        <span className="fb-title">{post.title}</span>
        <span className="fb-small">{who.seat ? `MP for ${who.seat}` : who.house === "Lords" ? "Sits in the House of Lords" : ""}{who.since && `${who.seat || who.house === "Lords" ? " · " : ""}in post since ${formatDate(who.since)}`}</span>
        {post.holders.slice(1).map((h) => <span key={h.id} className="fb-small">Shared with {h.name}</span>)}
      </div>
    </div>
  );
}

function Lone({ posts, title, note }) {
  if (!posts.length) return null;
  return (
    <section className="fb-lone">
      <h3>{title}</h3>
      <p>{note}</p>
      <ul>
        {posts.map((post) => (
          <li key={post.id}><Face who={post.holders[0]} size={44} /><span><b>{post.holders[0].name}</b><span>{post.title}</span></span></li>
        ))}
      </ul>
    </section>
  );
}

const WORK = [
  ["Watches", "Each follows one department closely: what it spends, what it decides and what goes wrong."],
  ["Questions", "In the Commons they question the minister opposite and answer their statements."],
  ["Offers another way", "They set out what their party would do, so voters can compare the two."],
];

export default function FrontBench() {
  const { data, failed } = useDataFile(frontBench);
  const benches = useMemo(() => (data ? pairBenches(data) : null), [data]);
  const [hot, setHot] = useState(null);
  const [query, setQuery] = useState("");
  const sides = data ? { gov: benchParty(data.government), opp: benchParty(data.opposition) } : null;
  const q = query.trim().toLowerCase();
  const rows = benches?.pairs.map((pair, i) => ({ pair, i, brief: briefFor(pair.gov.title) }))
    .filter(({ pair, brief }) => !q || `${brief.name} ${brief.what} ${pair.gov.title} ${pair.opp.title} ${pair.gov.holders[0].name} ${pair.opp.holders[0].name}`.toLowerCase().includes(q));
  const pick = (i) => {
    setQuery("");
    setHot(i);
    requestAnimationFrame(() => document.getElementById(`fb-pair-${i}`)?.scrollIntoView({ behavior: glide(), block: "center" }));
  };
  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: PAGE_PADDING }}>
      <PageHeader icon={IconFrontBench} kicker="Who's in charge" title="Shadow cabinet" subtitle="The opposition's own team: who sits across from each minister, and what the two of them argue over." />
      {failed && <LoadFailedNote item="the list of posts" />}
      {!failed && !data && <Loading />}
      {benches && (
        <div className="fb">
          <Chamber pairs={benches.pairs} sides={sides} hot={hot} setHot={setHot} onPick={pick} />

          <h2 className="sr-only">What a shadow minister does</h2>
          <ol className="fb-work">
            {WORK.map(([head, text]) => <li key={head}><h3>{head}</h3><p>{text}</p></li>)}
          </ol>

          <section aria-labelledby="h-pairs">
            <h2 id="h-pairs">Who faces whom</h2>
            <p className="fb-lead">{benches.pairs.length} government jobs have someone directly opposite. {people(data.opposition).length} people hold an opposition post.</p>
            <input type="search" className="fb-find" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a subject or a name" aria-label="Find a subject or a name" />
            <div className="fb-pairs">
              {rows.map(({ pair, i, brief }) => (
                <article key={pair.gov.id} id={`fb-pair-${i}`} className="fb-pair" data-hot={hot === i ? "1" : undefined} style={{ "--d": brief.colour }}>
                  <header><h3>{brief.name}</h3><p>{brief.what}</p></header>
                  <div className="fb-two" style={{ "--g": pair.gov.holders[0].colour ?? "#5B6B84", "--o": pair.opp.holders[0].colour ?? "#5B6B84" }}>
                    <Person post={pair.gov} side="gov" />
                    <span className="fb-vs" aria-hidden="true">faces</span>
                    <Person post={pair.opp} side="opp" />
                  </div>
                </article>
              ))}
            </div>
            {rows.length === 0 && <p className="fb-none">Nothing matches. Try a subject such as health, or a surname.</p>}
          </section>

          <div className="fb-lones">
            <Lone posts={benches.governmentOnly} title="Ministers with no one directly opposite" note="Their subject is covered by another member of the opposition team." />
            <Lone posts={benches.oppositionOnly} title="Opposition posts with no minister to match" note="Jobs the opposition has that the government does not." />
          </div>

          <p className="fb-source">From Parliament&rsquo;s record of government and opposition posts, checked every day. Last change: {formatDate(data.changed)}. Other parties have their own spokespeople, who are not shown here.</p>
        </div>
      )}
    </div>
  );
}

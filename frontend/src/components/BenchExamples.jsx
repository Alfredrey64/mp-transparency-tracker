/** @jsxImportSource react */
// "The job, in real examples" on the Shadow cabinet page: what a shadow asked at question time and what the minister answered, and the motions the opposition pushed to a
// vote with what each called on the government to do. Every quote is word for word from Hansard, collected daily (pipeline/parliament/fetch-frontbench-examples.js).
import { useState } from "react";
import FaceImg from "./FaceImg";
import { departmentOf } from "../lib/cabinetSeats";
import { formatDate } from "../lib/format";

const thumb = (id) => `https://members-api.parliament.uk/api/Members/${id}/Thumbnail`;

function Head({ id, colour, size }) {
  const [gone, setGone] = useState(false);
  return (
    <span className="fbx-face" style={{ "--p": colour, width: size, height: size }} aria-hidden="true">
      {!gone && <FaceImg size={size} src={thumb(id)} loading="lazy" onError={() => setGone(true)} />}
    </span>
  );
}

// "Topical Questions" alone says nothing, so it is given the department being questioned.
function topicOf(e) {
  if (!/^topical questions$/i.test(e.topic)) return e.topic;
  const dept = departmentOf(e.reply.title ?? e.shadow.title);
  return dept.key === "other" ? e.topic : `${dept.name}, topical questions`;
}

function Asked({ list, colours }) {
  const [at, setAt] = useState(0);
  const e = list[Math.min(at, list.length - 1)];
  return (
    <div className="fbx-ask">
      <ul className="fbx-who">
        {list.map((x, i) => (
          <li key={x.url}>
            <button type="button" aria-pressed={x === e} onClick={() => setAt(i)}>
              <Head id={x.shadow.id} colour={colours.opp} size={42} />
              <span><b>{x.shadow.name}</b><small>{topicOf(x)}</small></span>
            </button>
          </li>
        ))}
      </ul>
      <article className="fbx-talk" key={e.url} aria-live="polite">
        <header><h3>{topicOf(e)}</h3><p>Asked in the House of Commons on {formatDate(e.date)}</p></header>
        <div className="fbx-line" data-side="opp">
          <Head id={e.shadow.id} colour={colours.opp} size={64} />
          <blockquote style={{ "--p": colours.opp }}>
            <cite><b>{e.shadow.name}</b> {e.shadow.title}</cite>
            <p>{e.greeted && "… "}{e.question}{e.questionCut && " …"}</p>
          </blockquote>
        </div>
        <div className="fbx-line" data-side="gov">
          <Head id={e.reply.id} colour={colours.gov} size={64} />
          <blockquote style={{ "--p": colours.gov }}>
            <cite><b>{e.reply.name}</b> {e.reply.title ?? "for the government"}</cite>
            <p>{e.answer}{e.answerCut && " …"}</p>
          </blockquote>
        </div>
        <a href={e.url} target="_blank" rel="noreferrer">Read the whole exchange in Hansard</a>
      </article>
    </div>
  );
}

function Votes({ list, colours }) {
  return (
    <ul className="fbx-votes">
      {list.map((m) => {
        const share = (100 * m.ayes) / Math.max(1, m.ayes + m.noes);
        return (
          <li key={m.id} style={{ "--o": colours.opp, "--g": colours.gov }}>
            <header>
              {m.mover && <Head id={m.mover.id} colour={colours.opp} size={52} />}
              <div><h3>{m.title}</h3><p>{m.mover ? `Moved by ${m.mover.name}, ` : ""}{formatDate(m.date)}</p></div>
            </header>
            {m.asks?.length ? (
              <div className="fbx-asks">
                <p>It called on the government:</p>
                <ul>{m.asks.map((a) => <li key={a}>“{a}”</li>)}</ul>
              </div>
            ) : m.says?.length ? (
              <div className="fbx-asks">
                <p>It asked the Commons to agree that it:</p>
                <ul>{m.says.map((a) => <li key={a}>“{a}”</li>)}</ul>
              </div>
            ) : <p className="fbx-asks">The wording of the motion is in Hansard.</p>}
            <div className="fbx-count">
              <p><span><b>{m.ayes}</b> for</span><span><b>{m.noes}</b> against</span></p>
              <i aria-hidden="true" style={{ "--w": `${share}%` }} />
              <strong data-won={m.ayes > m.noes ? "1" : undefined}>{m.ayes > m.noes ? "Passed" : "Not passed"}</strong>
              {m.url && <a href={m.url} target="_blank" rel="noreferrer">The debate<span className="sr-only"> on {m.title}</span></a>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function BenchExamples({ examples, posts, colours }) {
  const [tab, setTab] = useState("asked");
  const paint = { gov: colours.gov ?? "#C4453D", opp: colours.opp ?? "#2F6FD6" };
  // a shadow who has since moved on keeps their example, under the title they held when it was collected
  const tabs = [["asked", "Questioning a minister", examples.asked.length], ["motions", "Forcing a vote", examples.motions.length]].filter(([, , n]) => n);
  if (!tabs.length || !posts) return null;
  const on = tabs.some(([k]) => k === tab) ? tab : tabs[0][0];
  return (
    <section className="fbx" aria-labelledby="h-job">
      <h2 id="h-job">The job, in real examples</h2>
      <p className="fbx-lead">A shadow minister watches one department, questions its ministers and sets out another way of doing things. This is what that looked like lately.</p>
      <div className="fbx-tabs" role="group" aria-label="Kind of work">
        {tabs.map(([k, label]) => <button key={k} type="button" aria-pressed={on === k} onClick={() => setTab(k)}>{label}</button>)}
      </div>
      {on === "asked" ? <Asked list={examples.asked} colours={paint} /> : <Votes list={examples.motions} colours={paint} />}
      <p className="fbx-note">Word for word from Hansard, the official record, under the Open Parliament Licence. “…” marks words left off. What either side claims has not been checked by us. Last new example collected {formatDate(examples.changed)}.</p>
    </section>
  );
}

// What a party has changed since its 2024 manifesto (SINCE in data/partyMatchEvidence.js): one note under a quiz statement, or the list for a party.
import { SINCE, CHECKED_ON } from "../data/partyMatchEvidence";
import { QUESTIONS } from "../data/partyMatchQuiz";
import "../since.css";

const Source = ({ change }) => (
  <a href={change.source} target="_blank" rel="noreferrer">Source: {change.sourceName}<span className="sr-only"> (opens in a new tab)</span></a>
);

// A note that rests on two pages names the second one too.
const Also = ({ change }) =>
  change.also ? (
    <a href={change.also.source} target="_blank" rel="noreferrer">and {change.also.sourceName}<span className="sr-only"> (opens in a new tab)</span></a>
  ) : null;

export function SinceNote({ id, partyKey }) {
  const change = SINCE[id]?.[partyKey];
  if (!change) return null;
  return (
    <span className="since-note">
      <b>Since then, {change.when}:</b> {change.note} <Source change={change} /> <Also change={change} />
    </span>
  );
}

// Every change for one party, for the pages that set out its manifesto. Nothing is shown for a party with none.
export function SinceList({ partyKey }) {
  const changes = QUESTIONS.map((q) => ({ ...SINCE[q.id]?.[partyKey], id: q.id, statement: q.statement })).filter((c) => c.note);
  if (changes.length === 0) return null;
  return (
    <div className="since-list">
      <b>Changed since the manifesto</b>
      <ul>
        {changes.map((c) => (
          <li key={c.id}><small>{c.when}</small><span>{c.note}</span> <Source change={c} /> <Also change={c} /></li>
        ))}
      </ul>
      <p>Changes that bear on the quiz statements only, checked {CHECKED_ON}.</p>
    </div>
  );
}

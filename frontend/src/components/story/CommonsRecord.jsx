/** @jsxImportSource react */
import { list, longDate } from "./realWords";

// Under the picture when real examples are chosen: what was going on, what was said or counted, when, and where to read it in full.
export default function CommonsRecord({ record }) {
  const vote = record.kind === "vote";
  return (
    <>
      <p className="wp-who">{longDate(record.date)}: {record.title}</p>
      <p className="wp-means">{record.about}</p>
      <ul className="wp-record">
        {vote ? (
          <>
            <li><b>The count</b><span>Ayes {record.ayes}, Noes {record.noes}</span></li>
            <li><b>Tellers for the Ayes</b><span>{list(record.ayeTellers)}</span></li>
            <li><b>Tellers for the Noes</b><span>{list(record.noTellers)}</span></li>
          </>
        ) : record.lines.map((l) => <li key={`${l.who}-${l.words}`}><b>{l.who}</b><span>“{l.words}”</span></li>)}
      </ul>
      <a className="wp-source" href={record.url} target="_blank" rel="noreferrer">{vote ? "See how every MP voted" : "Read it in Hansard"}</a>
    </>
  );
}

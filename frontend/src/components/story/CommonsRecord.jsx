/** @jsxImportSource react */
import { list, longDate, NO_RECORD } from "./realWords";

// Under the picture when real examples are chosen: what was actually said or counted, when, and where to read it in full.
export default function CommonsRecord({ moment, record }) {
  if (!record) return <p className="wp-means">{NO_RECORD[moment] ?? "No recent example has been found yet."}</p>;
  const vote = record.kind === "vote";
  return (
    <>
      <p className="wp-who">{longDate(record.date)}: {record.title}</p>
      {vote && (
        <ul className="wp-record">
          <li><b>The count</b><span>Ayes {record.ayes}, Noes {record.noes}</span></li>
          <li><b>Tellers for the Ayes</b><span>{list(record.ayeTellers)}</span></li>
          <li><b>Tellers for the Noes</b><span>{list(record.noTellers)}</span></li>
        </ul>
      )}
      {!vote && record.lines.length === 0 && <p className="wp-means">Nobody was counted. The House agreed on the voices, and the record says only “Question put and agreed to.”</p>}
      {!vote && record.lines.length > 0 && (
        <ul className="wp-record">{record.lines.map((l) => <li key={`${l.as}-${l.words}`}><b>{l.who}</b><span>“{l.words}”</span></li>)}</ul>
      )}
      <a className="wp-source" href={record.url} target="_blank" rel="noreferrer">{vote ? "See how every MP voted" : "Read it in Hansard"}</a>
    </>
  );
}

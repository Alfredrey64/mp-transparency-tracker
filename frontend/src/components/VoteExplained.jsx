import { useDataFile } from "../lib/useDataFile";
import { voteDetails } from "../lib/dataFiles";
import "../voteexplained.css";

// What a vote was really about, for someone who does not know what a clause or an amendment is: how things stood, what was proposed and who it affects
// (data/voteExplained.json, written from Parliament's text). A vote too new to have one shows what its proposer said it would do, where Parliament holds that.
// `quiet` leaves off the note about who wrote it, for a place that already says so.
export default function VoteExplained({ house, id, record, quiet = false }) {
  const { data } = useDataFile(voteDetails);
  if (!data) return null;
  const written = data.explained[house === "Lords" ? "lords" : "commons"][id];
  if (!written) {
    const why = (record ?? (house === "Commons" ? data.commons[id] : null))?.why;
    return why ? <p className="whx-said"><b>What the people proposing it said.</b> {why}</p> : null;
  }
  return (
    <div className="whx">
      <dl>
        {written.now && <div><dt>Before the vote</dt><dd>{written.now}</dd></div>}
        <div><dt>What was proposed</dt><dd>{written.change}</dd></div>
        <div className="whx-who"><dt>Who it affects</dt><dd>{written.who}</dd></div>
      </dl>
      {!quiet && <p className="whx-by">Written by an AI tool from Parliament&apos;s text. It can make mistakes.</p>}
    </div>
  );
}

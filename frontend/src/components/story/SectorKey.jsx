/** @jsxImportSource react */
import { sectorsIn, sectorOf, NO_SECTOR } from "../../lib/sectors";
import "../../sectors.css";

// The key to the subject colours used on the three parts of What changed this week. It lists only the subjects that appear in the entries it is given, with how many of each, and says
// in words that the subject is worked out from the title (so it can be wrong or missing, which is why a title that fits none is left "Not sorted").
// With `fold`, the key starts closed as one line ("Colour key: 9 subjects") and opens in place, so it does not crowd the top of a page.
export default function SectorKey({ entries, label = "The colour of a dot is the subject", note = true, fold = false }) {
  const rows = sectorsIn(entries);
  if (rows.length === 0) return null;
  const body = (
    <>
      <ul className="sx-key-l">
        {rows.map((s) => <li key={s.key} style={{ "--sc": s.colour }}><i aria-hidden="true" />{s.label}<b>{s.n}</b></li>)}
      </ul>
      {note && <p className="sx-key-n">Subjects are worked out from the words in each title, so a few may be placed wrongly. A title that fits none is shown as &quot;{NO_SECTOR.label}&quot;.</p>}
    </>
  );
  if (fold) {
    return (
      <details className="sx-key sx-fold">
        <summary>
          <span className="sx-fold-dots" aria-hidden="true">{rows.slice(0, 6).map((s) => <i key={s.key} style={{ "--sc": s.colour }} />)}</span>
          {label}
          <small>{rows.length} {rows.length === 1 ? "subject" : "subjects"}</small>
        </summary>
        {body}
      </details>
    );
  }
  return (
    <div className="sx-key">
      <p className="sx-key-t">{label}</p>
      {body}
    </div>
  );
}

// The small subject label shown on a row or card: a dot in the subject's colour and its name. Nothing is shown when no subject fits, so rows are not cluttered.
export function SectorChip({ entry }) {
  const s = sectorOf(entry);
  if (s.key === NO_SECTOR.key) return null;
  return <span className="sx-chip" style={{ "--sc": s.colour }}><i aria-hidden="true" />{s.label}</span>;
}

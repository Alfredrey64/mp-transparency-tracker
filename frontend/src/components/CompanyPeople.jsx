/** @jsxImportSource react */
// Who runs a company and who controls it, from its public register at Companies House (data/companyPeople.json, refreshed by the daily job). Read only when a box asks.
import { useDataFile } from "../lib/useDataFile";
import { companyPeople } from "../lib/dataFiles";
import { controlWords } from "../lib/controlWords";

const initials = (name) => name.split(/\s+/).filter(Boolean).filter((w, i, all) => i === 0 || i === all.length - 1).map((w) => w[0]).join("").toUpperCase();
const day = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function People({ rows }) {
  return (
    <ul className="en-people">
      {rows.map(([name, words], i) => (
        <li key={`${name}-${i}`}>
          <span aria-hidden="true">{initials(name)}</span>
          <span><b>{name}</b><small>{words}</small></span>
        </li>
      ))}
    </ul>
  );
}

export default function CompanyPeople({ number }) {
  const { data } = useDataFile(companyPeople);
  const record = data?.[number];
  if (!record || (!record.officers && !record.control)) return null;
  return (
    <>
      {record.officers && (
        <section>
          <h3>Who runs it</h3>
          <People rows={record.officers} />
          {record.more && <p className="en-sub">And {record.more} more.</p>}
        </section>
      )}
      <section>
        <h3>Who controls it</h3>
        {record.control ? <People rows={record.control.map((c) => [c.name, controlWords(c)])} /> : <p>The register names nobody as having significant control of it.</p>}
        <p className="en-sub">From Companies House, read {day(record.seen)}. Names and roles only.</p>
      </section>
    </>
  );
}

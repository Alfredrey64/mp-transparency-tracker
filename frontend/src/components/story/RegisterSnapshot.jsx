/** @jsxImportSource react */
import { useGo } from "./useGo";
import AnimatedValue from "./AnimatedValue";
import REG from "../../data/firsRegister.json";
import "../../foreign.css";

// What the public register of foreign influence held on the day it was last read: the number of entries, which "country or territory of influence" each names, and when each
// was published. The figures are in data/firsRegister.json, copied by hand from the register's own search filters and entries (the register refuses scripts), and the picture
// always says on what date. It counts entries; it says nothing about their size or what they cost. The examples are entries in our own words, each linking to the original.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const label = (ym) => { const [y, m] = ym.split("-"); return `${MONTHS[Number(m) - 1]} ${y}`; };
// Every month from the first entry to the last, with the months that had none shown as empty columns rather than left out.
function span(months) {
  const out = [];
  const [y0, m0] = months[0].ym.split("-").map(Number);
  const [y1, m1] = months[months.length - 1].ym.split("-").map(Number);
  const by = new Map(months.map((m) => [m.ym, m.n]));
  for (let y = y0, m = m0; y < y1 || (y === y1 && m <= m1); m === 12 ? (y++, (m = 1)) : m++) {
    const ym = `${y}-${String(m).padStart(2, "0")}`;
    out.push({ ym, n: by.get(ym) ?? 0 });
  }
  return out;
}
const asOf = new Date(`${REG.checked}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const day = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const flagOf = new Map(REG.countries.map((c) => [c.name, c.flag]));

// A country with no flag saved yet shows a plain tile, so a new name on the register never leaves a broken picture.
function Flag({ code }) {
  return code ? <img className="fr-flag" src={`/flags/${code}.svg`} alt="" width="30" height="20" loading="lazy" decoding="async" /> : <span className="fr-flag fr-flag-none" aria-hidden="true" />;
}

// One square for each entry on the register, filled for those the figure counts.
function Share({ on, of }) {
  return <i className="fr-share" aria-hidden="true">{Array.from({ length: of }, (_, k) => <u key={k} data-on={k < on ? "1" : undefined} style={{ "--k": k }} />)}</i>;
}

export default function RegisterSnapshot({ colour = "#5A7FA6" }) {
  const [ref, go] = useGo(0.2);
  const cols = span(REG.months);
  const topMonth = Math.max(...cols.map((c) => c.n));
  const topCountry = REG.countries[0].n;
  return (
    <figure ref={ref} className="fr-snap" data-go={go} style={{ "--tc": colour }}>
      <div className="fr-head">
        <p className="fr-total"><b><AnimatedValue text={String(REG.total)} /></b><span>entries on the public register</span><small>on {asOf}</small></p>
        <ul className="fr-facts">
          <li style={{ "--fc": "#3F6FB5" }}>
            <b>{REG.countries.length}</b><span>countries or territories named as giving the direction</span>
            <i className="fr-flags" aria-hidden="true">{REG.countries.map((c) => <Flag key={c.name} code={c.flag} />)}</i>
          </li>
          <li style={{ "--fc": "#B4532A" }}>
            <b>{REG.nameNotDisplayed}</b><span>entries that do not show who registered</span>
            <Share on={REG.nameNotDisplayed} of={REG.total} />
          </li>
          <li style={{ "--fc": "#2F7D5C" }}>
            <b>{REG.total - REG.nameNotDisplayed}</b><span>entries that name the person or firm</span>
            <Share on={REG.total - REG.nameNotDisplayed} of={REG.total} />
          </li>
        </ul>
      </div>
      <div className="fr-snap-grid">
        <section className="fr-panel" aria-label="Entries by country or territory of influence">
          <h3>Which country or territory each entry names</h3>
          <ul className="fr-bars">
            {REG.countries.map((c, i) => (
              <li key={c.name} style={{ "--i": i }}>
                <Flag code={c.flag} />
                <span className="fr-bars-name">{c.name}</span>
                <span className="fr-bars-track" aria-hidden="true"><i style={{ width: `${(c.n / topCountry) * 100}%` }} /></span>
                <b>{c.n}</b>
              </li>
            ))}
          </ul>
        </section>
        <section className="fr-panel fr-panel-months" aria-label="Entries by month published">
          <h3>When each was published</h3>
          <ol className="fr-cols" style={{ "--n": cols.length }}>
            {cols.map((c, i) => (
              <li key={c.ym} style={{ "--i": i, "--r": c.n / topMonth }} title={`${label(c.ym)}: ${c.n}`}>
                <span className="fr-cols-bar" aria-hidden="true">
                  {c.n > 0 && <b>{c.n}</b>}
                  <i />
                </span>
                <span className="fr-cols-m" aria-hidden="true">{MONTHS[Number(c.ym.slice(5)) - 1][0]}</span>
                <span className="fr-sr">{label(c.ym)}: {c.n}</span>
              </li>
            ))}
          </ol>
          <p className="fr-cols-axis" aria-hidden="true"><span>{label(cols[0].ym)}</span><span>{label(cols[cols.length - 1].ym)}</span></p>
        </section>
      </div>
      <section className="fr-real" aria-label="Real entries on the register">
        <h3>What an entry looks like: {REG.examples.length} real ones</h3>
        <ul>
          {REG.examples.map((e) => (
            <li key={e.url}>
              <p className="fr-real-top"><Flag code={flagOf.get(e.country)} /><span>For {e.for}</span></p>
              <h4>{e.who}</h4>
              <p>{e.what}</p>
              <a href={e.url} target="_blank" rel="noreferrer">Read the entry, published {day(e.published)}</a>
            </li>
          ))}
        </ul>
        <p className="fr-real-note">Being on the register does not mean anything wrong has been done. The summaries are ours; the entries have the full wording.</p>
      </section>
      <figcaption>
        Copied by hand from the register on {asOf}, so it will be out of date as new entries are published. It counts entries, not the size or cost of any activity.{" "}
        <a href={REG.source} target="_blank" rel="noreferrer">Search the register itself</a>.
      </figcaption>
    </figure>
  );
}

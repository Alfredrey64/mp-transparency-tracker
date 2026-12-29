/** @jsxImportSource react */
import CountValue from "./CountValue";

// The four headline figures at the top of the What changed tab. Each card draws its count, one small tile for each change, says in a plain sentence what is being
// counted, shows its share of everything that changed, and is also the filter: pressing it shows just those changes in the list below. The window (7, 14 or 30 days)
// sits in the sentence above them.
//   tiles   [{ key, value, count, label, plain, colour, icon, share }]   value is the count as written; share is 0 to 1
//   active  the key of the pressed tile, or "all"
const ROOM = 10; // tiles drawn before the rest are written as a number
export default function ChangeTiles({ total, windows, days, onDays, tiles, active, onPick, accent = "#E0367A" }) {
  return (
    <section className="ct" aria-label="What changed, at a glance" style={{ "--tw-accent": accent }}>
      <div className="ct-head">
        <p className="ct-sentence">
          In the last
          <span className="tw-window" role="group" aria-label="How far back">
            {windows.map((w) => <button key={w.days} type="button" aria-pressed={days === w.days} onClick={() => onDays(w.days)}>{w.label}</button>)}
          </span>
          Parliament recorded <b><CountValue>{String(total)}</CountValue></b> {total === 1 ? "change" : "changes"} we can follow.
        </p>
        {active !== "all" && <button type="button" className="ct-all" onClick={() => onPick("all")}>Show everything</button>}
      </div>
      {/* four across, two by two, or one under another; set here so the boxes are never drawn one way and then tidied into another */}
      <ul className="ct-tiles" data-no-balance>
        {tiles.map((t, i) => {
          const Icon = t.icon;
          const drawn = t.count > ROOM ? ROOM - 1 : t.count;
          return (
            <li key={t.key} style={{ "--kc": t.colour, "--i": i }} data-none={t.count === 0 || undefined}>
              <button type="button" aria-pressed={active === t.key} onClick={() => onPick(active === t.key ? "all" : t.key)}>
                <span className="ct-scene" aria-hidden="true">
                  {Array.from({ length: t.count === 0 ? 5 : drawn }, (_, n) => <span key={n} className="ct-chip" style={{ "--n": n }}><Icon size={17} /></span>)}
                  {t.count > ROOM && <span className="ct-chip ct-more" style={{ "--n": drawn }}>+{t.count - drawn}</span>}
                </span>
                <span className="ct-figure"><b className="ct-n"><CountValue>{String(t.value)}</CountValue></b><span className="ct-label">{t.label}</span></span>
                <span className="ct-plain">{t.plain}</span>
                <span className="ct-foot">
                  <i className="ct-bar" aria-hidden="true"><u style={{ "--w": Math.min(1, t.share) }} /></i>
                  <small>{t.count === 0 ? `None in these ${days} days` : active === t.key ? "Showing only these" : "Show only these"}</small>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

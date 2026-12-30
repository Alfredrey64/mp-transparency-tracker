/** @jsxImportSource react */
import { glanceStats } from "../lib/careerGlance";
import { usePhone } from "../lib/usePhone";
import ExpandGrid from "./ExpandGrid";
import "../career.css";

const PATHS = {
  lords: "M4 20h16M6 20V9l6-5 6 5v11M10 20v-5h4v5",
  commons: "M3 21h18M5 21V10M9.5 21V10M14.5 21V10M19 21V10M3 10l9-6 9 6z",
  elections: "M5 12h14v9H5zM9 12l1.5-8h6L15 12M11.5 7.5l1.4 1.3 2.3-2.6",
  gov: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
  shadow: "M7 4h11v12H9M5 8h9v12H5z",
  committees: "M8 11a3 3 0 100-6 3 3 0 000 6zm8 0a3 3 0 100-6 3 3 0 000 6zM3 20c0-3 2-5 5-5s5 2 5 5m-1-4c1-1 2.400-1 4-1 3 0 5 2 5 5",
  party: "M6 21V4M6 5h12l-3 4 3 4H6",
};

// "Career so far" on the Career tab: a tile for each figure, saying the one thing about it that matters, and opening to the dated entries behind it.
// `lede` is the sentences the figures cannot say (the seats, and any time in the Lords) and `foot` the line that places them among other MPs.
export default function CareerGlance({ summary, detail, now, lede = [], foot }) {
  const phone = usePhone();
  const stats = glanceStats(summary, detail, now);
  return (
    <section className="cg" aria-labelledby="cg-title">
      <div className="cg-head">
        <h2 id="cg-title">Career so far</h2>
        {lede.map((line) => <p key={line}>{line}</p>)}
        <p className="cg-hint">Press a tile to see the dates.</p>
      </div>
      <ExpandGrid
        className="cg-tiles" items={stats} itemKey={(t) => t.key} min={phone ? 150 : 250} gap={12}
        label={(t) => `${t.label}: the entries`}
        card={(t, { open, toggle, panelId }) => (
          <div key={t.key} className="cg-tile" data-open={open ? "1" : "0"} data-empty={t.empty ? "1" : "0"} style={{ "--tc": t.colour }}>
            <button type="button" aria-expanded={t.empty ? undefined : open} aria-controls={t.empty ? undefined : panelId} disabled={t.empty} onClick={toggle}>
              <span className="cg-kind">
                <span className="cg-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[t.key]} /></svg></span>
                {t.label}
              </span>
              <span className="cg-value" data-words={t.words ? "1" : undefined}><b>{t.value}</b>{t.unit && <small>{t.unit}</small>}</span>
              <span className="cg-line">{t.line}</span>
              {!t.empty && <i className="cg-chev" aria-hidden="true" />}
            </button>
          </div>
        )}
        panel={(t) => (
          <div className="cg-panel" style={{ "--tc": t.colour }}>
            <h3>{t.label}</h3>
            <ul>
              {t.items.map((e, i) => (
                <li key={`${e.title}-${e.when}-${i}`} data-mark={e.mark}>
                  <b>{e.title}</b>
                  {e.sub && <span>{e.sub}</span>}
                  <span className="cg-when">{e.when}{e.length ? `, ${e.length}` : ""}{e.current && <em>Current</em>}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      />
      {foot && <div className="cg-foot">{foot}</div>}
    </section>
  );
}

import { useState } from "react";
import status from "virtual:data-status";
import { COLORS, FONT_BODY, FONT_DISPLAY, readable } from "../theme";
import Unfold from "./Unfold";
import { longDate, rowStatus, summarise } from "../lib/dataStatus";
import "./datastatus.css";

// Every dataset, when it was last collected or checked, where it came from and whether that last check passed. Groups open on a press; one with something wrong starts open.

const TONE = { ok: "#2F6F4E", failed: "#B5533C", due: "#8A6A12" };

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function headline({ failed, due }) {
  if (!failed && !due) return "Everything passed its last check.";
  return [failed ? `${plural(failed, "dataset")} did not update last time` : "", due ? `${plural(due, "dataset")} ${due === 1 ? "is" : "are"} due a check` : ""].filter(Boolean).join(", and ") + ".";
}

function Mark({ state, children }) {
  return (
    <span className="ds-mark" style={{ color: readable(TONE[state]) }}>
      <span className="ds-dot" style={{ background: TONE[state] }} aria-hidden="true" />
      {children}
    </span>
  );
}

function Row({ row, now }) {
  const { state, word, when } = rowStatus(row, now);
  return (
    <li className="ds-row">
      <div className="ds-what">
        <span className="ds-title" style={{ color: COLORS.ink }}>{row.title}</span>
        {row.publisher && (
          <span className="ds-from">
            From{" "}
            {row.url ? (
              <a href={row.url} target="_blank" rel="noreferrer" style={{ color: COLORS.ink }}>{row.publisher}<span className="sr-only"> (opens in a new tab)</span></a>
            ) : row.publisher}
          </span>
        )}
      </div>
      <div className="ds-state">
        <Mark state={state}>{word}</Mark>
        <span>{when} {longDate(row.date)}</span>
      </div>
    </li>
  );
}

function Group({ group, rows, now }) {
  const counts = summarise(rows, now);
  const wrong = counts.failed + counts.due;
  const [open, setOpen] = useState(wrong > 0);
  const state = counts.failed ? "failed" : counts.due ? "due" : "ok";
  return (
    <div className="ds-group" style={{ borderColor: COLORS.hairline }}>
      <h3 className="ds-h3">
        <button type="button" className="ds-head" aria-expanded={open} onClick={() => setOpen((o) => !o)} style={{ color: COLORS.ink }}>
          <span className="ds-name" style={{ fontFamily: FONT_DISPLAY }}>{group.title}</span>
          <Mark state={state}>{wrong ? `${wrong} of ${rows.length} ${wrong === 1 ? "needs" : "need"} attention` : `${plural(rows.length, group.key === "checks" ? "check" : "dataset")}, all fine`}</Mark>
          <span className="ds-chev" data-open={open} aria-hidden="true">▾</span>
        </button>
      </h3>
      <Unfold open={open}>
        <ul className="ds-list">
          {rows.map((row) => <Row key={row.title} row={row} now={now} />)}
        </ul>
      </Unfold>
    </div>
  );
}

export default function DataStatus() {
  const [now] = useState(() => new Date());
  const counts = summarise(status.rows, now);
  return (
    <div className="ds" style={{ fontFamily: FONT_BODY, color: COLORS.inkSoft }}>
      <p className="ds-summary" style={{ background: COLORS.paper, borderColor: COLORS.hairline, color: COLORS.ink }}>
        <strong>{headline(counts)}</strong>{" "}
        {status.rows.length} datasets and checks listed.{status.ran ? ` The daily refresh last ran on ${longDate(status.ran.slice(0, 10))}.` : ""}
      </p>
      {status.groups.map((group) => (
        <Group key={group.key} group={group} now={now} rows={status.rows.filter((r) => r.group === group.key)} />
      ))}
      <p className="ds-note">
        If a daily source fails, the last good copy stays on the site. A check that is due means nobody has compared that page with its source within the time set for it, not that it is known to be wrong. Records that
        cannot change, such as past election results and boundary maps, are not listed.
      </p>
    </div>
  );
}

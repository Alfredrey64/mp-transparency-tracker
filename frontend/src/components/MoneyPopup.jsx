/** @jsxImportSource react */
import { useRef } from "react";
import { createPortal } from "react-dom";
import SERIES from "../data/taxSeries.json";
import BANDS from "../data/taxBands.json";
import { inUnit } from "../lib/flowLayout";
import { rateNow, sayRate, sayBn, longDay } from "../lib/moneyRates";
import { useDialog } from "../lib/useDialog";
import { useExit } from "../lib/useExit";
import CloseX from "./CloseX";
import "../moneypop.css";

function Parts({ list, id, say }) {
  const most = Math.max(...list.parts.map((p) => p[1]));
  return (
    <section>
      <h3 id={id}>{list.title ?? "What it is made of"}</h3>
      <ul className="mp-parts" aria-labelledby={id}>
        {list.parts.map(([label, bn, note]) => (
          <li key={label}>
            <span className="mp-part"><span>{label}</span><b>{say(bn)}</b></span>
            <span className="mp-track" aria-hidden="true"><i style={{ width: `${(bn / most) * 100}%` }} /></span>
            {note && <small>{note}</small>}
          </li>
        ))}
      </ul>
      {list.note && <p className="mp-small">{list.note}</p>}
    </section>
  );
}

// What one ribbon of the money diagram stands for: what it is, how it works, the rates in force today and what is inside the figure.
export default function MoneyPopup({ item, side, model, onClose, returnFocusRef }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const [closing, close] = useExit(onClose);
  useDialog({ open: true, onClose: close, panelRef, returnFocusRef, initialFocusRef: closeRef });
  const d = model.details[item.key];
  const scale = { total: model.total, household: model.household };
  const today = new Date().toISOString().slice(0, 10);
  const year = Number(today.slice(0, 4)) - (today.slice(5) < "04-06" ? 1 : 0);
  const bands = BANDS.filter((b) => b.y <= year).at(-1);
  const rates = (d.rates ?? []).map(([label, key, as]) => ({ label, as, ...(key === "bands.higherRate" ? { value: bands?.higherRate, next: null } : rateNow(SERIES[key], today)) })).filter((r) => r.value != null);
  const spending = side === "out";

  return createPortal(
    <div className="mp-layer" data-closing={closing || undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div ref={panelRef} className="mp-box" role="dialog" aria-modal="true" aria-labelledby="mp-h" tabIndex={-1} style={{ "--c": item.color }}>
        <header className="mp-top">
          <div>
            <p className="mp-side">{spending ? "Money going out" : item.key === "borrowing" ? "Money borrowed" : "Money coming in"}, {model.period}</p>
            <h2 id="mp-h">{item.name}</h2>
          </div>
          <button ref={closeRef} type="button" className="mp-x" aria-label="Close" onClick={close}><CloseX size={16} /></button>
        </header>
        <div className="mp-body">
          <dl className="mp-figures">
            <div><dt>In all</dt><dd>{model.say ? model.say(item.amountBn) : inUnit("bn", item.amountBn, scale)}</dd></div>
            <div><dt>Out of each £1</dt><dd>{inUnit("pence", item.amountBn, scale)}</dd></div>
            {model.household && <div><dt>{model.householdLabel ?? "For each household"}</dt><dd>{inUnit("household", item.amountBn, scale)}</dd></div>}
          </dl>
          <section>
            <h3>What it is</h3>
            <p>{d.what}</p>
          </section>
          <section>
            <h3>{spending ? "How it is spent" : item.key === "borrowing" ? "How it works" : model.howIn ?? "How it is collected"}</h3>
            {d.how.map((line) => <p key={line}>{line}</p>)}
          </section>
          {rates.length > 0 && (
            <section>
              <h3>The rates today</h3>
              <table className="mp-rates">
                <tbody>
                  {rates.map((r) => (
                    <tr key={r.label}>
                      <th scope="row">{r.label}</th>
                      <td><b>{sayRate(r.value, r.as)}</b>{r.next && <small>{sayRate(r.next.value, r.as)} from {longDay(r.next.date)}</small>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {d.ratesNote && <p className="mp-small">{d.ratesNote}</p>}
            </section>
          )}
          {d.lists.map((list, i) => <Parts key={list.title ?? i} list={list} id={`mp-l${i}`} say={model.say ?? sayBn} />)}
          {d.link && <p><a className="mp-go" href={`#${d.link[0]}`} onClick={close}>{d.link[1]}</a></p>}
          <footer className="mp-sources">
            <h3>Where this comes from</h3>
            <ul>{d.sources.map(([name, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{name}<span className="sr-only"> (opens in a new tab)</span></a></li>)}</ul>
          </footer>
        </div>
      </div>
    </div>,
    document.body,
  );
}

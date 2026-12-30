/** @jsxImportSource react */
import { useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { BORROWING_BN, CATEGORIES, MONEY_IN, PER_HOUSEHOLD, RECEIPTS_BN, TOTAL_BN, YEAR } from "../data/publicSpending";
import { DETAILS } from "../data/moneyDetails";
import { flowLayout, inUnit, ribbon } from "../lib/flowLayout";
import { useStage } from "../lib/useStage";
import FlowDashes from "./FlowDashes";
import { lowData } from "../lib/lowData";
import MoneyPopup from "./MoneyPopup";
import { hugLabels } from "../lib/hugLabels";
import "../moneyflow.css";

// Money in on the left, money out on the right, as flowing ribbons whose thickness is the amount. Press a ribbon or its label and a box says what it is (MoneyPopup).
// The amounts can be read three ways.

const UNITS = [["bn", "£ billions"], ["pence", "Out of each £1"], ["household", "For each household"]];
const SHORT = { welfare: "Welfare and pensions", otherAme: "Other managed spending", otherDept: "Other departments", capital: "Investment", debt: "Debt interest" };
const PENCE = Math.round((MONEY_IN[0].amountBn / TOTAL_BN) * 100);

// The whole UK public sector. Another body's money can be drawn the same way by giving `model` (data/councilMoney.js does, for English councils).
const PUBLIC = {
  in: MONEY_IN,
  out: [...CATEGORIES].sort((a, b) => b.amountBn - a.amountBn).map((c) => ({ ...c, shortName: SHORT[c.key] })),
  total: TOTAL_BN,
  household: PER_HOUSEHOLD,
  units: UNITS,
  details: DETAILS,
  period: `${YEAR} forecast`,
  title: `Income tax and National Insurance pay for about ${PENCE}p of every £1 spent`,
  intro: `Money in and money out, the whole UK public sector, ${YEAR} forecast. The thicker the ribbon, the more money. Press a ribbon or a label to find out what it is.`,
  foot: `${inUnit("bn", RECEIPTS_BN, {})} is collected. The other ${inUnit("bn", BORROWING_BN, {})} is borrowed.`,
};

export default function MoneyFlow({ model = PUBLIC }) {
  const [ref, width, seen] = useStage();
  const [hover, setHover] = useState(null);
  const [paused, setPaused] = useState(false);
  const [unit, setUnit] = useState("bn");
  const [open, setOpen] = useState(null); // the ribbon whose box is showing
  const buttons = useRef({}); // each label, so focus can go back to it when its box closes
  const opener = useRef(null);
  const { in: IN, out: OUT, total } = model;
  const SCALE = { total, household: model.household };
  const amount = (n) => (unit === "bn" && model.say ? model.say(n) : inUnit(unit, n, SCALE));
  const show = (key) => { opener.current = buttons.current[key] ?? null; setHover(null); setOpen(key); };
  const still = useReducedMotion() || lowData() || (typeof document !== "undefined" && document.documentElement.hasAttribute("data-calm"));
  const narrow = width < 640;
  // the shading behind a label fits its words, however they wrap
  useLayoutEffect(() => hugLabels(ref.current), [ref, width, unit]);
  const size = narrow ? { solid: 440, slot: 48, gap: 5 } : { solid: 520, slot: 40, gap: 6 };
  const layout = flowLayout(IN.map((s) => s.amountBn), OUT.map((s) => s.amountBn), size);
  // on a narrow screen the ribbons take the whole width and the words sit on them; elsewhere the words have a column each side
  const labelW = narrow ? 0 : Math.min(230, Math.round(width * 0.22));
  const bar = narrow ? 4 : 7, core = narrow ? 8 : 12;
  const xl = labelW, xr = width - labelW - bar, xm = Math.round(width / 2 - core / 2);
  const lit = open ?? hover;
  const nameOf = (s) => (s.key === "borrowing" ? "Borrowing" : s.shortName ?? s.label);
  const opened = [...IN, ...OUT].find((s) => s.key === open);
  const state = (key) => (lit ? (lit === key ? "on" : "off") : undefined);

  const side = (items, nodes, from) => items.map((s, i) => {
    const node = nodes[i];
    const [x0, y0, x1, y1] = from === "in" ? [xl + bar, node.y, xm, node.mid] : [xm + core, node.mid, xr, node.y];
    return (
      <g key={s.key} className="mfl-flow" data-state={state(s.key)} data-borrowed={s.key === "borrowing" ? "1" : undefined} style={{ "--c": s.color }}
        onPointerEnter={() => setHover(s.key)} onPointerLeave={() => setHover(null)} onClick={() => show(s.key)}>
        <path className="mfl-ribbon" d={ribbon(x0, y0, x1, y1, node.h)} />
        <FlowDashes x0={x0} y0={y0} x1={x1} y1={y1} h={node.h} seed={i + (from === "in" ? 0 : 20)} />
        <rect className="mfl-bar" x={from === "in" ? xl : xr} y={node.y} width={bar} height={node.h} rx="1.5" />
      </g>
    );
  });

  return (
    <figure className="mfl" data-still={still ? "1" : undefined} data-run={!still && !paused && seen ? "1" : "0"}>
      <figcaption className="mfl-head">
        <b>{model.title}</b>
        <span>{model.intro}</span>
      </figcaption>
      <div className="mfl-units" role="group" aria-label="Show the amounts as">
        {model.units.map(([key, label]) => <button key={key} type="button" aria-pressed={unit === key} onClick={() => setUnit(key)}>{label}</button>)}
      </div>
      <div className="mfl-totals" data-cols={narrow ? undefined : "1"} style={{ "--lw": `${labelW}px` }}>
        <p><span><small>Money in</small> <b>{amount(total)}</b></span></p>
        <p><span><small>Money out</small> <b>{amount(total)}</b></span></p>
      </div>
      <div ref={ref} className="mfl-stage" data-over={narrow ? "1" : undefined} style={{ height: layout.height }}>
        {width > 0 && (
          <>
            <svg width={width} height={layout.height} viewBox={`0 0 ${width} ${layout.height}`} aria-hidden="true" focusable="false">
              {side(IN, layout.left, "in")}
              {side(OUT, layout.right, "out")}
              <rect className="mfl-core" x={xm} y={layout.left[0].mid} width={core} height={total * layout.perUnit} rx="2" />
            </svg>
            <ul className="mfl-labels" data-side="in" aria-label="Money in">
              {IN.map((s, i) => (
                <li key={s.key} data-state={state(s.key)} style={{ top: layout.left[i].y + layout.left[i].h / 2, width: narrow ? Math.round(width * 0.43) : labelW - 8, "--c": s.color }} onPointerEnter={() => setHover(s.key)} onPointerLeave={() => setHover(null)}>
                  <button type="button" ref={(el) => { buttons.current[s.key] = el; }} aria-haspopup="dialog" data-open={open === s.key ? "1" : undefined} onClick={() => show(s.key)} onFocus={() => setHover(s.key)} onBlur={() => setHover(null)}>
                    <b>{amount(s.amountBn)}</b> <span>{narrow ? s.short : s.label}</span>
                  </button>
                </li>
              ))}
            </ul>
            <ul className="mfl-labels" data-side="out" aria-label="Money out">
              {OUT.map((s, i) => (
                <li key={s.key} data-state={state(s.key)} style={{ top: layout.right[i].y + layout.right[i].h / 2, width: narrow ? Math.round(width * 0.43) : labelW - 8, "--c": s.color }}>
                  <button type="button" ref={(el) => { buttons.current[s.key] = el; }} aria-haspopup="dialog" data-open={open === s.key ? "1" : undefined} onClick={() => show(s.key)} onPointerEnter={() => setHover(s.key)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(s.key)} onBlur={() => setHover(null)}>
                    <b>{amount(s.amountBn)}</b> <span>{s.shortName ?? s.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <div className="mfl-foot">
        <p>{model.foot}</p>
        {!still && <button type="button" onClick={() => setPaused((p) => !p)}>{paused ? "Play the flow" : "Pause the flow"}</button>}
      </div>
      {opened && <MoneyPopup item={{ ...opened, name: nameOf(opened) }} side={IN.some((s) => s.key === open) ? "in" : "out"} model={model} onClose={() => setOpen(null)} returnFocusRef={opener} />}
    </figure>
  );
}

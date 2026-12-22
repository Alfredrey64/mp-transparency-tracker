/** @jsxImportSource react */
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { BORROWING_BN, CATEGORIES, MONEY_IN, PER_HOUSEHOLD, RECEIPTS_BN, TOTAL_BN, YEAR } from "../data/publicSpending";
import { flowLayout, inUnit, lane, ribbon } from "../lib/flowLayout";
import { lowData } from "../lib/lowData";
import MoneyPopup from "./MoneyPopup";
import "../moneyflow.css";

// Money in on the left, money out on the right, as flowing ribbons whose thickness is the amount. Press a ribbon or its label and a box says what it is (MoneyPopup).
// The amounts can be read three ways, and whatever is pointed at or pressed is spelled out in a sentence under the picture.

const SCALE = { total: TOTAL_BN, household: PER_HOUSEHOLD };
const UNITS = [["bn", "£ billions"], ["pence", "Out of each £1"], ["household", "For each household"]];
const bn = (n) => inUnit("bn", n, SCALE);
const IN = MONEY_IN;
const OUT = [...CATEGORIES].sort((a, b) => b.amountBn - a.amountBn);
const SHORT = { welfare: "Welfare and pensions", otherAme: "Other managed spending", otherDept: "Other departments", capital: "Investment", debt: "Debt interest" };
const PENCE = Math.round((MONEY_IN[0].amountBn / TOTAL_BN) * 100);

// The width the picture has to work with, and whether it is on screen.
function useStage() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    setWidth(el.clientWidth);
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => setWidth(el.clientWidth));
    ro?.observe(el);
    let io = null;
    if (typeof IntersectionObserver === "undefined") setSeen(true);
    else { io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); io.observe(el); }
    return () => { ro?.disconnect(); io?.disconnect(); };
  }, []);
  return [ref, width, seen];
}

// Little dashes that travel along a ribbon: a few lanes of them, more in a thicker ribbon.
function Dashes({ x0, y0, x1, y1, h, seed }) {
  const n = Math.max(1, Math.floor(h / 13));
  return Array.from({ length: n }, (_, i) => {
    const at = ((i + 0.5) / n) * h;
    return <path key={i} className="mfl-dash" d={lane(x0, y0 + at, x1, y1 + at)} strokeWidth={Math.min(2.4, Math.max(1, h * 0.6))} style={{ animationDelay: `${-(((seed * 7 + i * 13) % 29) / 29) * 3.2}s` }} />;
  });
}

export default function MoneyFlow() {
  const [ref, width, seen] = useStage();
  const [hover, setHover] = useState(null);
  const [paused, setPaused] = useState(false);
  const [unit, setUnit] = useState("bn");
  const [open, setOpen] = useState(null); // the ribbon whose box is showing
  const buttons = useRef({}); // each label, so focus can go back to it when its box closes
  const opener = useRef(null);
  const amount = (n) => inUnit(unit, n, SCALE);
  const show = (key) => { opener.current = buttons.current[key] ?? null; setHover(null); setOpen(key); };
  const still = useReducedMotion() || lowData() || (typeof document !== "undefined" && document.documentElement.hasAttribute("data-calm"));
  const narrow = width < 640;
  const size = narrow ? { solid: 340, slot: 48, gap: 4 } : { solid: 520, slot: 40, gap: 6 };
  const layout = flowLayout(IN.map((s) => s.amountBn), OUT.map((s) => s.amountBn), size);
  const labelW = narrow ? Math.round(width * 0.31) : Math.min(230, Math.round(width * 0.22));
  const bar = narrow ? 4 : 7, core = narrow ? 8 : 12;
  const xl = labelW, xr = width - labelW - bar, xm = Math.round(width / 2 - core / 2);
  const lit = open ?? hover;
  const source = IN.find((s) => s.key === lit);
  const spend = OUT.find((s) => s.key === lit);
  const told = source ?? spend;
  const nameOf = (s) => (s.key === "borrowing" ? "Borrowing" : SHORT[s.key] ?? s.label);
  const opened = [...IN, ...OUT].find((s) => s.key === open);
  const state = (key) => (lit ? (lit === key ? "on" : "off") : undefined);

  const side = (items, nodes, from) => items.map((s, i) => {
    const node = nodes[i];
    const [x0, y0, x1, y1] = from === "in" ? [xl + bar, node.y, xm, node.mid] : [xm + core, node.mid, xr, node.y];
    return (
      <g key={s.key} className="mfl-flow" data-state={state(s.key)} data-borrowed={s.key === "borrowing" ? "1" : undefined} style={{ "--c": s.color }}
        onPointerEnter={() => setHover(s.key)} onPointerLeave={() => setHover(null)} onClick={() => show(s.key)}>
        <path className="mfl-ribbon" d={ribbon(x0, y0, x1, y1, node.h)} />
        <Dashes x0={x0} y0={y0} x1={x1} y1={y1} h={node.h} seed={i + (from === "in" ? 0 : 20)} />
        <rect className="mfl-bar" x={from === "in" ? xl : xr} y={node.y} width={bar} height={node.h} rx="1.5" />
      </g>
    );
  });

  return (
    <figure className="mfl" data-still={still ? "1" : undefined} data-run={!still && !paused && seen ? "1" : "0"}>
      <figcaption className="mfl-head">
        <b>Income tax and National Insurance pay for about {PENCE}p of every £1 spent</b>
        <span>Money in and money out, the whole UK public sector, {YEAR} forecast. The thicker the ribbon, the more money.</span>
      </figcaption>
      <div className="mfl-units" role="group" aria-label="Show the amounts as">
        {UNITS.map(([key, label]) => <button key={key} type="button" aria-pressed={unit === key} onClick={() => setUnit(key)}>{label}</button>)}
      </div>
      <div className="mfl-totals">
        <span>In: {amount(TOTAL_BN)}</span>
        <span>Out: {amount(TOTAL_BN)}</span>
      </div>
      <div ref={ref} className="mfl-stage" style={{ height: layout.height }}>
        {width > 0 && (
          <>
            <svg width={width} height={layout.height} viewBox={`0 0 ${width} ${layout.height}`} aria-hidden="true" focusable="false">
              {side(IN, layout.left, "in")}
              {side(OUT, layout.right, "out")}
              <rect className="mfl-core" x={xm} y={layout.left[0].mid} width={core} height={TOTAL_BN * layout.perUnit} rx="2" />
            </svg>
            <ul className="mfl-labels" data-side="in" aria-label="Money in">
              {IN.map((s, i) => (
                <li key={s.key} data-state={state(s.key)} style={{ top: layout.left[i].y + layout.left[i].h / 2, width: labelW - 8, "--c": s.color }} onPointerEnter={() => setHover(s.key)} onPointerLeave={() => setHover(null)}>
                  <button type="button" ref={(el) => { buttons.current[s.key] = el; }} aria-haspopup="dialog" data-open={open === s.key ? "1" : undefined} onClick={() => show(s.key)} onFocus={() => setHover(s.key)} onBlur={() => setHover(null)}>
                    <b>{amount(s.amountBn)}</b> <span>{narrow ? s.short : s.label}</span>
                  </button>
                </li>
              ))}
            </ul>
            <ul className="mfl-labels" data-side="out" aria-label="Money out">
              {OUT.map((s, i) => (
                <li key={s.key} data-state={state(s.key)} style={{ top: layout.right[i].y + layout.right[i].h / 2, width: labelW - 8, "--c": s.color }}>
                  <button type="button" ref={(el) => { buttons.current[s.key] = el; }} aria-haspopup="dialog" data-open={open === s.key ? "1" : undefined} onClick={() => show(s.key)} onPointerEnter={() => setHover(s.key)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(s.key)} onBlur={() => setHover(null)}>
                    <b>{amount(s.amountBn)}</b> <span>{SHORT[s.key] ?? s.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <p className="mfl-told" style={told ? { "--c": told.color } : undefined} data-on={told ? "1" : undefined}>
        {told ? (
          <>
            <b>{nameOf(told)}</b>
            {told.key === "borrowing" ? " makes up " : source ? " brings in " : " takes "}
            {bn(told.amountBn)}: {inUnit("pence", told.amountBn, SCALE)} of every £1, or about {inUnit("household", told.amountBn, SCALE)} for each household.
          </>
        ) : "Press any ribbon or label to find out what it is."}
      </p>
      <div className="mfl-foot">
        <p>{bn(RECEIPTS_BN)} is collected. The other {bn(BORROWING_BN)} is borrowed.</p>
        {!still && <button type="button" onClick={() => setPaused((p) => !p)}>{paused ? "Play the flow" : "Pause the flow"}</button>}
      </div>
      {opened && <MoneyPopup item={{ ...opened, name: nameOf(opened) }} side={source ? "in" : "out"} onClose={() => setOpen(null)} returnFocusRef={opener} />}
    </figure>
  );
}

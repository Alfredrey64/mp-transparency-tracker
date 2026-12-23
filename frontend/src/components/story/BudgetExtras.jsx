/** @jsxImportSource react */
import { useState } from "react";
import { currentRates } from "../../lib/currentRates";

// Under the words for each Budget change: three figures to take away, or a slider to try it with your own number. Every sum here is shown with what it assumes.

const pounds = (n, dp = 0) => `£${n.toLocaleString("en-GB", { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;
const FACTS = {
  rates: (now) => [[now.income, "Basic rate of income tax"], [now.ni, "Main rate of employee National Insurance"], [now.vat, "Standard rate of VAT"]],
  power: () => [["About £50", "Expected off the price cap"], ["April 2027", "When the cap is expected to reflect it"], ["July 2027", "How far the VAT cut now runs"]],
  payment: () => [["£100", "For each household that qualifies"], ["A to D", "Council tax bands in England"], ["£2.6 billion", "The cost the Treasury puts on it"]],
  bank: () => [["3% to 6%", "The surcharge on banks’ profits"], ["15 months", "From 1 January 2027 to 31 March 2028"], ["Also up", "Tax on property and savings income"]],
};

function Slider({ label, min, max, step, start, show, result, note }) {
  const [value, setValue] = useState(start);
  const out = result(value);
  return (
    <div className="bh-try">
      <label>
        <span>{label} <b>{show(value)}</b></span>
        <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={`${show(value)}: ${out.big}, ${out.small}`} onChange={(e) => setValue(Number(e.target.value))} />
      </label>
      <p className="bh-out" aria-live="polite"><b>{out.big}</b> <span>{out.small}</span></p>
      <p className="bh-note">{note}</p>
    </div>
  );
}

export default function BudgetExtra({ name }) {
  if (name === "pay") {
    return <Slider label="Pay before the rise, a year:" min={5000} max={30000} step={500} start={20000} show={(v) => pounds(v)}
      result={(v) => ({ big: pounds(v * 1.039), small: `a year, which is ${pounds(v * 0.039)} more` })}
      note="Try your own figure. This is pay before tax, for someone on the minimum rate who works the same hours." />;
  }
  if (name === "fuel") {
    return <Slider label="Litres you put in:" min={10} max={90} step={5} start={50} show={(v) => `${v} litres`}
      result={(v) => ({ big: pounds(v * 0.05, 2), small: "less fuel duty than without the cut" })}
      note="5p for every litre. The pump price also depends on what fuel costs that day." />;
  }
  const facts = FACTS[name]?.(currentRates()).filter(([big]) => big);
  if (!facts?.length) return null;
  return <dl className="bh-facts">{facts.map(([big, small]) => <div key={small}><dt>{small}</dt><dd>{big}</dd></div>)}</dl>;
}

/** @jsxImportSource react */
import MoneyFlow from "../MoneyFlow";
import "../../dated.css";
import { COUNCIL_DETAILS, COUNCIL_IN, COUNCIL_OUT, ENDS, SERVICES, TOTAL } from "../../data/councilMoney";
import { upTo } from "../../lib/dated";

// Where English councils' money comes from (left) and what it goes on (right). Press either side for what is in it.
const MODEL = {
  in: COUNCIL_IN,
  out: COUNCIL_OUT,
  total: TOTAL,
  units: [["bn", "£ billions"], ["pence", "Out of each £1"]],
  details: COUNCIL_DETAILS,
  period: "2026-27 budgets",
  say: (n) => `£${n.toFixed(1)}bn`,
  title: "Where council money comes from, and where it goes",
  intro: "English local authorities’ budgets for 2026-27, including police and fire authorities. The thicker the ribbon, the more money. Press a ribbon or a label to see what is in it.",
  foot: `£${SERVICES}bn is budgeted for services. Figures are rounded, so they may not add up exactly.`,
};

export default function CouncilFlow() {
  const over = upTo(ENDS, "", "The 2026-27 financial year has ended. These were its budgets, not this year’s.");
  return (
    <>
      {over && <p className="dp-note" role="note">{over}</p>}
      <MoneyFlow model={MODEL} />
    </>
  );
}

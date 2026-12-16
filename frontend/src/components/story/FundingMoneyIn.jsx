/** @jsxImportSource react */
import { useEffect, useState } from "react";
import { SplitBar } from "./FundingCharts";
import Loading from "../Loading";
import { computeMoneyIn } from "../../lib/fundingMoneyIn";

// Where the government's money comes from, and how it compares with what it spends: the last twelve months of the Office for National Statistics' public sector finances, taken from the series the site already holds (src/data/ons/tax.json). Nothing is typed in by hand, so the figures move on when the ONS publishes.
//   receipts   public sector total current receipts, monthly
//   paye / sa  income tax collected through pay and through self assessment, monthly
//   nics       National Insurance contributions, monthly
//   spending   total managed expenditure, monthly
//   vat / corp quarterly series, shown with the quarters they cover

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const bn = (v) => `£${Math.round(v / 1000).toLocaleString("en-GB")}bn`;
const monthName = (period) => { const [y, m] = period.split("-"); return `${MONTHS[Number(m) - 1]} ${y}`; };
const quarterName = (q) => { const [y, n] = q.split("-Q"); return `${["January to March", "April to June", "July to September", "October to December"][Number(n) - 1]} ${y}`; };

export default function FundingMoneyIn({ colour }) {
  const [data, setData] = useState(undefined);
  useEffect(() => {
    let on = true;
    import("../../data/ons/tax.json").then((m) => on && setData(computeMoneyIn(m.default.series))).catch(() => on && setData(null));
    return () => { on = false; };
  }, []);
  if (data === undefined) return <div style={{ minHeight: 260 }}><Loading compact /></div>;
  if (!data) return <p className="st-prose">The latest public finance figures did not load. Reload the page to try again.</p>;
  const { end, total, income, nics, rest, spending, gap } = data;
  const facts = [
    { label: "Collected", value: bn(total), note: `All current receipts in the twelve months to ${monthName(end)}.` },
    { label: "Spent", value: bn(spending), note: "Total managed expenditure over the same twelve months." },
    { label: gap >= 0 ? "Borrowed, about" : "Left over, about", value: bn(Math.abs(gap)), note: gap >= 0 ? "Spending was more than the money collected, so the difference is borrowed." : "More was collected than spent." },
  ];
  if (data.vat) facts.push({ label: "VAT", value: bn(data.vat.value), note: `The four quarters ending in ${quarterName(data.vat.last)}.` });
  if (data.corp) facts.push({ label: "Corporation tax", value: bn(data.corp.value), note: `The four quarters ending in ${quarterName(data.corp.last)}.` });
  return (
    <div>
      <SplitBar
        label={`Where the government's money came from in the twelve months to ${monthName(end)}: income tax, National Insurance and everything else`}
        parts={[
          { label: "Income tax", value: income, text: bn(income), colour: colour },
          { label: "National Insurance", value: nics, text: bn(nics), colour: "#C88A1E" },
          { label: "Everything else: VAT, company profits tax, business rates, council tax and more", value: rest, text: bn(rest), colour: "#6B7A90" },
        ]}
        note="Pounds of the day, not adjusted for inflation. The Office for National Statistics publishes these every month, and this page uses its latest figures."
      />
      <dl className="st-facts" style={{ "--vl": Math.max(...facts.map((f) => f.value.length)), marginTop: 18 }}>
        {facts.map((f, i) => (
          <div key={f.label} style={{ "--tc": colour, "--i": i }}>
            <dt>{f.label}</dt>
            <dd><span className="st-v">{f.value}</span></dd>
            <dd className="st-fnote">{f.note}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

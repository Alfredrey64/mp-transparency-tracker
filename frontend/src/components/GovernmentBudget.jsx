import { COLORS, FONT_BODY, PAGE_PADDING, TEXT_WIDTH } from "../theme";
import { PageHeader } from "./shared";
import { IconBudget } from "./icons";

import MoneyFlow from "./MoneyFlow";
import DatedPicture from "./DatedPicture";
import { BUDGET_SHOWN } from "../lib/dated";

// `embedded` is for the Taxes page, which already has its own heading and width.
export default function GovernmentBudget({ embedded = false }) {
  return (
    <div style={embedded ? { marginTop: 8 } : { maxWidth: 1100, margin: "0 auto", padding: PAGE_PADDING }}>
      {!embedded && (
        <PageHeader
          icon={IconBudget}
          kicker="Government Budget"
          title="Where taxes go"
          subtitle="The UK public sector is due to spend about £1,449bn in 2026-27, roughly £50,000 per household. Press any ribbon to find out what it is."
        />
      )}
      {embedded && (
        <p style={{ fontFamily: FONT_BODY, fontSize: 15, lineHeight: 1.6, color: COLORS.inkSoft, margin: "0 0 4px", maxWidth: TEXT_WIDTH }}>
          The UK public sector is due to spend about £1,449bn in 2026-27, roughly £50,000 per household. Press any ribbon to find out what it is.
        </p>
      )}

      <div
        style={{
          background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 12,
          padding: "14px 18px", marginTop: embedded ? 14 : 24, marginBottom: 28,
          fontFamily: FONT_BODY, fontSize: 13, lineHeight: 1.6, color: COLORS.inkSoft,
        }}
      >
        These are forecasts for 2026-27 from the Office for Budget Responsibility, made at the October 2026 Budget:
        its brief guide to the public finances for spending, total receipts, income tax with National Insurance and VAT,
        and its Economic and fiscal outlook for the other taxes. "Other departmental spending", "other annually managed
        spending" and "all other taxes and income" are our own arithmetic remainders, not published lines. See <strong style={{ color: COLORS.ink }}>Data & Methodology</strong> for the full picture.
      </div>

      <DatedPicture shown={BUDGET_SHOWN} name="the Budget 2026 forecast" ends="2027-04-05" endedSay="The 2026-27 tax year has ended. These are the forecast figures for that year, made in October 2026, not this year’s.">
        <MoneyFlow />
      </DatedPicture>
    </div>
  );
}

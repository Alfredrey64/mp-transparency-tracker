import { useState } from "react";
import { m as motion, AnimatePresence } from "motion/react";
import { COLORS, FONT_DISPLAY, FONT_BODY, PAGE_PADDING, readable, TEXT_WIDTH } from "../theme";
import { PageHeader } from "./shared";
import { IconBudget } from "./icons";

import { CATEGORIES, PER_HOUSEHOLD, TOTAL_BN } from "../data/publicSpending";
import MoneyFlow from "./MoneyFlow";
import DatedPicture from "./DatedPicture";
import { BUDGET_SHOWN } from "../lib/dated";

function formatBn(n) {
  return `£${n.toLocaleString()}bn`;
}

function formatHousehold(amountBn) {
  const value = Math.round((amountBn / TOTAL_BN) * PER_HOUSEHOLD / 10) * 10;
  return `£${value.toLocaleString()}`;
}

// `embedded` is for the Taxes page, which already has its own heading and width.
export default function GovernmentBudget({ embedded = false }) {
  const [activeKey, setActiveKey] = useState(null);

  const found = CATEGORIES.find((c) => c.key === activeKey);
  const active = found ? { ...found, pct: (found.amountBn / TOTAL_BN) * 100 } : null;

  function select(key) {
    setActiveKey((prev) => (prev === key ? null : key));
  }

  return (
    <div style={embedded ? { marginTop: 8 } : { maxWidth: 1100, margin: "0 auto", padding: PAGE_PADDING }}>
      {!embedded && (
        <PageHeader
          icon={IconBudget}
          kicker="Government Budget"
          title="Where taxes go"
          subtitle="The UK public sector is due to spend about £1,449bn in 2026-27, roughly £50,000 per household. Tap any kind of spending to explore it."
        />
      )}
      {embedded && (
        <p style={{ fontFamily: FONT_BODY, fontSize: 15, lineHeight: 1.6, color: COLORS.inkSoft, margin: "0 0 4px", maxWidth: TEXT_WIDTH }}>
          The UK public sector is due to spend about £1,449bn in 2026-27, roughly £50,000 per household. Tap any kind of spending to explore it.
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
        <MoneyFlow selected={activeKey} onSelect={select} />
      </DatedPicture>

      <AnimatePresence mode="wait">
        {active ? (
          <motion.div
            key={active.key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            style={{
              background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderLeft: `4px solid ${active.color}`,
              borderRadius: 12, padding: 24,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap", marginBottom: 10 }}>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, color: COLORS.ink }}>{active.label}</div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, color: readable(active.color) }}>{formatBn(active.amountBn)}</div>
                <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: COLORS.inkSoft }}>{active.pct.toFixed(1)}% of total spending</div>
              </div>
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 15, color: COLORS.ink, lineHeight: 1.6, marginBottom: 10 }}>
              {active.summary}
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft, lineHeight: 1.65, marginBottom: 16 }}>
              {active.detail}
            </div>

            <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 11, color: COLORS.inkSoft, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
              What's inside this category
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 16 }}>
              {active.breakdown.map((b, i) => (
                <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <span style={{ marginTop: 7, width: 5, height: 5, borderRadius: "50%", background: active.color, flexShrink: 0 }} />
                  <span style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.ink, lineHeight: 1.5 }}>{b}</span>
                </div>
              ))}
            </div>

            <div style={{ background: `${active.color}0d`, borderRadius: 10, padding: "12px 14px", marginBottom: 16, fontFamily: FONT_BODY, fontSize: 13, color: COLORS.ink, lineHeight: 1.55 }}>
              <strong>For context:</strong> {active.didYouKnow}
            </div>

            <div style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft, borderTop: `1px solid ${COLORS.hairline}`, paddingTop: 12 }}>
              Roughly <strong style={{ color: COLORS.ink }}>{formatHousehold(active.amountBn)}</strong> of the
              £50,000 of public spending for each UK household goes here.
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              border: `1px dashed ${COLORS.hairline}`, borderRadius: 12, padding: 24, textAlign: "center",
              fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft,
            }}
          >
            Press a kind of spending on the right of the picture to see what it is spent on.
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

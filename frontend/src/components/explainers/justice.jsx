/** @jsxImportSource react */
import ExplainerPage from "../story/ExplainerPage";
import { JusticeScene } from "../story/ServiceArt";
import { JusticeChain, QueueDots, PrisonProjection } from "../story/JusticeArt";
import { IconJustice } from "../newIcons";
import { JUSTICE, FIGURES_READ, checkedOn, fmtN, pctChange } from "../../data/justiceFigures";

const { courts: C, prisons: P, police: PO } = JUSTICE;
const pct = (a, b) => `${pctChange(a, b) > 0 ? "+" : ""}${pctChange(a, b)}%`;

const PAGE = {
  icon: IconJustice,
  kicker: "Numbers",
  title: "Courts, police and prisons",
  subtitle: "The justice system in England and Wales has three parts that each depend on the others: police catch and charge, courts decide, and prisons hold. This page shows where the latest official figures say the pressure is.",
  lead: <JusticeChain />,
  why: { colour: "#5A7FA6", text: "A crime only has a consequence if someone is charged, a court hears the case in a reasonable time and there is a place for the person if they are sentenced. A queue at one stage is felt at the others." },
  chapters: [
    {
      title: C.title,
      lede: C.lede,
      colour: "#9C3B3B",
      blocks: [
        { duo: { beforeName: C.beforeName, afterName: C.afterName, items: [
          { label: "Crown Court: open cases", before: C.crownBefore, after: C.crown, beforeText: fmtN(C.crownBefore), afterText: fmtN(C.crown) },
          { label: "Magistrates' courts: open cases", before: C.magsBefore, after: C.mags, beforeText: fmtN(C.magsBefore), afterText: fmtN(C.mags) },
        ], max: Math.ceil(Math.max(C.mags, C.magsBefore) / 100000) * 100000, note: C.duoNote } },
        { facts: [
          { label: "Crown Court cases open for a year or more", value: fmtN(C.crownLong), note: C.longNote },
          { label: C.queueLabel, value: pct(C.crownBefore, C.crown), note: `From ${fmtN(C.crownBefore)} to ${fmtN(C.crown)} open cases.` },
        ] },
        { node: <QueueDots /> },
        { text: [
          ...(C.flow ? [C.flow] : []),
          "A long wait is a delay for victims, witnesses and defendants alike.",
        ] },
      ],
    },
    {
      title: "Prisons",
      lede: P.lede,
      colour: "#6E4B6E",
      blocks: [
        { facts: [
          { label: `Prisoners on ${P.asAt}`, value: fmtN(P.population), note: P.note },
          { label: `First prison receptions, ${P.receptionsPeriod}`, value: fmtN(P.receptions), note: P.receptionsNote },
        ] },
        { node: <PrisonProjection /> },
        { text: [<>The Ministry of Justice also publishes weekly prison population figures, and five-year projections. The <a href="#/crime">crime</a> page covers recorded crime.</>] },
      ],
    },
    {
      title: "Police",
      lede: PO.lede,
      colour: "#3F7D5C",
      blocks: [
        { duo: { beforeName: "Earlier", afterName: PO.asAt, items: [
          { label: `Police officers, against the ${PO.peakAsAt} peak`, before: PO.peak, after: PO.officers, beforeText: fmtN(PO.peak), afterText: fmtN(PO.officers) },
          { label: `Neighbourhood policing, against the ${PO.baselineAsAt} baseline`, before: PO.neighbourhoodBefore, after: PO.neighbourhood, beforeText: fmtN(PO.neighbourhoodBefore), afterText: fmtN(PO.neighbourhood) },
        ], max: Math.ceil(PO.peak / 50000) * 50000, note: PO.note } },
        { facts: [
          { label: "The whole paid workforce", value: fmtN(PO.workforce), note: PO.workforceNote },
        ] },
        { text: [<>Police and crime commissioners are due to be replaced. See <a href="#/policeCommissioners">police and crime commissioners</a>.</>] },
      ],
    },
  ],
  sources: [
    C.source,
    P.source,
    PO.source,
    { label: "GOV.UK: Prison population projections 2026 to 2031", url: "https://www.gov.uk/government/statistics/prison-population-projections-2026-2031" },
  ],
  checked: "14 December 2026",
};

export default function Justice() {
  return <ExplainerPage {...PAGE} checked={checkedOn(PAGE.checked, FIGURES_READ)} scene={<JusticeScene />} />;
}

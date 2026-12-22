// How far a bill has got on the usual route: five stages in the House it started in, five in the other, then Royal Assent. Worked out from its recorded sitting days
// (data/billStages.json) and where Parliament says it is now. Pure, so it is tested.

export const STEPS = ["1st reading", "2nd reading", "Committee stage", "Report stage", "3rd reading"];
const other = (house) => (house === "Lords" ? "Commons" : "Lords");

// { houses: [first, second], reached } where `reached` counts the stages got to: 0 to 10, and 11 once it has Royal Assent. The stage it is at is number `reached`.
export function routeOf(stages, bill, today) {
  const first = stages?.find((s) => s.stage === "1st reading" && (s.house === "Commons" || s.house === "Lords"))?.house ?? (bill.current_house === "Lords" ? "Lords" : "Commons");
  const houses = [first, other(first)];
  const at = (house, stage) => {
    const h = houses.indexOf(house), k = STEPS.indexOf(stage);
    return h < 0 || k < 0 ? 0 : h * STEPS.length + k + 1;
  };
  const now = String(bill.current_stage ?? "");
  if (/royal assent/i.test(now)) return { houses, reached: 11 };
  if (/amendments/i.test(now)) return { houses, reached: 10 };
  const past = (stages ?? []).filter((s) => s.dates?.some((d) => d <= today)).map((s) => at(s.house, s.stage));
  return { houses, reached: Math.max(0, at(bill.current_house, now), ...past) };
}

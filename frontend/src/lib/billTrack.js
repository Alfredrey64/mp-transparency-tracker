// How far a bill has got, for the little track on the front page: five stages in the House it started in, five in the other, then agreeing changes and Royal
// Assent. A title ending "[HL]" is how Parliament marks a bill that started in the Lords.
const STAGES = [/1st reading|first reading/i, /2nd reading|second reading/i, /committee/i, /report/i, /3rd reading|third reading/i];

export function billTrack(bill) {
  const first = /\[HL\]/.test(bill?.short_title ?? "") ? "Lords" : "Commons";
  const second = first === "Lords" ? "Commons" : "Lords";
  const stage = String(bill?.current_stage ?? "");
  const inHouse = STAGES.findIndex((s) => s.test(stage));
  let step = null;
  if (bill?.is_act || /royal assent/i.test(stage)) step = 11;
  else if (/amendments|ping.?pong/i.test(stage)) step = 10;
  else if (inHouse >= 0 && [first, second].includes(bill?.current_house)) step = inHouse + (bill.current_house === first ? 0 : 5);
  return { first, second, step };
}

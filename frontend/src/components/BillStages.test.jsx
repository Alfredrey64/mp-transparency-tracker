// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import BillStages from "./BillStages";
import STAGES from "../data/billStages.json";
import { formatDate } from "../lib/format";
import AMENDMENTS from "../data/billAmendments.json";

// A bill whose stages and amendment counts are both in the saved data: the card should say how many amendments were proposed under the stage they were made at, and nowhere else.
// The card uses portals (glossary pop-ups), which the server renderer cannot do, so it is drawn into a real (jsdom) page.
function draw(el) {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  flushSync(() => root.render(el));
  const html = host.innerHTML;
  root.unmount();
  host.remove();
  return html;
}

const id = Object.keys(AMENDMENTS).find((b) => STAGES[b]);

describe("amendment counts on a bill's journey", () => {
  it.skipIf(!id)("shows the counts under a committee or report stage", () => {
    const html = draw(<BillStages bill={{ bill_id: Number(id), current_stage: "Report stage", current_house: "Commons" }} />);
    const first = Object.values(AMENDMENTS[id])[0];
    expect(html).toContain(`${first.total.toLocaleString("en-GB")} amendment`);
    expect(html).toContain("proposed");
    expect(html).toContain("Parliament does not say which amendments are the government");
  });
  it("shows nothing extra for a bill with no counts", () => {
    const html = draw(<BillStages bill={{ bill_id: Number(Object.keys(STAGES).find((b) => !AMENDMENTS[b])), current_stage: "2nd reading", current_house: "Commons" }} />);
    expect(html).not.toContain("amendments proposed");
  });
});

// Parliament lists sitting days before they happen. The clock is set against whichever saved bill suits, so this holds however the data moves.
describe("days that have not happened yet", () => {
  afterEach(() => vi.useRealTimers());
  const days = (b) => [...new Set(STAGES[b].flatMap((s) => s.dates))].sort();
  const drawOn = (day, b) => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(`${day}T12:00:00Z`));
    return draw(<BillStages bill={{ bill_id: Number(b), current_stage: "2nd reading", current_house: "Commons" }} />).replace(/<[^>]+>/g, "");
  };

  it("calls a later day scheduled, not recorded", () => {
    const b = Object.keys(STAGES).find((k) => days(k).length > 1);
    const [first, second] = days(b);
    const text = drawOn(first, b);
    expect(text).toMatch(new RegExp(`Latest recorded day: [^.]*, ${formatDate(first)}\\.`));
    expect(text).toMatch(new RegExp(`Next scheduled day: [^.]*, ${formatDate(second)}\\.`));
    expect(text).toContain(`Scheduled for ${formatDate(second)}`);
  });

  it("says a bill has not sat when every day is still to come", () => {
    const b = Object.keys(STAGES).find((k) => days(k).length);
    const text = drawOn("2000-01-01", b);
    expect(text).toContain("It has not had a sitting yet. Next scheduled day:");
    expect(text).not.toContain("Latest recorded day");
  });

  it("keeps the days a stage has sat apart from the ones still scheduled", () => {
    const b = Object.keys(STAGES).find((k) => STAGES[k].some((s) => s.dates.length > 1));
    const stage = STAGES[b].find((s) => s.dates.length > 1);
    expect(drawOn(stage.dates[0], b)).toContain(`${formatDate(stage.dates[0])}. Still scheduled: ${formatDate(stage.dates[1])}`);
  });
});

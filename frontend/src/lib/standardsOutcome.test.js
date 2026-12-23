import { describe, expect, it } from "vitest";
import MANUAL from "../data/standardsReportDetails.json";
import { AFTER, OUTCOMES, outcomeFor, outcomeMeans } from "./standardsOutcome";

describe("outcomeFor", () => {
  it("uses the checked outcome, not the wording", () => {
    const detail = { sanction: "Mr X had apologised. The Committee recommended no further action.", outcome: "no-action" };
    expect(outcomeFor(detail).label).toBe("No further action");
  });
  it("says what followed a suspension", () => {
    expect(outcomeFor({ sanction: "", outcome: "suspension", after: "recalled" }).label).toBe("Suspension, then recalled");
  });
  it("reads only plain recommendations from an automatic summary", () => {
    expect(outcomeFor({ sanction: "We recommend that Ms X be suspended from the service of the House for 3 days." }).key).toBe("suspension");
    expect(outcomeFor({ sanction: "We recommend that Mr X should apologise to the House." }).key).toBe("apology");
    expect(outcomeFor({ sanction: "In view of this, we recommend no further action be taken." }).key).toBe("no-action");
    expect(outcomeFor({ sanction: "Ms X apologised unreservedly and had resigned." })).toBeNull();
    expect(outcomeFor(null)).toBeNull();
  });
});

describe("the checked standards entries", () => {
  it("each have what happened, the outcome in words and a known outcome", () => {
    for (const [id, d] of Object.entries(MANUAL)) {
      expect(d.offence?.length, id).toBeGreaterThan(40);
      expect(d.sanction?.length, id).toBeGreaterThan(20);
      expect(Object.keys(OUTCOMES), id).toContain(d.outcome);
      if (d.after) expect(Object.keys(AFTER), id).toContain(d.after);
    }
  });
  // Each of these once said something the report does not.
  it("keep the corrections", () => {
    expect(MANUAL["50720"].offence).not.toMatch(/paid advocacy/i);
    expect(MANUAL["47688"].offence).toMatch(/loan/);
    expect(MANUAL["40272"].offence).toMatch(/no fee/);
    expect(MANUAL["40781"].offence).toMatch(/Carlton Club/);
    expect(MANUAL["34645"].offence).toMatch(/from Glasgow to London/);
    expect(MANUAL["18382"].sanction).not.toMatch(/Registrar/);
  });
});

describe("what an outcome means", () => {
  it("has plain words for every outcome on a card, and explains paid advocacy where the story uses it", () => {
    for (const key of Object.keys(OUTCOMES)) expect(outcomeMeans(key)).toBeTruthy();
    expect(outcomeMeans("suspension", "A case of paid advocacy.")).toMatch(/pushing in Parliament for someone who is paying you/);
    expect(outcomeMeans("unknown")).toBeNull();
  });
});

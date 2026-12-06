import { describe, it, expect } from "vitest";
import { describeEdms, edmUrl } from "./mpEdmsView";

describe("early day motions view", () => {
  const file = { median: 40 };
  it("compares with the typical MP without judging", () => {
    expect(describeEdms({ signed: 40, tabled: 0 }, file).against).toBe("about the same as the typical MP");
    expect(describeEdms({ signed: 90, tabled: 1 }, file).against).toBe("more than the typical MP");
    expect(describeEdms({ signed: 5, tabled: 0 }, file).against).toBe("fewer than the typical MP");
  });
  it("handles a file where nobody signed", () => {
    expect(describeEdms({ signed: 0, tabled: 0 }, { median: 0 }).against).toBe("the same as the typical MP");
  });
  it("shows nothing without data", () => {
    expect(describeEdms(undefined, file)).toBeNull();
    expect(describeEdms({ signed: 1, tabled: 0 }, {})).toBeNull();
  });
  it("links to Parliament's own page", () => { expect(edmUrl(67130)).toBe("https://edm.parliament.uk/early-day-motion/67130"); });
});

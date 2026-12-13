import { describe, it, expect } from "vitest";
import { tidyPunctuation } from "./tidyText.js";

describe("tidyPunctuation", () => {
  it("closes up a stray space before a comma or full stop", () => {
    expect(tidyPunctuation("Horley West , Salfords & Sidlow")).toBe("Horley West, Salfords & Sidlow");
    expect(tidyPunctuation("Schemes (RCPS) .")).toBe("Schemes (RCPS).");
    expect(tidyPunctuation("lessons : what next ; and why")).toBe("lessons: what next; and why");
  });
  it("leaves other text alone", () => {
    expect(tidyPunctuation("Written in .NET, about .5 of it.")).toBe("Written in .NET, about .5 of it.");
    expect(tidyPunctuation(null)).toBe("");
  });
});

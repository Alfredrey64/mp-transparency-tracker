import { describe, expect, it } from "vitest";
import { controlWords } from "./controlWords";

describe("controlWords", () => {
  it("says the band, and votes only where they differ from shares", () => {
    expect(controlWords({ shares: "75", votes: "75", board: true })).toBe("Holds three quarters or more of the shares; can appoint or remove directors");
    expect(controlWords({ shares: "25", votes: "50" })).toBe("Holds more than a quarter and up to half of the shares; has more than half and under three quarters of the votes");
    expect(controlWords({})).toBe("Has significant control");
  });
});

import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import file from "../data/lobbyPeople.json";
import profiles from "../data/lobbyistProfiles.json";
import { lobbyPerson, personInitials } from "./lobbyPeople";

describe("pictures of people in lobbying firms", () => {
  it("needs the name and the firm to match", () => {
    expect(lobbyPerson("Low Associates Limited", "Andrew Lansley").photo).toContain("/Members/123/");
    expect(lobbyPerson("Some Other Firm", "Andrew Lansley")).toBeNull();
    expect(lobbyPerson("Sovereign Strategy Limited", "Jonathan Donnelly")).toBeNull();
  });

  it("names firms on the register, credits every picture and has the files", () => {
    for (const p of file.people) {
      for (const firm of p.firms) expect(Object.keys(profiles.firms)).toContain(firm);
      if (p.photo) {
        expect(p.credit).toBeTruthy();
        expect(p.page).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
        expect(existsSync(`public${p.photo}`)).toBe(true);
      }
    }
  });

  it("makes initials from a name", () => {
    expect(personInitials("Lord Andrew David Lansley")).toBe("AL");
    expect(personInitials("Cher")).toBe("C");
  });
});

import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { donorFace, faceFiles, donorInitials } from "./donorFaces";

describe("donorFaces", () => {
  it("has a file for every picture it names", () => {
    expect(faceFiles().filter((src) => !fs.existsSync(new URL(`../../public${src}`, import.meta.url)))).toEqual([]);
  });
  it("tells parties with alike names apart", () => {
    expect(donorFace("Co-operative Party").src).toContain("p-coop");
    expect(donorFace("SDLP (Social Democratic & Labour Party)").src).toContain("p-sdlp");
    expect(donorFace("Labour Party").src).toContain("p-labour");
    expect(donorFace("Labour Together Limited")?.src ?? "").not.toContain("p-labour");
  });
  it("gives a government its flag, and nothing else one", () => {
    expect(donorFace("Embassy of the United Arab Emirates").src).toBe("/flags/ae.svg");
    expect(donorFace("Taiwan’s Ministry of Foreign Affairs").src).toBe("/flags/tw.svg");
    expect(donorFace("Blavatnik School of Government, Oxford University")).toBeNull();
    expect(donorFace("Qatar Airways")?.kind).not.toBe("flag");
  });
  it("shows initials, not a guess, for a name it does not know", () => {
    expect(donorFace("Mary V Doran")).toBeNull();
    expect(donorInitials("Mary V Doran", "Individual")).toBe("MD");
    expect(donorInitials("London AC Ltd", "Company")).toBe("LA");
  });
});
describe("donorFaces, names that share a party's", () => {
  it("does not hand a friends group or a manufacturer the wrong mark", () => {
    expect(donorFace("Conservative Friends of Israel").src).toBe("/donors/cfi.png");
    expect(donorFace("J.C. Bamford Excavators Ltd").src).toBe("/donors/jcb.png");
    expect(donorFace("Lord (David) Sainsbury").src).toBe("/donors/david-sainsbury.jpg");
  });
});

import { describe, it, expect } from "vitest";
import { DRAWINGS, drawingFor } from "./committeeDrawings";

const NAMES = [
  "Built Environment Committee", "Business, Innovation, Science and Trade Committee", "Business, Innovation, Science and Trade Sub-Committee on Economic Security, Arms and Export Controls",
  "Childhood Vaccinations Committee", "Committees on Arms Export Controls", "Communications and Digital Committee", "Culture, Media and Sport Sub-committee on Online Harms and Disinformation",
  "Defence Committee", "Defence Sub-Committee", "Digital, Culture, Media and Sport Committee", "Domestic Abuse Act 2021 Committee", "Economic Affairs Committee", "Education Committee",
  "Energy Security and Net Zero Committee", "Environment and Climate Change Committee", "Environment, Food and Rural Affairs Committee", "European Affairs Committee", "Finance Bill Sub-Committee",
  "Financial Services Regulation Committee", "Foreign Affairs Committee", "Home Affairs Committee", "Housing, Communities and Local Government Committee", "Human Rights (Joint Committee)",
  "Industry and Regulators Committee", "International Development Sub-Committee on the Work of the Independent Commission for Aid Impact", "International Relations and Defence Committee",
  "Justice and Home Affairs Committee", "National Resilience Committee", "National Security Strategy (Joint Committee)", "Northern Ireland Affairs Committee", "Northern Ireland Scrutiny Committee",
  "Numeracy for Life Committee", "Petitions Committee", "Public Services Committee", "Science and Technology Committee", "Science and Technology Committee (Commons)", "Scottish Affairs Committee",
  "Treasury Committee", "Treasury Sub-Committee on Financial Services Regulations", "Work and Pensions Committee",
];

describe("committee pictures", () => {
  it("gives every committee a drawing that exists, and none the plain one", () => {
    for (const name of NAMES) {
      expect(DRAWINGS[drawingFor(name)], name).toBeTruthy();
      expect(drawingFor(name), name).not.toBe("committee");
    }
  });
  it("shares a picture between very few committees", () => {
    const uses = {};
    for (const name of NAMES) uses[drawingFor(name)] = (uses[drawingFor(name)] ?? 0) + 1;
    for (const [key, n] of Object.entries(uses)) expect(n, key).toBeLessThanOrEqual(2);
  });
  it("falls back to the plain committee picture", () => expect(drawingFor("Something new entirely")).toBe("committee"));
});

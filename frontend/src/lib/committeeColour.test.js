import { describe, it, expect } from "vitest";
import { committeeColour, committeesBySubject } from "./committeeColour";

describe("committeeColour", () => {
  it("gives a committee the colour of its subject", () => {
    expect(committeeColour("Justice and Home Affairs Committee")).toBe("#7B4BA0");
    expect(committeeColour("Environment and Climate Change Committee")).toBe("#3C8D40");
  });
  it("sorts the committees that once came out grey or in the wrong group", () => {
    expect(committeeColour("Childhood Vaccinations Committee")).toBe(committeeColour("Health and Social Care Committee"));
    expect(committeeColour("Domestic Abuse Act 2021 Committee")).toBe(committeeColour("Justice Committee"));
    expect(committeeColour("Committees on Arms Export Controls")).toBe(committeeColour("Defence Committee"));
    expect(committeeColour("Finance Bill Sub-Committee")).toBe(committeeColour("Treasury Committee"));
    expect(committeeColour("Science and Technology Committee")).toBe(committeeColour("Communications and Digital Committee"));
    expect(committeeColour("Business, Innovation, Science and Trade Committee")).toBe(committeeColour("Treasury Committee"));
  });
  it("falls back to a neutral colour for a name it does not know, or none", () => {
    expect(committeeColour("Liaison Committee")).toBe("#5B6784");
    expect(committeeColour(undefined)).toBe("#5B6784");
  });
});

it("puts every committee in exactly one subject group", () => {
  const list = [{ name: "Treasury Committee" }, { name: "Petitions Committee" }, { name: "Defence Committee" }, { name: "Health and Social Care Committee" }];
  const groups = committeesBySubject(list);
  expect(groups.flatMap((g) => g.items)).toHaveLength(list.length);
  expect(groups.map((g) => g.label)).toEqual(["Money and business", "Health and public services", "Defence and foreign affairs", "Other committees"]);
});

it("files the Built Environment Committee with housing, not with the environment", () => {
  expect(committeeColour("Built Environment Committee")).toBe(committeeColour("Housing, Communities and Local Government Committee"));
});

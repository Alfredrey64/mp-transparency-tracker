import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import firms from "../data/consultantLobbyists.json";
import { LOBBYIST_FOCUS, LOGO_FILES, UNSTATED, kindOf, logoOf, initialsOf, bySort } from "./lobbyists";

describe("lobbying register labels", () => {
  it("files every firm that has a practice area under a sort", () => {
    for (const name of Object.keys(LOBBYIST_FOCUS)) expect(kindOf(name).id, name).not.toBe(UNSTATED.id);
    expect(kindOf("A firm nobody has described").id).toBe(UNSTATED.id);
  });

  it("reads the sort from the practice area", () => {
    expect(kindOf("Cooley (UK) LLP").id).toBe("law");
    expect(kindOf("iNHouse Communications Limited").id).toBe("health");
    expect(kindOf("APCO Worldwide Ltd").id).toBe("affairs");
    expect(kindOf("Deloitte LLP").id).toBe("advisory");
  });

  it("only points at pictures that are there, and only for firms it can describe", () => {
    for (const file of LOGO_FILES) expect(existsSync(`public/firms/${file}.webp`), file).toBe(true);
    const logod = firms.filter((f) => logoOf(f.name));
    expect(logod.length).toBeGreaterThan(0);
    for (const f of logod) expect(LOBBYIST_FOCUS[f.name], f.name).toBeTruthy();
  });
});

describe("the register list", () => {
  it("gives a firm without a logo two characters that come from its name", () => {
    expect(initialsOf("56 Degrees North Ltd")).toBe("56");
    expect(initialsOf("89up Ltd")).toBe("89");
    expect(initialsOf("Alcohol Ltd")).toBe("AL");
    expect(initialsOf("Alex Bigham Consulting Ltd")).toBe("AB");
  });
  it("puts firms with a known area first and keeps the rest in order", () => {
    const firms = ["Zed Ltd", "Apella Ltd", "APCO Worldwide Ltd"].map((name) => ({ name }));
    expect(bySort(firms, (f) => f.name.startsWith("APCO")).map((f) => f.name)).toEqual(["APCO Worldwide Ltd", "Zed Ltd", "Apella Ltd"]);
  });
});

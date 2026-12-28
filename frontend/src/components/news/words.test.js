import { describe, expect, it } from "vitest";
import { existsSync } from "fs";
import { SOURCES } from "../../lib/newsFeeds";
import { MARK_FILE, inPost, nextInPost, initials } from "./words";
import { aboutDepartment } from "../../lib/departments";

describe("outlet logos", () => {
  it("has a saved picture for every outlet", () => {
    for (const { key } of SOURCES) expect(existsSync(new URL(`../../../public/outlets/${MARK_FILE[key] ?? key}.png`, import.meta.url)), key).toBe(true);
    for (const key of Object.keys(MARK_FILE)) expect(SOURCES.map((s) => s.key)).toContain(key);
  });
});

describe("what a department looks after", () => {
  it("is found for each department GOV.UK names, and left out for one it does not know", () => {
    const names = ["Prime Minister's Office, 10 Downing Street", "Cabinet Office", "HM Treasury", "Home Office", "Ministry of Justice", "Foreign, Commonwealth & Development Office", "Ministry of Defence", "Department of Health and Social Care", "Department for Education", "Department for Transport", "Department for Environment, Food & Rural Affairs", "Ministry of Housing, Communities and Local Government", "Department for Energy Security and Net Zero", "Department for Digital, Culture, Media and Sport", "Department for Work and Pensions", "Department for Business, Innovation, Science and Trade", "Northern Ireland Office"];
    for (const name of names) expect(aboutDepartment(name), name).toBeTruthy();
    expect(aboutDepartment("Department for Something New")).toBeNull();
  });
});

describe("who is in post", () => {
  const people = [{ name: "Old", until: "2027-01-01" }, { name: "New", from: "2027-01-01" }];
  it("changes over on the day named, and says beforehand who is coming", () => {
    expect(inPost(people, "2026-12-31").map((p) => p.name)).toEqual(["Old"]);
    expect(inPost(people, "2027-01-01").map((p) => p.name)).toEqual(["New"]);
    expect(nextInPost(people, "2026-12-31").name).toBe("New");
    expect(nextInPost(people, "2027-01-01")).toBeNull();
  });
  it("gives two letters for someone with no photo, passing over titles", () => {
    expect(initials("Lord Ashcroft")).toBe("A");
    expect(initials("Sultan Muhammad Abuljadayel")).toBe("MA");
    expect(initials("Katharine Viner")).toBe("KV");
  });
});

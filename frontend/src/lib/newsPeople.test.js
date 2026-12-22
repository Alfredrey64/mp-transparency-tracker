import { describe, expect, it } from "vitest";
import { departmentHead, matcher } from "./newsPeople";

const P = (id, name, role) => ({ id, name, role });
const people = [
  P(1, "Andy Burnham", "Prime Minister and First Lord of the Treasury"),
  P(2, "Shabana Mahmood", "Home Secretary"),
  P(3, "Mr Douglas Alexander", "Secretary of State for Scotland"),
  P(4, "Heidi Alexander", "Secretary of State for Transport"),
  P(5, "Jo White", "Parliamentary Under-Secretary (Home Office)"),
  P(6, "John Healey", "Chancellor of the Exchequer"),
  P(7, "Nigel Farage"),
  P(8, "Sir John Smith"),
  P(9, "Yvette Cooper", "Secretary of State for Health and Social Care"),
];
const find = matcher(people, ["Nigel Farage"]);
const ids = (h) => find(h).map((p) => p.id);

describe("who a headline is about", () => {
  it("finds a full name, or the surname of a Cabinet minister or party leader", () => {
    expect(ids("Heidi Alexander sets out rail plan")).toEqual([4]);
    expect(ids("Mahmood’s immigration reforms ‘threaten science’")).toEqual([2]);
    expect(ids("Burnham: phones are like cigarettes")).toEqual([1]);
    expect(ids("Farage hits back at Burnham")).toEqual([7, 1]);
    expect(ids("Labour's Mahmood defends plan")).toEqual([2]);
  });
  it("leaves out a surname two of them share, an ordinary word, or somebody else's first name", () => {
    expect(ids("Alexander says trains will run")).toEqual([]);
    expect(ids("White House announces tariffs")).toEqual([]);
    expect(ids("Sadiq Burnham opens a shop")).toEqual([]);
    expect(ids("Smith wins the darts")).toEqual([]);
  });
  it("reads a post on its own, but not another country's or the shadow one", () => {
    expect(ids("PM says smartphones are like cigarettes")).toEqual([1]);
    expect(ids("Chancellor to set out tax plans")).toEqual([6]);
    expect(ids("Why the Home Secretary is under pressure")).toEqual([2]);
    expect(ids("Australian PM visits London")).toEqual([]);
    expect(ids("German Chancellor in talks")).toEqual([]);
    expect(ids("Shadow chancellor attacks budget")).toEqual([]);
    expect(ids("Former PM speaks out")).toEqual([]);
  });
});

describe("who runs a department", () => {
  it("matches the department to its Secretary of State", () => {
    expect(departmentHead("Department of Health and Social Care", people).id).toBe(9);
    expect(departmentHead("Department for Transport", people).id).toBe(4);
    expect(departmentHead("HM Treasury", people).id).toBe(6);
    expect(departmentHead("Prime Minister's Office, 10 Downing Street", people).id).toBe(1);
    expect(departmentHead("Scotland Office", people).id).toBe(3);
    expect(departmentHead("Cabinet Office", people)).toBeNull();
  });
});

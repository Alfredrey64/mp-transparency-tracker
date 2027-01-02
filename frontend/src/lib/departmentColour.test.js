import { describe, it, expect } from "vitest";
import { departmentColour, countByDepartment } from "./departmentColour";
import { SUBJECT_COLOUR as C } from "./subjectColours";

describe("written questions by department", () => {
  it("gives a department its subject's colour", () => {
    expect(departmentColour("Department of Health and Social Care")).toBe(C.health);
    expect(departmentColour("Department for Business, Innovation, Science and Trade ")).toBe(C.economy);
    expect(departmentColour("Department for Digital, Culture, Media and Sport")).toBe(C.learning);
    expect(departmentColour("Wales Office")).toBe(C.nations);
    expect(departmentColour("Home Office")).toBe(C.justice);
    expect(departmentColour("Somewhere New")).toBe(C.other);
  });

  it("counts questions and answers, most asked first", () => {
    const rows = [{ answering_body_name: "Home Office", date_answered: "2026-12-01" }, { answering_body_name: "Treasury" }, { answering_body_name: "Home Office", date_answered: null }, { answering_body_name: null }];
    expect(countByDepartment(rows)).toEqual([{ name: "Home Office", total: 2, answered: 1 }, { name: "Treasury", total: 1, answered: 0 }]);
  });
});

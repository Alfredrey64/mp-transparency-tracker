import { describe, expect, it } from "vitest";
import { inferArea } from "./cabinetArea";

describe("inferArea", () => {
  it("files an office under its own department, not one it is shared with", () => {
    expect(inferArea("Minister of State (Home Office) (Security) (Jointly with the Cabinet Office)")).toBe("Home Office & Justice");
    expect(inferArea("Exchequer Secretary (Cabinet Office) (Jointly with HM Treasury)")).toBe("Prime Minister & Cabinet Office");
  });
  it("knows whips from Treasury ministers", () => {
    expect(inferArea("Government Whip, Lord Commissioner of HM Treasury")).toBe("Whips Office");
    expect(inferArea("Financial Secretary to the Treasury and Paymaster General")).toBe("Treasury & Economy");
  });
  it("says when an office belongs to no department", () => {
    expect(inferArea("Minister for Women and Equalities")).toBe("Other Cabinet Roles");
    expect(inferArea(null)).toBe("Other Cabinet Roles");
  });
});

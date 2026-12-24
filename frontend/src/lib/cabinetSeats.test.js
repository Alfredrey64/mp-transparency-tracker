import { describe, it, expect } from "vitest";
import { departmentOf, byDepartment, briefOf, DEPARTMENTS } from "./cabinetSeats";
import { headOf } from "./cabinetRank";

const key = (role) => departmentOf(role).key;

describe("departmentOf", () => {
  it("keeps departments that sit close together apart", () => {
    expect(key("Foreign Secretary")).toBe("foreign");
    expect(key("Secretary of State for Defence")).toBe("defence");
    expect(key("Home Secretary")).toBe("home");
    expect(key("Lord Chancellor and Secretary of State for Justice")).toBe("justice");
    expect(key("Secretary of State for Business, Innovation, Science and Trade")).toBe("business");
    expect(key("Secretary of State for Energy Security and Net Zero")).toBe("energy");
    expect(key("Secretary of State for Scotland")).toBe("scotland");
    expect(key("Secretary of State for Wales")).toBe("wales");
    expect(key("Secretary of State for Northern Ireland")).toBe("ni");
  });

  it("reads the department from the first brackets", () => {
    expect(key("Minister of State (Home Office) (Security) (Jointly with the Cabinet Office)")).toBe("home");
    expect(key("Exchequer Secretary (Cabinet Office) (Jointly with HM Treasury)")).toBe("cabinet-office");
    expect(key("Parliamentary Under-Secretary (Ministry of Defence) (Minister for the Armed Forces)")).toBe("defence");
    expect(key("Minister of State (Ministry of Housing Communities and Local Government) (Equalities)")).toBe("housing");
  });

  it("knows the posts named by their title alone", () => {
    expect(key("Prime Minister and First Lord of the Treasury")).toBe("pm");
    expect(key("Parliamentary Secretary to the Treasury (Chief Whip)")).toBe("whips");
    expect(key("Government Whip, Lord Commissioner of HM Treasury")).toBe("whips");
    expect(key("Financial Secretary to the Treasury and Paymaster General")).toBe("treasury");
    expect(key("Minister for Women and Equalities")).toBe("equalities");
    expect(key("Solicitor General (Attorney General's Office)")).toBe("law");
    expect(key("Lord President of the Council and Leader of the House of Commons")).toBe("leader");
    expect(key("Minister for the Office for the Prime Minister and Cabinet")).toBe("cabinet-office");
    expect(key(null)).toBe("other");
  });

  it("gives a department it has never heard of its own seat", () => {
    const d = departmentOf("Minister of State (Department for Space Travel)");
    expect(d.name).toBe("Space Travel");
    expect(DEPARTMENTS.map((x) => x.key)).not.toContain(d.key);
  });
});

describe("byDepartment", () => {
  it("seats each department once, led by its own head", () => {
    const people = ["Treasurer of HM Household (Deputy Chief Whip, House of Commons)", "Parliamentary Secretary to the Treasury (Chief Whip)", "Prime Minister and First Lord of the Treasury"].map((cabinet_role) => ({ cabinet_role }));
    const groups = byDepartment(people);
    expect(groups.map((g) => g.key)).toEqual(["pm", "whips"]);
    expect(headOf(groups[1].members).cabinet_role).toContain("Parliamentary Secretary to the Treasury");
  });
});

describe("briefOf", () => {
  it("returns what comes after the department", () => {
    expect(briefOf("Minister of State (Home Office) (Security) (Jointly with the Cabinet Office)")).toBe("Security");
    expect(briefOf("Minister of State (Home Office)")).toBe("");
  });
});

describe("calledNow", () => {
  const seated = (...titles) => Object.fromEntries(byDepartment(titles.map((cabinet_role, i) => ({ id: i, cabinet_role }))).map((g) => [g.key, g]));

  it("takes a renamed department's name from its Secretary of State's title", () => {
    const g = seated(
      "Secretary of State for Business, Innovation, Science and Trade",
      "Secretary of State for Digital, Culture, Media and Sport",
    );
    expect(g.business.name).toBe("Business, Innovation, Science and Trade");
    expect(g.business.short).toBe("Business");
    expect(g.business.what).toContain("science and research");
    expect(g.culture.name).toBe("Digital, Culture, Media and Sport");
    expect(g.culture.short).toBe("Culture");
  });

  it("keeps a department's usual name when the title only words it differently", () => {
    const g = seated(
      "Secretary of State for the Home Department",
      "Secretary of State for Scotland",
      "Lord Chancellor and Secretary of State for Justice",
      "Secretary of State for Defence",
      "Secretary of State for Foreign, Commonwealth and Development Affairs",
    );
    expect([g.home.name, g.scotland.name, g.justice.name, g.defence.name, g.foreign.name]).toEqual(["Home Office", "Scotland Office", "Ministry of Justice", "Ministry of Defence", "Foreign Office"]);
  });
});

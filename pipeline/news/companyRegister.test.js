import { describe, it, expect } from "vitest";
import { controller, current, walk } from "./companyRegister.js";

const corporate = { name: "Parent Ltd", kind: "corporate-entity-person-with-significant-control", natures_of_control: ["ownership-of-shares-75-to-100-percent", "voting-rights-75-to-100-percent", "right-to-appoint-and-remove-directors"], identification: { registration_number: "1693108", country_registered: "England" } };

describe("reading the register", () => {
  it("keeps the bands, the board right and a UK company's number", () => {
    expect(controller(corporate)).toEqual({ name: "Parent Ltd", shares: "75", votes: "75", board: true, number: "01693108" });
  });

  it("drops a title from a person's name and reads influence", () => {
    expect(controller({ name: "Mr Mark Mansfield", kind: "individual-person-with-significant-control", natures_of_control: ["significant-influence-or-control"] })).toEqual({ name: "Mark Mansfield", influence: true });
  });

  it("does not follow a company registered abroad", () => {
    expect(controller({ ...corporate, identification: { registration_number: "27-0000798", country_registered: "United States" } }).number).toBeUndefined();
  });

  it("leaves out those who have ceased", () => {
    expect(current([corporate, { ...corporate, name: "Old Ltd", ceased_on: "2024-01-01" }]).map((c) => c.name)).toEqual(["Parent Ltd"]);
  });

  it("walks up the chain once, and keeps what was saved when a company cannot be read", async () => {
    const register = { "00000001": { name: "A", controllers: [{ name: "B", number: "00000002" }] }, "00000002": { name: "B", controllers: [{ name: "A again", number: "00000001" }, { name: "C", number: "00000003" }] } };
    const { companies, failed } = await walk(["00000001", "00000001"], async (n) => { if (!register[n]) throw new Error("down"); return register[n]; }, { "00000003": { name: "C (saved)", controllers: [] } });
    expect(Object.keys(companies)).toEqual(["00000001", "00000002", "00000003"]);
    expect(companies["00000003"].name).toBe("C (saved)");
    expect(failed).toHaveLength(1);
  });
});

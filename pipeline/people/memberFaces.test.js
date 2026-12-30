import { describe, it, expect } from "vitest";
import { exactMember, bareTitle, searchWords, peerByShortTitle } from "./memberFaces.js";

const m = (id, nameDisplayAs) => ({ id, nameDisplayAs });

describe("exactMember", () => {
  it("meets a titled name", () => {
    expect(exactMember("keir starmer", [m(4514, "Sir Keir Starmer")]).id).toBe(4514);
  });
  it("leaves a name two members share, or one that only contains it", () => {
    expect(exactMember("john smith", [m(1, "John Smith"), m(2, "Mr John Smith")])).toBeNull();
    expect(exactMember("lee", [m(3, "Karen Lee")])).toBeNull();
  });
});

describe("a minister's GOV.UK title", () => {
  it("is cut down to the name Parliament uses", () => {
    expect(bareTitle("The Rt Hon Baroness Smith of Malvern")).toBe("Baroness Smith of Malvern");
    expect(bareTitle("Lord Hermer KC")).toBe("Lord Hermer");
    expect(bareTitle("Al Carns DSO OBE MC MP")).toBe("Al Carns");
    expect(searchWords("Baroness Smith of Malvern")).toBe("Smith of Malvern");
  });
  it("meets the longer title only when one peer fits", () => {
    expect(peerByShortTitle("Lord Vallance", [m(1, "Lord Vallance of Balham")]).id).toBe(1);
    expect(peerByShortTitle("Baroness Taylor", [m(2, "Baroness Taylor of Stevenage"), m(3, "Baroness Taylor of Bolton")])).toBeNull();
  });
});

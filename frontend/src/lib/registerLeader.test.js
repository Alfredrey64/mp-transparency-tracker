import { describe, it, expect } from "vitest";
import { registerLeader } from "./registerLeader";

describe("who leads a party in the donations register", () => {
  it("finds the large parties' leaders, with a photo, under the register's own spelling", () => {
    for (const name of ["Labour Party", "Conservative and Unionist Party", "Reform UK", "Liberal Democrats", "Green Party"]) {
      const leader = registerLeader(name);
      expect(leader?.name, name).toBeTruthy();
      expect(leader?.photo, name).toBeTruthy();
    }
  });
  it("gives nothing for a party it has no leader for", () => {
    expect(registerLeader("A party nobody has registered")).toBeNull();
    expect(registerLeader("Other parties")).toBeNull();
  });
});

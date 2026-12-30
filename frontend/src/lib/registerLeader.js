// Who leads a party that appears in the donations register. The twelve largest parties come from the Party History data; every other party from the leader it has
// registered with the Electoral Commission. Null where no current leader is held, so a page shows no face rather than a wrong one.
import LEADERS from "../data/partyLeaders.json";
import REGISTERED from "../data/registeredLeaders.json";
import { canonicalParty } from "./donorParty";

export function registerLeader(name) {
  const canon = canonicalParty(name);
  if (canon) return LEADERS.leaders[canon] ?? null;
  const registered = REGISTERED.leaders[name];
  return registered && !registered.left ? { ...registered, role: "Registered leader" } : null;
}

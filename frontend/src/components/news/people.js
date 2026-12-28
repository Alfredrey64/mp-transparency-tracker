// Everyone named as running an outlet or an owner, once each, with the titles and owners they belong to.
import { OWNERS, titlesOf } from "../../data/outletOwners";
import { PROFILES } from "../../data/outletProfiles";
import { GROUPS, NAMES, day, inPost, nextInPost } from "./words";

export function everyone(today) {
  const found = new Map();
  const add = (name, role) => {
    if (!found.has(name)) found.set(name, { name, role, outlets: [], owners: [] });
    return found.get(name);
  };
  for (const key of GROUPS.flatMap((g) => g.keys)) for (const x of inPost(PROFILES[key].people, today)) add(x.name, x.role).outlets.push(key);
  for (const [id, o] of Object.entries(OWNERS)) {
    if (!titlesOf(id).length) continue;
    const leaders = o.who ?? (o.kind === "person" && !o.mark ? [{ name: o.name, role: titlesOf(id).every((t) => t.share) ? "Part owner" : "Owner" }] : []);
    for (const x of leaders) add(x.name, x.role).owners.push(id);
  }
  return [...found.values()];
}

// Who runs an outlet now, then whoever is already named to take over.
export function running(source, today) {
  const p = PROFILES[source];
  const next = nextInPost(p.people, today);
  return [...inPost(p.people, today), ...(next ? [{ name: next.name, role: `Takes over on ${day(next.from)}` }] : [])];
}

// Where someone is, in words: the titles they run, or the owner they lead. A person who is the owner is placed by what they own.
export const placeOf = (person) => (person.outlets.length
  ? person.outlets.map((k) => NAMES[k])
  : person.owners.flatMap((id) => (OWNERS[id].kind === "person" ? titlesOf(id).map((t) => NAMES[t.key]) : [OWNERS[id].short ?? OWNERS[id].name]))).join(" and ");

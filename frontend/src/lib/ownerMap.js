// Lays out the "Who owns the news" picture: the outlets whose owners have more than one title (with anyone who co-owns them), in clusters that share owners,
// owners on the left and outlets on the right. Pure, so it can be tested without a screen.

export const ROW = 48;
export const GAP = 18;

// these stand for a kind of ownership rather than one owner, so outlets under them are not joined together
const GENERIC = new Set(["charity", "nonprofit"]);

export function sharedOwners(stakes) {
  const count = new Map();
  for (const list of Object.values(stakes)) for (const [owner] of list) count.set(owner, (count.get(owner) ?? 0) + 1);
  return new Set([...count].filter(([owner, n]) => n > 1 && !GENERIC.has(owner)).map(([owner]) => owner));
}

// Outlets joined by any owner in common, in the order the stakes are listed.
function clusters(stakes, keys) {
  const out = [];
  for (const key of keys) {
    const owners = stakes[key].map(([o]) => o);
    const home = out.find((c) => owners.some((o) => c.owners.includes(o)));
    const into = home ?? { owners: [], outlets: [] };
    if (!home) out.push(into);
    into.outlets.push(key);
    for (const o of owners) if (!into.owners.includes(o)) into.owners.push(o);
  }
  return out;
}

export function layout(stakes) {
  const shared = sharedOwners(stakes);
  const keys = Object.keys(stakes).filter((k) => stakes[k].some(([o]) => shared.has(o)));
  const owners = [];
  const outlets = [];
  let top = 0;
  for (const c of clusters(stakes, keys)) {
    const height = Math.max(c.owners.length, c.outlets.length) * ROW;
    c.owners.forEach((id, i) => owners.push({ id, y: top + ((i + 0.5) * height) / c.owners.length }));
    c.outlets.forEach((key, i) => outlets.push({ key, y: top + ((i + 0.5) * height) / c.outlets.length }));
    top += height + GAP;
  }
  const links = keys.flatMap((outlet) => stakes[outlet].map(([owner, share]) => ({ owner, outlet, share, w: share ? 2 + (share / 100) * 14 : 12 })));
  // ribbons sharing an end sit side by side there, in the order of where their other ends are
  const fan = (side, other, prop) => {
    const at = new Map([...owners.map((o) => [`owner:${o.id}`, o.y]), ...outlets.map((o) => [`outlet:${o.key}`, o.y])]);
    for (const node of new Set(links.map((l) => l[side]))) {
      const mine = links.filter((l) => l[side] === node).sort((a, b) => at.get(`${other}:${a[other]}`) - at.get(`${other}:${b[other]}`));
      let y = at.get(`${side}:${node}`) - mine.reduce((sum, l) => sum + l.w, 0) / 2;
      for (const l of mine) { l[prop] = y + l.w / 2; y += l.w; }
    }
  };
  fan("owner", "outlet", "y1");
  fan("outlet", "owner", "y2");
  return { height: Math.max(0, top - GAP), owners, outlets, links, keys };
}

// Which headline fronts each story, and how much room each outlet gets, so the busiest feed does not fill the page. Pure and tested.
import { STANCE } from "./newsStance";

export const LEAD_OUTLET = "bbc";
// How many stories that no other outlet is carrying one outlet may add.
export const OWN = 7;
export const OWN_FLAGGED = 3;
export const OWN_LEAD = 25;

const rank = (item) => (item.source === LEAD_OUTLET ? 0 : STANCE[item.source]?.flag ? 2 : 1);

// Each story with the BBC's headline first wherever it has one, and an outlet carrying a flagged label last. Stories are returned in the order given;
// `spare` marks those past their outlet's share, shown only when that outlet is picked. When neither the BBC nor anyone else decides it, the outlet that has
// fronted fewest stories so far goes first.
export function arrange(stories) {
  const fronted = new Map();
  const own = new Map();
  return stories.map((story) => {
    const items = [...story.items].sort((a, b) => rank(a) - rank(b) || (fronted.get(a.source) ?? 0) - (fronted.get(b.source) ?? 0) || b.at - a.at);
    const source = items[0].source;
    fronted.set(source, (fronted.get(source) ?? 0) + 1);
    let spare = false;
    if (items.length === 1) {
      const used = (own.get(source) ?? 0) + 1;
      own.set(source, used);
      spare = used > (source === LEAD_OUTLET ? OWN_LEAD : STANCE[source]?.flag ? OWN_FLAGGED : OWN);
    }
    return { ...story, items, spare };
  });
}

// The order of a subject's panel: the BBC's stories, then those carried widely, then the newest; never the same outlet twice running where another is waiting.
export function mixed(stories) {
  const queue = [...stories].sort((a, b) => rank(a.items[0]) - rank(b.items[0]) || b.outlets - a.outlets || b.at - a.at);
  const out = [];
  while (queue.length) {
    const last = out.at(-1)?.items[0].source;
    const next = queue.findIndex((s) => s.items[0].source !== last);
    out.push(...queue.splice(Math.max(next, 0), 1));
  }
  return out;
}

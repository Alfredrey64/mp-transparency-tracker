// The leaves that travel down the tree on Backbench bills and motions (components/story/BillLeaves.jsx). Each stands for a bill. Which branch each one takes is
// settled here, so that over any stretch they divide as the bills did: a few in every few dozen become law when that is what happened.

// The branch of each leaf in turn, by key. Each branch's leaves are set at even spaces through the round and the branches are then shuffled together by place, so a
// rare one (a bill becoming law) comes past at a steady beat and not in a run.
export function leafOrder(routes) {
  const total = routes.reduce((sum, r) => sum + r.n, 0);
  return routes
    .flatMap((r) => Array.from({ length: r.n }, (_, i) => ({ key: r.key, at: ((i + 0.5) * total) / r.n })))
    .sort((a, b) => a.at - b.at)
    .map((leaf) => leaf.key);
}

// A settled number between -1 and 1 for leaf `k`: where across its branch it rides, and how it flutters.
export const laneOf = (k) => {
  const x = Math.sin(k * 12.9898 + 4.1) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};

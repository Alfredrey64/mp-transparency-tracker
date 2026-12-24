/** @jsxImportSource react */
// What moves on the bill tree: leaves set off from the foot of the trunk, ride down it and turn off along the branches in the same proportions as the bills did, and
// drop into the boxes. A gold one rings as it reaches the statute book. Only the look of each leaf is React's; where it is, is set frame by frame.
import { useEffect, useMemo, useRef } from "react";
import { framesWhileNear } from "../../lib/restOffscreen";
import { laneOf, leafOrder } from "../../lib/leafFlow";

// pixels a second, and seconds between one leaf and the next
const SPEED = 92, EVERY = 0.23, POOL = 66;
const LEAF = "M-7 0C-4-4.6 3-4.8 7 0C3 4.8-4 4.6-7 0Z", RIB = "M-8.6 0H4";

export function BillLeaves({ routes, colours, lit, still }) {
  const box = useRef(null);
  const order = useMemo(() => leafOrder(routes), [routes]);

  useEffect(() => {
    const group = box.current;
    if (!group || !order.length || typeof group.querySelector("path")?.getTotalLength !== "function") return undefined;
    const measure = group.querySelector(".pmb-measure");
    const lengthOf = (d) => { measure.setAttribute("d", d); return measure.getTotalLength(); };
    const paths = new Map(routes.map((r) => {
      const stem = lengthOf(r.stem);
      const path = group.querySelector(`.pmb-vein[data-key="${r.key}"]`);
      const length = path.getTotalLength();
      // the way along, taken in small steps once, so that each frame only has to read it off
      const points = Array.from({ length: Math.ceil(length / 5) + 1 }, (_, i) => path.getPointAtLength(Math.min(length, i * 5)));
      return [r.key, { length, stem, points, spread: Math.max(0, Math.min(24, r.width * 0.36)) }];
    }));
    const leaves = [...group.querySelectorAll(".pmb-leaf")];
    const ring = group.querySelector(".pmb-ring");

    const draw = (time) => {
      const last = Math.floor(time / EVERY);
      let rung = false;
      for (let k = last; k > last - POOL; k -= 1) {
        const leaf = leaves[((k % POOL) + POOL) % POOL];
        const key = order[((k % order.length) + order.length) % order.length];
        const way = paths.get(key);
        const s = (time - k * EVERY) * SPEED;
        if (key === "law" && s >= way.length && s < way.length + 80 && ring) {
          const p = (s - way.length) / 80, end = way.points[way.points.length - 1];
          ring.setAttribute("cx", end.x); ring.setAttribute("cy", end.y); ring.setAttribute("r", (5 + p * 22).toFixed(1));
          ring.style.opacity = (1 - p).toFixed(2);
          rung = true;
        }
        if (s > way.length) { leaf.style.opacity = 0; continue; }
        const i = Math.min(way.points.length - 2, Math.floor(s / 5));
        const a = way.points[i], b = way.points[i + 1];
        const part = Math.max(0, Math.min(1, (s - i * 5) / 5));
        const angle = Math.atan2(b.y - a.y, b.x - a.x);
        const lane = laneOf(k);
        // it takes its place across the branch as it turns off the trunk
        const turned = Math.max(0, Math.min(1, (s - way.stem) / 90));
        const off = lane * way.spread * (0.45 + 0.55 * turned) + Math.sin(time * 2.1 + k) * 1.6;
        const x = a.x + (b.x - a.x) * part - Math.sin(angle) * off;
        const y = a.y + (b.y - a.y) * part + Math.cos(angle) * off;
        const tilt = (angle * 180) / Math.PI + Math.sin(time * 3 + k * 1.7) * 26;
        leaf.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt.toFixed(1)})${key === "law" ? " scale(1.3)" : ""}`);
        if (leaf.dataset.to !== key) {
          leaf.dataset.to = key;
          leaf.firstChild.setAttribute("fill", colours[key]);
        }
        leaf.style.opacity = Math.min(1, s / 24, (way.length - s) / 16).toFixed(2);
      }
      if (!rung && ring) ring.style.opacity = 0;
    };

    // it starts with the tree already full of leaves
    const full = 41.3;
    draw(full);
    if (still) return undefined;
    let first = null;
    return framesWhileNear(group.ownerSVGElement, (now) => { first ??= now; draw(full + (now - first) / 1000); });
  }, [routes, order, colours, still]);

  return (
    <g ref={box} className="pmb-leaves" data-lit={lit ?? undefined} aria-hidden="true">
      <path className="pmb-measure" d="M0 0" fill="none" />
      {routes.map((r) => <path key={r.key} className="pmb-vein" data-key={r.key} data-on={lit === r.key ? "1" : undefined} d={r.d} />)}
      <circle className="pmb-ring" cx="0" cy="0" r="0" style={{ opacity: 0 }} />
      {Array.from({ length: POOL }, (_, i) => (
        <g key={i} className="pmb-leaf" data-on={undefined} style={{ opacity: 0 }}>
          <path d={LEAF} /><path d={RIB} />
        </g>
      ))}
    </g>
  );
}

// Where a constituency sits on the region map: its region, and the view that shows that region with the pin inside it.
import { placeKey } from "./placeKey";

const rings = (d) => d.split("Z").filter(Boolean).map((part) => part.replace(/^M/, "").split("L").map((p) => p.split(" ").map(Number)));

function inside([x, y], ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

// The region holding the point; a point just off a simplified coast goes to the region with the nearest corner.
export function regionAt(regions, point) {
  const found = regions.find((r) => rings(r.d).some((ring) => inside(point, ring)));
  if (found) return found;
  let best = null;
  let near = Infinity;
  for (const r of regions) {
    for (const [x, y] of rings(r.d).flat()) {
      const d = (x - point[0]) ** 2 + (y - point[1]) ** 2;
      if (d < near) { near = d; best = r; }
    }
  }
  return best;
}

// The box round a region, widened or heightened to the shape of the card (width over height) with a margin, as [x, y, w, h].
export function viewOf(region, shape = 1.25, margin = 0.1) {
  const all = rings(region.d).flat();
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  let w = (Math.max(...xs) - Math.min(...xs)) * (1 + margin * 2);
  let h = (Math.max(...ys) - Math.min(...ys)) * (1 + margin * 2);
  if (w / h < shape) w = h * shape; else h = w / shape;
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  return [cx - w / 2, cy - h / 2, w, h].map((n) => Number(n.toFixed(1)));
}

export function seatPlace(map, places, constituency) {
  const point = places[placeKey(constituency)];
  if (!point) return null;
  const region = regionAt(map.regions, point);
  return { point, region, view: viewOf(region) };
}

// The balls in the ballot drum on Backbench bills and motions: gravity, a turning wall with three paddles that lift them, and balls that knock each other about.
// Positions are measured from the middle of the drum, in the drawing's own units.
export const DRUM = { wall: 59, ball: 11, gravity: 1600, turn: 3.1, paddles: 3 };

const COLOURS = ["#E5707A", "#6F9BE8", "#E2A93B", "#4FB58B", "#B08BE0", "#E5707A", "#6F9BE8", "#E2A93B", "#4FB58B", "#B08BE0", "#6F9BE8"];

// Dropped in above one another; a moment of stepping with the drum still lets them settle into a heap.
export function makeBalls() {
  return COLOURS.map((colour, i) => ({ colour, x: -30 + (i % 4) * 20 + (i % 3), y: 30 - Math.floor(i / 4) * 23, vx: 0, vy: 0, a: i * 47, out: false }));
}

// One small step of time. turn is how fast the wall goes round (radians a second, clockwise); angle is how far it has turned, which is where the paddles are.
export function step(balls, dt, turn, angle) {
  const { wall, ball: r, gravity, paddles } = DRUM;
  const inside = balls.filter((b) => !b.out);
  const reach = wall - r;
  for (const b of inside) {
    b.vy += gravity * dt;
    b.vx -= b.vx * 0.35 * dt;
    b.vy -= b.vy * 0.35 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
  }
  // knocks between balls, gone over more than once so a heap does not sink into itself
  for (let pass = 0; pass < 3; pass += 1) {
    for (let i = 0; i < inside.length; i += 1) {
      for (let j = i + 1; j < inside.length; j += 1) {
        const p = inside[i], q = inside[j];
        const dx = q.x - p.x, dy = q.y - p.y;
        const d = Math.hypot(dx, dy) || 0.01;
        if (d >= 2 * r) continue;
        const nx = dx / d, ny = dy / d, push = (2 * r - d) / 2;
        p.x -= nx * push; p.y -= ny * push; q.x += nx * push; q.y += ny * push;
        const closing = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
        if (closing >= 0) continue;
        const k = (closing * (closing < -40 ? 1.55 : 1)) / 2;
        p.vx += k * nx; p.vy += k * ny; q.vx -= k * nx; q.vy -= k * ny;
      }
    }
    for (const b of inside) {
      const d = Math.hypot(b.x, b.y);
      if (d <= reach) continue;
      const nx = b.x / d, ny = b.y / d;
      b.x = nx * reach; b.y = ny * reach;
      const outward = b.vx * nx + b.vy * ny;
      if (outward > 0) { const k = outward * (outward > 40 ? 1.4 : 1); b.vx -= k * nx; b.vy -= k * ny; }
    }
  }
  for (const b of inside) {
    const d = Math.hypot(b.x, b.y);
    if (d > reach - 1.5) {
      // touching the wall: dragged along with it, and lifted if a paddle is behind it, until near the top where it drops away
      const tx = -b.y / d, ty = b.x / d;
      const along = b.vx * tx + b.vy * ty;
      const gap = 2 * Math.PI / paddles;
      const here = Math.atan2(b.y, b.x);
      const behind = (((here - angle) % gap) + gap) % gap;
      const lifted = turn > 0 && behind < 0.34 && b.y > -reach * 0.12;
      const want = turn * reach * (lifted ? 1.12 : 1);
      const grip = lifted ? 1 : Math.min(1, 5 * dt);
      if (!lifted || along < want) { b.vx += (want - along) * grip * tx; b.vy += (want - along) * grip * ty; }
    }
    b.a += ((b.vx / r) * dt * 180) / Math.PI;
  }
}

// Lets the heap come to rest with the drum still.
export function settle(balls, seconds = 2) {
  for (let t = 0; t < seconds; t += 1 / 240) step(balls, 1 / 240, 0, 0);
  return balls;
}

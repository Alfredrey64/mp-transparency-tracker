/** @jsxImportSource react */
// The tree at the top of Backbench bills and motions, drawn on a canvas: the wood once, then each frame the leaves stirring in place, a few from the boughs that went
// nowhere coming down, and a light running up the way to whichever bough is chosen. It is a canvas so that choosing a bough dims the other leaves smoothly, with the
// wood's colouring untouched, and so that hundreds of leaves stay quick in every browser. The shape is worked out in lib/billTree.js.
import { useEffect, useRef } from "react";
import { along, boughAt, chance, routeTo } from "../../lib/billTree";
import { framesWhileNear } from "../../lib/restOffscreen";
import { toCss, uiZoom } from "../../lib/zoom";

const BARK = ["#57372A", "#86603F", "#B48C68"];
const NAVY = [16, 27, 53];
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const rgba = (hex, a) => `rgba(${rgb(hex).join(",")},${a})`;
const towards = (hex, to, part) => `rgb(${rgb(hex).map((v, i) => Math.round(v + (to[i] - v) * part)).join(",")})`;
const clamp = (x) => Math.max(0, Math.min(1, x));
const settle = (x) => 1 - (1 - x) ** 3;

// A limb as one filled shape: both sides of a curve, going from one width to the other over the first `over` of its length, rounded at both ends.
function limb(ctx, points, from, to, over = 1) {
  const steps = 26, left = [], right = [];
  let end = 0, first = 0;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const [x, y] = along(points, t);
    const [ax, ay] = along(points, Math.max(0, t - 0.02));
    const [bx, by] = along(points, Math.min(1, t + 0.02));
    end = Math.atan2(by - ay, bx - ax);
    const u = Math.min(1, t / over);
    const half = (from + (to - from) * (over < 1 ? u * u * (3 - 2 * u) : u)) / 2;
    if (i === 0) first = end;
    const nx = -Math.sin(end) * half, ny = Math.cos(end) * half;
    left.push([x + nx, y + ny]);
    right.push([x - nx, y - ny]);
  }
  const [tx, ty] = points[3];
  ctx.beginPath();
  left.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.arc(tx, ty, to / 2, end + Math.PI / 2, end - Math.PI / 2, true);
  right.reverse().forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.arc(points[0][0], points[0][1], from / 2, first - Math.PI / 2, first + Math.PI / 2, true);
  ctx.closePath();
  ctx.fill();
}

function disc(ctx, x, y, rx, ry, colour, strength) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const glow = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
  glow.addColorStop(0, rgba(colour, strength));
  glow.addColorStop(1, rgba(colour, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
  ctx.restore();
}

// Everything that does not move: the ground, the roots, the trunk and boughs, their tips taking the colour of their leaves, and a soft light behind each head of leaves.
function wood(ctx, tree, colours) {
  const { width, height, ground, boughs, trunk, base } = tree;
  const mid = width / 2;
  disc(ctx, mid, ground + 4, width * 0.47, 26, "#7FA6F0", 0.22);
  boughs.forEach((b) => disc(ctx, b.cx, b.cy, b.rx * 1.6 + 14, b.ry * 1.6 + 14, colours[b.key], 0.2));

  const bark = ctx.createLinearGradient(0, ground, 0, height * 0.14);
  bark.addColorStop(0, BARK[0]);
  bark.addColorStop(0.45, BARK[1]);
  bark.addColorStop(1, BARK[2]);
  ctx.fillStyle = bark;
  // roots, spreading from the foot of the trunk
  [[-1.5, 0.32], [-0.85, 0.26], [0.95, 0.28], [1.6, 0.3]].forEach(([out, size]) => {
    limb(ctx, [[mid, ground - base * 0.7], [mid + out * base * 0.16, ground - base * 0.06], [mid + out * base * 0.6, ground - 3], [mid + out * base * 0.95, ground + 3]], base * size, 2);
  });
  boughs.forEach((b) => { if (b.way) limb(ctx, b.way, b.from, b.to); });
  trunk.forEach((s, i) => limb(ctx, s.points, s.from, s.to, i ? 0.4 : 0.7));

  // the grain of the bark, a few fine lines up the trunk
  ctx.strokeStyle = "rgba(255,236,214,0.17)";
  ctx.lineWidth = 1.2;
  ctx.lineCap = "round";
  trunk.forEach((s, i) => [-0.26, 0.04, 0.3].forEach((side, j) => {
    ctx.beginPath();
    for (let k = 0; k <= 14; k += 1) {
      const t = 0.04 + (k / 14) * 0.92;
      const [x, y] = along(s.points, t);
      const u = Math.min(1, t / (i ? 0.4 : 0.7));
      const w = s.from + (s.to - s.from) * u * u * (3 - 2 * u);
      const at = x + side * w + Math.sin(k * 0.9 + i * 2 + j) * w * 0.035;
      if (k) ctx.lineTo(at, y); else ctx.moveTo(at, y);
    }
    ctx.stroke();
  }));

  boughs.forEach((b) => {
    if (!b.way) return;
    const [sx, sy] = along(b.way, 0.35);
    const tip = ctx.createLinearGradient(sx, sy, b.way[3][0], b.way[3][1]);
    tip.addColorStop(0, rgba(colours[b.key], 0));
    tip.addColorStop(1, rgba(colours[b.key], 0.9));
    ctx.fillStyle = tip;
    limb(ctx, b.way, b.from, b.to);
  });
  // twigs out into each head of leaves
  ctx.lineWidth = tree.narrow ? 0.8 : 1.2;
  boughs.forEach((b) => {
    ctx.strokeStyle = rgba(colours[b.key], 0.28);
    b.leaves.forEach((leaf, i) => {
      if (i % Math.max(1, Math.round(b.n / 26)) !== 0) return;
      ctx.beginPath();
      ctx.moveTo(b.cx, b.cy);
      ctx.quadraticCurveTo((b.cx + leaf.x) / 2, (b.cy + leaf.y) / 2 - 6, leaf.x, leaf.y);
      ctx.stroke();
    });
  });
}

// One leaf, drawn once for each colour and then stamped.
function sprite(colour, dpr, size) {
  const c = document.createElement("canvas");
  const w = Math.ceil(size * 1.7 * dpr), h = Math.ceil(size * 1.05 * dpr);
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.scale(w / 34, h / 21);
  g.beginPath();
  g.moveTo(3, 10.5);
  g.bezierCurveTo(9, 0, 24, 0, 32, 10.5);
  g.bezierCurveTo(24, 21, 9, 21, 3, 10.5);
  g.closePath();
  g.fillStyle = colour;
  g.fill();
  g.strokeStyle = "rgba(16,27,53,0.75)";
  g.lineWidth = 1.5;
  g.stroke();
  g.beginPath();
  g.moveTo(1, 10.5);
  g.quadraticCurveTo(14, 9, 25, 10.5);
  g.strokeStyle = "rgba(16,27,53,0.45)";
  g.stroke();
  return c;
}

export function BillTree({ tree, colours, lit, still, go, label, onHover, onPick }) {
  const canvas = useRef(null);
  const chosen = useRef(lit);
  const redraw = useRef(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext?.("2d");
    if (!ctx) return undefined;
    const { width, height, boughs, leaf, ground, narrow } = tree;
    const dpr = Math.min(2.5, (window.devicePixelRatio || 1) * uiZoom());
    el.width = Math.round(width * dpr);
    el.height = Math.round(height * dpr);
    const back = document.createElement("canvas");
    back.width = el.width;
    back.height = el.height;
    const bg = back.getContext("2d");
    bg.scale(dpr, dpr);
    wood(bg, tree, colours);
    const leaves = Object.fromEntries(boughs.map((b) => [b.key, [sprite(colours[b.key], dpr, leaf), sprite(towards(colours[b.key], NAVY, 0.2), dpr, leaf)]]));
    const shown = Object.fromEntries(boughs.map((b) => [b.key, 1]));
    const routes = Object.fromEntries(boughs.map((b) => [b.key, routeTo(tree, b.key)]));
    const falling = boughs.filter((b) => b.key !== "law");
    const fallen = falling.reduce((sum, b) => sum + b.n, 0);

    const stamp = (image, x, y, angle, size) => {
      const c = Math.cos(angle) * dpr, s = Math.sin(angle) * dpr;
      ctx.setTransform(c, s, -s, c, x * dpr, y * dpr);
      ctx.drawImage(image, -size * 0.85, -size * 0.525, size * 1.7, size * 1.05);
    };

    let started = null, last = null;
    const draw = (now) => {
      const t = now / 1000;
      const dt = last === null ? 0 : Math.min(0.05, t - last);
      last = t;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, el.width, el.height);
      if (go !== "1") return;
      started ??= t;
      const age = still ? 100 : t - started;
      const on = chosen.current && shown[chosen.current] !== undefined ? chosen.current : null;
      for (const b of boughs) {
        const want = !on || on === b.key ? 1 : 0.24;
        shown[b.key] = still || dt === 0 ? want : shown[b.key] + (want - shown[b.key]) * Math.min(1, dt * 9);
      }

      // the wood grows up from the ground
      const grown = settle(clamp(age / 1.1));
      const from = Math.round(el.height * (1 - grown));
      if (grown > 0) ctx.drawImage(back, 0, from, el.width, el.height - from, 0, from, el.width, el.height - from);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (on) {
        const path = () => {
          ctx.beginPath();
          routes[on].forEach((p, i) => {
            if (!i) ctx.moveTo(p[0][0], p[0][1]);
            ctx.bezierCurveTo(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]);
          });
          ctx.stroke();
        };
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = rgba(colours[on], 0.24);
        ctx.lineWidth = narrow ? 8 : 12;
        path();
        ctx.strokeStyle = colours[on];
        ctx.lineWidth = narrow ? 2.4 : 3.2;
        ctx.setLineDash([3, 11]);
        ctx.lineDashOffset = still ? 0 : -((t * 34) % 14);
        path();
        ctx.setLineDash([]);
      }

      const crown = boughs.find((b) => b.key === "law");
      if (crown && age > 1.2) {
        ctx.globalAlpha = shown.law * (still ? 0.8 : 0.66 + 0.34 * Math.sin(t * 1.6)) * clamp((age - 1.2) / 0.6);
        disc(ctx, crown.cx, crown.cy, crown.rx * 2 + 16, crown.ry * 2 + 16, colours.law, 0.42);
        ctx.globalAlpha = 1;
      }

      for (const b of boughs) {
        const sway = still ? 0 : Math.sin(t * 0.7 + b.order * 1.9) * (narrow ? 1.1 : 2);
        const lift = still ? 0 : Math.cos(t * 0.55 + b.order) * (narrow ? 0.6 : 1.1);
        ctx.globalAlpha = shown[b.key];
        for (let i = 0; i < b.leaves.length; i += 1) {
          const l = b.leaves[i];
          const open = clamp((age - 0.55 - b.order * 0.13 - l.out * 0.35) / 0.35);
          if (open <= 0) continue;
          const stir = still ? 0 : Math.sin(t * 1.5 + i * 2.3 + b.order) * 0.14;
          stamp(leaves[b.key][l.shade], l.x + sway * (0.4 + l.out), l.y + lift, l.angle + stir, l.size * (open < 1 ? settle(open) * (1 + 0.25 * Math.sin(Math.PI * open)) : 1));
        }
      }

      // bills that went no further, coming down
      if (!still && age > 2 && fallen > 0) {
        const slots = narrow ? 6 : 11, round = 5;
        for (let k = 0; k < slots; k += 1) {
          const clock = age - 2 + (k * round) / slots;
          const turn = Math.floor(clock / round), u = clock - turn * round;
          if (turn === 0 && u < (k * round) / slots) continue;
          const seed = turn * slots + k;
          let pick = chance(seed, 1) * fallen;
          const b = falling.find((f) => (pick -= f.n) <= 0) ?? falling[falling.length - 1];
          const l = b.leaves[Math.floor(chance(seed, 2) * b.leaves.length)];
          const way = clamp(u / 3.6);
          const x = l.x + Math.sin(way * 7 + k) * 13 * Math.min(1, way * 3) + (chance(seed, 3) - 0.5) * 70 * way;
          const y = l.y + (ground - 4 + chance(seed, 4) * 10 - l.y) * way ** 1.35;
          const spin = l.angle + (way < 1 ? Math.sin(way * 9 + k) * 1.1 + way * 2 : 2 + (chance(seed, 5) - 0.5));
          ctx.globalAlpha = shown[b.key] * clamp(u / 0.3) * clamp((round - u) / 0.9);
          stamp(leaves[b.key][l.shade], x, y, spin, l.size);
        }
      }
      ctx.globalAlpha = 1;

      // on a phone the count stands on each head of leaves
      if (narrow && age > 1.3) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalAlpha = clamp((age - 1.3) / 0.4);
        ctx.font = '800 14px "Figures", "Newsreader", Georgia, serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (const b of boughs) {
          const text = b.n.toLocaleString("en-GB");
          const w = Math.max(28, ctx.measureText(text).width + 16);
          // under a small head of leaves, over the crown, and in the middle of a big one, so no leaves are hidden
          const y = b.ry > 34 ? b.cy : b.key === "law" ? b.cy - b.ry - 14 : b.cy + b.ry + 14;
          ctx.fillStyle = "rgba(12,21,44,0.92)";
          ctx.strokeStyle = colours[b.key];
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(b.cx - w / 2, y - 11, w, 22, 11);
          else ctx.rect(b.cx - w / 2, y - 11, w, 22);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#fff";
          ctx.fillText(text, b.cx, y + 1);
        }
        ctx.globalAlpha = 1;
      }
    };

    redraw.current = () => draw(performance.now());
    redraw.current();
    if (still || go !== "1") return () => { redraw.current = null; };
    const stop = framesWhileNear(el, draw);
    return () => { redraw.current = null; stop(); };
  }, [tree, colours, still, go]);

  // with calmer motion nothing is running, so a new choice is drawn when it is made
  useEffect(() => { chosen.current = lit; if (still) redraw.current?.(); }, [lit, still]);

  const under = (e) => {
    const box = canvas.current.getBoundingClientRect();
    return boughAt(tree, toCss(e.clientX - box.left), toCss(e.clientY - box.top));
  };
  return (
    <canvas
      ref={canvas} className="pmb-tree" role="img" aria-label={label} data-lit={lit ?? undefined} style={{ height: tree.height }}
      onPointerMove={(e) => { if (e.pointerType === "mouse") { const key = under(e); e.currentTarget.style.cursor = key ? "pointer" : "default"; onHover(key); } }}
      onPointerLeave={(e) => e.pointerType === "mouse" && onHover(null)}
      onClick={(e) => onPick(under(e))}
    />
  );
}

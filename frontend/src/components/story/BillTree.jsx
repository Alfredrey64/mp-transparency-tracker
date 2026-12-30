/** @jsxImportSource react */
// The tree at the top of Backbench bills and motions, drawn on a canvas: the wood once, then each frame the leaves stirring in place, a few from the boughs that went
// nowhere coming down, and bills climbing the trunk and turning off where they stopped (only along one way when a bough is chosen). It is a canvas so that choosing a bough dims the other leaves smoothly, with the
// wood's colouring untouched, and so that hundreds of leaves stay quick in every browser. The shape is worked out in lib/billTree.js.
import { useEffect, useRef } from "react";
import { along, boughAt, chance, routeTo } from "../../lib/billTree";
import { framesWhileNear } from "../../lib/restOffscreen";
import { toCss, uiZoom } from "../../lib/zoom";

const BARK = ["#5A3B28", "#7F5A3B", "#A37C58"];
const NAVY = [16, 27, 53];
const GATES = { start: "introduced", second: "past second reading", other: "in the other House", law: "became law" };
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const rgba = (hex, a) => `rgba(${rgb(hex).join(",")},${a})`;
const towards = (hex, to, part) => `rgb(${rgb(hex).map((v, i) => Math.round(v + (to[i] - v) * part)).join(",")})`;
const clamp = (x) => Math.max(0, Math.min(1, x));
const settle = (x) => 1 - (1 - x) ** 3;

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

// A limb of wood along its line: the points down both edges, how wide it is at each, and which way it is heading.
function shape(limb, seed) {
  const { line, from, to, kind } = limb;
  const last = line.length - 1;
  return line.map(([x, y], i) => {
    const t = i / last;
    const [ax, ay] = line[Math.max(0, i - 1)], [bx, by] = line[Math.min(last, i + 1)];
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / d, ny = (bx - ax) / d;
    // a swelling where a bough leaves the trunk, the flare of the roots at the foot, and an edge that is never quite straight
    const collar = kind === "bough" ? 1 + 0.45 * Math.max(0, 1 - t / 0.2) ** 2 : kind === "foot" ? 1 + 0.6 * Math.max(0, 1 - t / 0.35) ** 2 : 1;
    const w = (from + (to - from) * t ** 0.85) * collar * (1 + (chance(i, seed) - 0.5) * (kind === "twig" ? 0 : 0.1));
    return { x, y, nx, ny, w };
  });
}

function outline(ctx, pts) {
  const end = pts[pts.length - 1];
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x + (p.nx * p.w) / 2, p.y + (p.ny * p.w) / 2) : ctx.moveTo(p.x + (p.nx * p.w) / 2, p.y + (p.ny * p.w) / 2)));
  const heading = Math.atan2(-end.nx, end.ny);
  ctx.arc(end.x, end.y, end.w / 2, heading + Math.PI / 2, heading - Math.PI / 2, true);
  for (let i = pts.length - 1; i >= 0; i -= 1) ctx.lineTo(pts[i].x - (pts[i].nx * pts[i].w) / 2, pts[i].y - (pts[i].ny * pts[i].w) / 2);
  ctx.closePath();
}

// A line running up the limb, `side` of the way from its middle to its edge.
function seam(ctx, pts, side, from, to, wiggle = 0, seed = 0) {
  ctx.beginPath();
  let started = false;
  for (let i = from; i <= to && i < pts.length; i += 1) {
    const p = pts[i];
    const off = (side + Math.sin(i * 1.7 + seed) * wiggle) * p.w * 0.5;
    if (started) ctx.lineTo(p.x + p.nx * off, p.y + p.ny * off); else { ctx.moveTo(p.x + p.nx * off, p.y + p.ny * off); started = true; }
  }
  ctx.stroke();
}

// The bark: the round of the limb in light and shade, then its furrows and ridges, clipped to the limb so nothing strays.
function grain(ctx, pts, seed, fromRoot) {
  const widest = Math.max(...pts.map((p) => p.w));
  if (widest < 3) return;
  ctx.save();
  outline(ctx, pts);
  ctx.clip();
  ctx.lineCap = "round";
  const last = pts.length - 1;
  // a bough's shading starts clear of the trunk, so the two run into one another
  const start = fromRoot ? Math.round(last * 0.14) : 0;
  [[0.78, 0.5, "rgba(30,14,6,0.34)"], [0.42, 0.34, "rgba(30,14,6,0.2)"], [-0.62, 0.3, "rgba(255,226,196,0.2)"]].forEach(([side, size, colour]) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = Math.max(1, widest * size * 0.5);
    seam(ctx, pts, side, start, last);
  });
  const furrows = Math.min(90, Math.round((pts.length * widest) / 14));
  for (let k = 0; k < furrows; k += 1) {
    const at = start + Math.floor(chance(k, seed) * Math.max(1, last - start - 2));
    const run = 1 + Math.floor(chance(k, seed + 1) * 3);
    const side = (chance(k, seed + 2) - 0.5) * 1.7;
    ctx.strokeStyle = k % 3 ? "rgba(38,18,8,0.5)" : "rgba(255,222,188,0.26)";
    ctx.lineWidth = k % 3 ? 0.8 + chance(k, seed + 3) * Math.min(1.6, widest / 18) : 0.8;
    seam(ctx, pts, side, at, at + run, 0.09, k);
  }
  ctx.restore();
}

// A knot in the trunk, where a branch once was.
function knot(ctx, x, y, r) {
  [[1, "rgba(38,18,8,0.55)"], [0.62, "rgba(255,222,188,0.22)"], [0.34, "rgba(38,18,8,0.7)"]].forEach(([part, colour]) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.ellipse(x, y, r * part * 0.66, r * part, 0.12, 0, Math.PI * 2);
    ctx.fill();
  });
}

// Everything that does not move: the hills and grass, the light behind each head of leaves, the lines to the counts, then the tree's wood.
function wood(ctx, tree, colours) {
  const { width, height, ground, boughs, trunk, base, narrow } = tree;
  const mid = width / 2;
  [[0.2, 0.55, 46, "rgba(38,66,110,0.55)"], [0.82, 0.5, 58, "rgba(38,66,110,0.45)"], [0.5, 0.7, 26, "rgba(46,92,104,0.6)"]].forEach(([x, w, h, colour]) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.ellipse(width * x, ground + 16, width * w * 0.6, h, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  });
  const soil = ctx.createLinearGradient(0, ground - 6, 0, height);
  soil.addColorStop(0, "#2F6B5A");
  soil.addColorStop(1, "rgba(31,66,70,0)");
  ctx.fillStyle = soil;
  ctx.beginPath();
  ctx.moveTo(0, ground + 14);
  ctx.quadraticCurveTo(mid, ground - 12, width, ground + 14);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.fill();
  ctx.strokeStyle = "rgba(150,230,200,0.45)";
  ctx.lineWidth = 1.2;
  for (let i = 0; i < width / 14; i += 1) {
    const x = chance(i, 41) * width;
    const y = ground + 14 - 24 * (1 - (2 * x / width - 1) ** 2) * 0.55 + chance(i, 42) * 8;
    ctx.beginPath();
    ctx.moveTo(x - 3, y - 4); ctx.lineTo(x, y + 2); ctx.lineTo(x + 1, y - 7); ctx.moveTo(x, y + 2); ctx.lineTo(x + 4, y - 3);
    ctx.stroke();
  }
  boughs.forEach((b) => {
    disc(ctx, b.cx, b.cy, b.rx * 1.5 + 18, b.ry * 1.5 + 18, colours[b.key], 0.16);
    b.clumps.forEach((c) => disc(ctx, c.x, c.y + 3, c.r * 1.5 + 6, c.r * 1.3 + 6, "#08112A", 0.42));
  });
  if (!narrow) {
    ctx.lineWidth = 1.6;
    ctx.setLineDash([2, 5]);
    boughs.forEach((b) => {
      ctx.strokeStyle = rgba(colours[b.key], 0.6);
      ctx.beginPath();
      ctx.moveTo(b.label.x, b.label.y);
      ctx.lineTo(b.cx, b.cy);
      ctx.stroke();
    });
    ctx.setLineDash([]);
  }

  const roots = [[-1.7, 0.3], [-0.95, 0.24], [1.05, 0.26], [1.8, 0.28]].map(([out, size], i) => ({
    kind: "root", from: base * size, to: 1.6, seed: 60 + i,
    line: Array.from({ length: 9 }, (_, k) => along([[mid, ground - base * 0.75], [mid + out * base * 0.18, ground - base * 0.1], [mid + out * base * 0.66, ground - 3], [mid + out * base * 1.08, ground + 5]], k / 8)),
  }));
  const stem = trunk.map((t, i) => ({ kind: i ? "stem" : "foot", line: t.line, from: t.from, to: t.to, seed: 80 + i }));
  const branches = [...boughs.flatMap((b) => b.limbs.map((l, i) => ({ ...l, seed: b.order * 31 + i }))), ...tree.bare.map((l, i) => ({ ...l, seed: 200 + i }))];
  const all = [...branches.filter((l) => l.kind === "twig"), ...roots, ...branches.filter((l) => l.kind === "branch"), ...branches.filter((l) => l.kind === "bough"), ...stem].map((l) => ({ ...l, pts: shape(l, l.seed) }));

  const bark = ctx.createLinearGradient(0, ground, 0, height * 0.12);
  bark.addColorStop(0, BARK[0]);
  bark.addColorStop(0.45, BARK[1]);
  bark.addColorStop(1, BARK[2]);
  // every outline first and every fill after, so the joins disappear and only the tree's own edge is left
  ctx.strokeStyle = "rgba(26,12,6,0.85)";
  ctx.lineJoin = "round";
  ctx.lineWidth = narrow ? 1.6 : 2.4;
  all.forEach((l) => { outline(ctx, l.pts); ctx.stroke(); });
  ctx.fillStyle = bark;
  all.forEach((l) => { outline(ctx, l.pts); ctx.fill(); });
  all.forEach((l) => { if (l.kind !== "twig") grain(ctx, l.pts, l.seed, l.kind === "bough" || l.kind === "branch"); });
  if (!narrow && trunk.length) {
    const [x, y] = along(trunk[0].points, 0.5);
    knot(ctx, x - trunk[0].to * 0.14, y, Math.min(9, trunk[0].to * 0.16));
  }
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
  // when the tree first grew: choosing another kind of bill redraws it without growing it again
  const born = useRef(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext?.("2d");
    if (!ctx) return undefined;
    const { width, height, boughs, leaf, ground, narrow } = tree;
    const dpr = Math.min(2.5, (window.devicePixelRatio || 1) * uiZoom());
    const wide = Math.round(width * dpr), tall = Math.round(height * dpr);
    // the picture that was there a moment ago, to fade across from
    let old = null;
    if (born.current !== null && !still && el.width === wide && el.height === tall) {
      old = document.createElement("canvas");
      old.width = wide;
      old.height = tall;
      old.getContext("2d").drawImage(el, 0, 0);
    }
    el.width = wide;
    el.height = tall;
    const back = document.createElement("canvas");
    back.width = el.width;
    back.height = el.height;
    const bg = back.getContext("2d");
    bg.scale(dpr, dpr);
    wood(bg, tree, colours);
    const leaves = Object.fromEntries(boughs.map((b) => [b.key, [sprite(colours[b.key], dpr, leaf), sprite(towards(colours[b.key], NAVY, 0.2), dpr, leaf)]]));
    const shown = Object.fromEntries(boughs.map((b) => [b.key, 1]));
    const routes = Object.fromEntries(boughs.map((b) => [b.key, routeTo(tree, b.key)]));
    // the way to each bough as a run of points, so a bill can be moved along it at a steady pace
    const tracks = Object.fromEntries(boughs.map((b) => {
      const pts = routes[b.key].flatMap((curve) => Array.from({ length: 25 }, (_, i) => along(curve, i / 24)));
      const run = [0];
      for (let i = 1; i < pts.length; i += 1) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      // where it leaves the trunk: the start of its own bough
      return [b.key, { pts, run, length: run[run.length - 1], fork: b.way ? run[run.length - 25] : run[run.length - 1] * 0.8 }];
    }));
    const place = (track, far) => {
      let lo = 0, hi = track.run.length - 1;
      while (lo < hi - 1) { const m = (lo + hi) >> 1; if (track.run[m] > far) hi = m; else lo = m; }
      const span = track.run[hi] - track.run[lo] || 1, t = Math.max(0, Math.min(1, (far - track.run[lo]) / span));
      return [track.pts[lo][0] + (track.pts[hi][0] - track.pts[lo][0]) * t, track.pts[lo][1] + (track.pts[hi][1] - track.pts[lo][1]) * t];
    };
    const everyone = boughs.reduce((sum, b) => sum + b.n, 0);
    const falling = boughs.filter((b) => b.key !== "law");
    const fallen = falling.reduce((sum, b) => sum + b.n, 0);

    const stamp = (image, x, y, angle, size) => {
      const c = Math.cos(angle) * dpr, s = Math.sin(angle) * dpr;
      ctx.setTransform(c, s, -s, c, x * dpr, y * dpr);
      ctx.drawImage(image, -size * 0.85, -size * 0.525, size * 1.7, size * 1.05);
    };

    let swapped = null, last = null;
    const fade = () => {
      if (!old) return;
      const t = performance.now() / 1000;
      swapped ??= t;
      const k = clamp((t - swapped) / 0.45);
      if (k >= 1) { old = null; return; }
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      // a true cross-fade: the new picture at k of its strength, the old one added at the rest
      ctx.globalCompositeOperation = "destination-in";
      ctx.fillStyle = `rgba(0,0,0,${k})`;
      ctx.fillRect(0, 0, el.width, el.height);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 1 - k;
      ctx.drawImage(old, 0, 0);
      ctx.restore();
    };
    const draw = (now) => {
      const t = now / 1000;
      const dt = last === null ? 0 : Math.min(0.05, t - last);
      last = t;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, el.width, el.height);
      if (go !== "1") return;
      born.current ??= t;
      const age = still ? 100 : t - born.current;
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
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        tracks[on].pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.strokeStyle = rgba(colours[on], 0.22);
        ctx.lineWidth = narrow ? 9 : 14;
        ctx.stroke();
        ctx.strokeStyle = rgba(colours[on], 0.85);
        ctx.lineWidth = narrow ? 1.6 : 2.2;
        ctx.stroke();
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

      // bills climbing: each sets out up the trunk and turns off where the bills like it stopped, so most leave low down and few reach the top
      if (!still && age > 1.4 && everyone > 0) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        // one bill sets out every so often, slowly enough to follow to where it turns off
        const every = 1.8, pace = narrow ? 55 : 80;
        const clock = age - 1.4;
        for (let k = Math.floor(clock / every); k >= 0 && k > clock / every - 12; k -= 1) {
          // golden-ratio steps: any few lights in a row are spread across the boughs in proportion, without runs of one kind
          let pick = ((0.4 + k * 0.618034) % 1) * everyone;
          const b = on ? boughs.find((x) => x.key === on) : boughs.find((x) => (pick -= x.n) <= 0) ?? boughs[0];
          const track = tracks[b.key];
          const far = (clock - k * every) * pace;
          const over = far - track.length;
          if (over > pace) continue;
          if (over >= 0) {
            const [x, y] = track.pts[track.pts.length - 1];
            const u = over / pace;
            ctx.strokeStyle = rgba(colours[b.key], 0.8 * (1 - u));
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(x, y, 4 + u * (narrow ? 10 : 18), 0, Math.PI * 2);
            ctx.stroke();
            continue;
          }
          const colour = far > track.fork ? colours[b.key] : "#FFF4D6";
          ctx.globalAlpha = clamp(far / 40);
          for (let tail = 3; tail >= 0; tail -= 1) {
            const [x, y] = place(track, Math.max(0, far - tail * (narrow ? 5 : 7)));
            ctx.fillStyle = rgba(colour, tail ? 0.34 - tail * 0.08 : 1);
            ctx.beginPath();
            ctx.arc(x, y, (narrow ? 2.6 : 3.6) - tail * 0.45, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      }

      // the gates on the trunk: how many were still going at each
      if (age > 1.1) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        tree.gates.forEach((g, i) => {
          if (narrow) return;
          ctx.globalAlpha = clamp((age - 1.1 - i * 0.18) / 0.4);
          const words = GATES[g.key];
          ctx.font = '600 11px "Public Sans", system-ui, sans-serif';
          const w = Math.max(84, ctx.measureText(words).width + 20);
          ctx.shadowColor = "rgba(0,0,0,0.45)";
          ctx.shadowBlur = 10;
          ctx.shadowOffsetY = 4;
          ctx.fillStyle = !g.n ? "#B9BFD0" : g.key === "law" ? "#FFD36B" : "#FBF3E2";
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(g.x - w / 2, g.y - 19, w, 38, 9);
          else ctx.rect(g.x - w / 2, g.y - 19, w, 38);
          ctx.fill();
          ctx.shadowColor = "transparent";
          ctx.shadowBlur = 0;
          ctx.shadowOffsetY = 0;
          // the number over the words, the pair centred by the height the letters really stand, not the space the typeface reserves
          const lower = ctx.measureText("x").actualBoundingBoxAscent || 6;
          const count = g.n.toLocaleString("en-GB");
          ctx.fillStyle = "#2B1B0E";
          ctx.font = '800 17px "Figures", "Newsreader", Georgia, serif';
          const tall = ctx.measureText("0").actualBoundingBoxAscent || 12;
          const top = g.y - (tall + 7 + lower) / 2;
          ctx.fillText(count, g.x, top + tall);
          ctx.font = '600 11px "Public Sans", system-ui, sans-serif';
          ctx.fillText(words, g.x, top + tall + 7 + lower);
        });
        ctx.globalAlpha = 1;
      }

      // on a phone the count stands on each head of leaves
      if (narrow && age > 1.3) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalAlpha = clamp((age - 1.3) / 0.4);
        ctx.font = '800 14px "Figures", "Newsreader", Georgia, serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        const tall = ctx.measureText("0").actualBoundingBoxAscent || 10;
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
          ctx.fillText(text, b.cx, y + tall / 2);
        }
        ctx.globalAlpha = 1;
      }
      fade();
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

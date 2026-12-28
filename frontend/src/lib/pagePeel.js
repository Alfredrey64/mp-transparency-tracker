// The calendar pages on the front page's "Changing soon" boxes, peeling off from the bottom corner. The paper is wrapped round a cylinder that rolls up the page,
// so it curls, shows its blank back, shades the page beneath and then ripples and flutters down like a torn-off sheet. The page that stays (the real date) is ordinary HTML underneath: nothing is swapped at the end.
export const PAGE_MS = 1040;
export const GAP_MS = 330;
export const MARGIN = { left: 100, top: 44, right: 10, bottom: 52 };

const RADIUS = 12;
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
// the corner is slow to lift, whips over, then settles
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2) * 0.62 + t * 0.38;

// Where the fold is when a page is this far through its turn: the dragged corner travels from the bottom right, along the bottom, then up and over the top left.
export function foldAt(progress, width, height) {
  const t = ease(clamp(progress));
  const corner = { x: width, y: height };
  const via = { x: width * -0.2, y: height * 0.95 };
  const end = { x: width * -1.2, y: height * -0.45 };
  const at = (a, b, c) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c;
  const p = { x: at(corner.x, via.x, end.x), y: at(corner.y, via.y, end.y) };
  const length = Math.hypot(corner.x - p.x, corner.y - p.y);
  if (length < 0.01) return null;
  // n points from the fold towards the lifted corner
  const n = { x: (corner.x - p.x) / length, y: (corner.y - p.y) / length };
  // a loose, wide curl: thin paper does not crease tightly
  const radius = Math.min(19, length / 3.6);
  const reach = (length + Math.PI * radius) / 2;
  return { n, radius, origin: { x: corner.x - n.x * reach, y: corner.y - n.y * reach } };
}

// How far from the fold a point that was d away ends up: round the cylinder first, then flat and upside down over the top of the page.
export function curled(d, radius) {
  if (d <= 0) return d;
  return d < Math.PI * radius ? radius * Math.sin(d / radius) : -(d - Math.PI * radius);
}

function outline(width, height) {
  const points = [];
  const corner = (cx, cy, from) => { for (let i = 0; i <= 5; i++) { const a = from + (i / 5) * (Math.PI / 2); points.push({ x: cx + RADIUS * Math.cos(a), y: cy + RADIUS * Math.sin(a) }); } };
  corner(RADIUS, RADIUS, Math.PI);
  corner(width - RADIUS, RADIUS, -Math.PI / 2);
  corner(width - RADIUS, height - RADIUS, 0);
  corner(RADIUS, height - RADIUS, Math.PI / 2);
  return points;
}

// the part of a shape on one side of a line: keep(point) is positive inside
function cut(points, keep) {
  const out = [];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    const va = keep(a), vb = keep(b);
    if (va >= 0) out.push(a);
    if ((va >= 0) !== (vb >= 0)) { const k = va / (va - vb); out.push({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }); }
  });
  return out;
}

const trace = (ctx, points) => { ctx.beginPath(); points.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath(); };

function sheet(width, height, scale) {
  const c = document.createElement("canvas");
  c.width = Math.round(width * scale);
  c.height = Math.round(height * scale);
  const ctx = c.getContext("2d");
  ctx?.setTransform(scale, 0, 0, scale, 0, 0);
  return { c, ctx };
}

function face(width, height, scale, month, day, colour) {
  const { c, ctx } = sheet(width, height, scale);
  trace(ctx, outline(width, height));
  ctx.save();
  ctx.clip();
  const paper = ctx.createLinearGradient(0, 30, 0, height);
  paper.addColorStop(0.45, "#fff");
  paper.addColorStop(1, "#f3f5fa");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, width, 30);
  const shine = ctx.createLinearGradient(0, 0, 0, 30);
  shine.addColorStop(0, "rgba(255, 255, 255, 0.14)");
  shine.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = shine;
  ctx.fillRect(0, 0, width, 30);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  ctx.font = '700 14px "Public Sans", system-ui, sans-serif';
  ctx.fillText(month, width / 2, 17.5);
  ctx.fillStyle = "#131a2b";
  ctx.font = '800 38px "Public Sans", system-ui, sans-serif';
  ctx.fillText(day, width / 2, 30 + (height - 30) / 2 + 1);
  ctx.restore();
  trace(ctx, outline(width, height));
  ctx.strokeStyle = "rgba(19, 26, 43, 0.12)";
  ctx.lineWidth = 1;
  ctx.stroke();
  return c;
}

// the blank back of a page, with the print faintly showing through
function back(width, height, scale, front) {
  const { c, ctx } = sheet(width, height, scale);
  trace(ctx, outline(width, height));
  ctx.clip();
  const g = ctx.createLinearGradient(0, 0, width, height);
  g.addColorStop(0, "#f4f5f9");
  g.addColorStop(1, "#fdfdfe");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = 0.05;
  ctx.drawImage(front, 0, 0, width, height);
  return c;
}

// one page part-way through its turn, drawn on its own layer
function drawTurn(ctx, scale, width, height, fold, front, rear) {
  const { n, origin, radius } = fold;
  const page = outline(width, height);
  const depth = (q) => (q.x - origin.x) * n.x + (q.y - origin.y) * n.y;
  const paint = (image) => ctx.drawImage(image, 0, 0, width, height);
  const place = (a = 1, b = 0, c = 0, d = 1, e = 0, f = 0) => ctx.setTransform(scale * a, scale * b, scale * c, scale * d, scale * (e + MARGIN.left), scale * (f + MARGIN.top));

  // what is still lying flat
  const flat = cut(page, (q) => -depth(q));
  if (flat.length > 2) { ctx.save(); place(); trace(ctx, flat); ctx.clip(); paint(front); ctx.restore(); }

  const far = Math.max(...page.map(depth));
  if (far <= 0) return;
  const round = Math.PI * radius;
  const edges = [];
  for (let d = 0; d < Math.min(far, round); d += 1.2) edges.push(d);
  edges.push(Math.min(far, round));
  if (far > round) edges.push(far);
  for (let i = 0; i < edges.length - 1; i++) {
    const d0 = edges[i], d1 = edges[i + 1];
    if (d1 - d0 < 0.02) continue;
    const a = curled(d0, radius), b = curled(d1, radius);
    const k = (b - a) / (d1 - d0);
    const band = cut(cut(page, (q) => depth(q) - d0), (q) => d1 + 0.5 - depth(q));
    if (band.length < 3 || Math.abs(k) < 0.01) continue;
    const s = -(k - 1) * (origin.x * n.x + origin.y * n.y) + a - k * d0;
    const angle = Math.min(Math.PI, (d0 + d1) / 2 / radius);
    ctx.save();
    place(1 + (k - 1) * n.x * n.x, (k - 1) * n.x * n.y, (k - 1) * n.x * n.y, 1 + (k - 1) * n.y * n.y, n.x * s, n.y * s);
    trace(ctx, band);
    ctx.clip();
    const turned = angle > Math.PI / 2;
    paint(turned ? rear : front);
    // shade by how steeply the paper is standing, with a soft glint just past the top of the curl
    const dark = turned ? 0.02 + 0.2 * Math.max(0, 1 - (angle - Math.PI / 2) / 1.2) : 0.24 * Math.sin(angle) ** 2;
    ctx.fillStyle = "rgba(19, 26, 43, " + dark.toFixed(3) + ")";
    ctx.fill();
    const light = turned ? 0.55 * Math.max(0, 1 - Math.abs(angle - 2.45) / 0.5) : 0;
    if (light > 0) { ctx.fillStyle = "rgba(255, 255, 255, " + light.toFixed(3) + ")"; ctx.fill(); }
    ctx.restore();
  }
}

// the soft shadow a lifted page throws on the one beneath, just past the curl
function underShadow(ctx, scale, width, height, fold, strength) {
  if (strength <= 0) return;
  const { n, origin, radius } = fold;
  const at = (d) => ({ x: origin.x + n.x * d, y: origin.y + n.y * d });
  const from = at(radius * 0.55), to = at(radius + 20);
  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, scale * MARGIN.left, scale * MARGIN.top);
  const beneath = cut(outline(width, height), (q) => (q.x - from.x) * n.x + (q.y - from.y) * n.y);
  if (beneath.length > 2) {
    trace(ctx, beneath);
    ctx.clip();
    const shade = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
    shade.addColorStop(0, "rgba(19, 26, 43, " + (0.3 * strength).toFixed(3) + ")");
    shade.addColorStop(1, "rgba(19, 26, 43, 0)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
}

// The loose end of a page does not stay flat. The sheet is redrawn in thin upright strips, each lifted or lowered along a wave that grows towards the free end
// (left of `pivot`, the part still on the pad does not move), then lit on one side of each ripple and shaded on the other.
function flex(target, source, scale, width, pivot, amount, phase) {
  const { c, ctx } = target;
  const length = width * 1.05 * scale;
  const loose = (x) => clamp((pivot - x) / (width * scale * 0.9));
  const angle = (x) => (x / length) * Math.PI * 2 + phase;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, c.width, c.height);
  const step = Math.max(2, Math.round(1.5 * scale));
  const lift = (x) => Math.sin(angle(x)) * 11 * scale * amount * loose(x);
  for (let x = 0; x < c.width; x += step) {
    // each strip is tilted to run into the next, so the edges of the sheet stay smooth rather than stepping
    const from = lift(x), tilt = (lift(x + step) - from) / step;
    ctx.setTransform(1, tilt, 0, 1, 0, from - tilt * x);
    ctx.drawImage(source, x, 0, step, source.height, x, 0, step + 0.6, source.height);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-atop";
  const light = ctx.createLinearGradient(0, 0, c.width, 0);
  for (let i = 0; i <= 32; i++) {
    const x = (i / 32) * c.width;
    const slope = Math.cos(angle(x)) * loose(x) * amount;
    light.addColorStop(i / 32, slope > 0 ? "rgba(19, 26, 43, " + (0.24 * slope).toFixed(3) + ")" : "rgba(255, 255, 255, " + (-0.6 * slope).toFixed(3) + ")");
  }
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

// Plays the pages of one calendar. Returns a function that stops it. `onDone` runs once the last page has gone.
export function playPages(canvas, { pages, colour, start, onDone }) {
  const ctx = canvas.getContext?.("2d");
  if (!ctx) return () => {};
  const width = canvas.offsetWidth - MARGIN.left - MARGIN.right;
  const height = canvas.offsetHeight - MARGIN.top - MARGIN.bottom;
  if (width <= 0 || height <= 0) return () => {};
  const scale = Math.min(4, Math.max(2, (window.devicePixelRatio || 1) * 1.5));
  canvas.width = Math.round(canvas.offsetWidth * scale);
  canvas.height = Math.round(canvas.offsetHeight * scale);
  const layer = sheet(canvas.offsetWidth, canvas.offsetHeight, scale);
  const rippled = sheet(canvas.offsetWidth, canvas.offsetHeight, scale);
  let sheets = [];
  const build = () => { sheets = pages.map(({ month, day }) => { const front = face(width, height, scale, month, day, colour); return { front, rear: back(width, height, scale, front) }; }); };

  const draw = (elapsed) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let waiting = false;
    // bottom page first, so each page lies over the ones beneath it
    for (let i = pages.length - 1; i >= 0; i--) {
      const t = clamp((elapsed - i * GAP_MS) / PAGE_MS);
      if (t >= 1) continue;
      // pages under the next one still lying flat cannot be seen
      if (t === 0) { if (waiting) continue; if (i > 0 && elapsed - (i - 1) * GAP_MS <= 0) continue; waiting = true; }
      layer.ctx.setTransform(1, 0, 0, 1, 0, 0);
      layer.ctx.clearRect(0, 0, layer.c.width, layer.c.height);
      const fold = t > 0 && foldAt(t, width, height);
      if (fold) drawTurn(layer.ctx, scale, width, height, fold, sheets[i].front, sheets[i].rear);
      else { layer.ctx.setTransform(scale, 0, 0, scale, scale * MARGIN.left, scale * MARGIN.top); layer.ctx.drawImage(sheets[i].front, 0, 0, width, height); }
      const gone = smooth(0.54, 0.92, t);
      const bend = smooth(0.24, 0.55, t);
      const lift = smooth(0.4, 0.8, t);
      // once over, the sheet comes away: it drops faster as it goes, swaying and flexing
      const fall = smooth(0.55, 1, t) ** 1.6;
      const sway = Math.sin(fall * 6.5) * fall;
      if (fold) underShadow(ctx, scale, width, height, fold, smooth(0.04, 0.22, t) * (1 - smooth(0.5, 0.8, t)));
      ctx.save();
      ctx.globalAlpha = 1 - gone;
      ctx.shadowColor = "rgba(19, 26, 43, " + (0.3 * smooth(0, 0.2, t)).toFixed(3) + ")";
      ctx.shadowBlur = 7 * scale;
      ctx.shadowOffsetY = 3 * scale;
      const px = scale * (MARGIN.left + width * 0.3), py = scale * MARGIN.top;
      ctx.translate(px + (4 * lift + 6 * fall + 7 * sway) * scale, py + (8 * lift + 40 * fall) * scale);
      ctx.rotate(-0.04 * lift - 0.3 * fall + 0.07 * sway);
      ctx.transform(1 - 0.14 * Math.abs(sway), 0, 0.12 * sway, 1, 0, 0);
      const page = bend > 0 ? flex(rippled, layer.c, scale, width, (MARGIN.left + width * 0.75) * scale, bend, t * 10) : layer.c;
      ctx.drawImage(page, -px, -py);
      ctx.restore();
    }
  };

  let frame = 0, timer = 0, stopped = false, began = 0;
  const total = (pages.length - 1) * GAP_MS + PAGE_MS;
  const tick = (now) => {
    began ||= now;
    const elapsed = now - began;
    draw(elapsed);
    if (elapsed < total) frame = requestAnimationFrame(tick);
    else onDone?.();
  };
  build();
  draw(0);
  // drawn again if the page's own typeface arrives after the first frame
  document.fonts?.load('800 38px "Public Sans"').then(() => { if (!stopped && !began) { build(); draw(0); } }).catch(() => {});
  if (start !== null) timer = window.setTimeout(() => { frame = requestAnimationFrame(tick); }, start);
  return () => { stopped = true; window.clearTimeout(timer); cancelAnimationFrame(frame); };
}

// Draws a share card (see shareSpecs.js for what goes on it) onto a canvas and returns it as a PNG. Browser only; it is loaded when someone opens the share dialog, not with the page.
// Every card is the same record sheet: the site's name along the top, the subject on the dark left, the ranked figures on a white panel to the right, and the source along the foot.
// Space is shared out from the bottom up (foot, figures, then the heading), so nothing is ever drawn over anything else; what will not fit is left off.
import { FONT_DISPLAY, FONT_BODY, FONT_NUMERIC } from "../theme";
import { wrapLines } from "./shareSpecs";
import { drawReportCard, reportHeight, REPORT_W } from "./reportCard";
import { fullPortraitUrl, hqPortraitUrl } from "./portrait";
import { COVER_LEFT, COVER_RIGHT, PAGE_LEFT, PAGE_RIGHT, RIBBON, RULES_LEFT, RULES_RIGHT } from "./bookMark";

export const W = 1200;
export const H = 630;
const SCALE = 2;
const PAD = 56;
const MAST = 88; // the foot of the masthead
export const FOOT = 562; // the top of the source strip; nothing else is drawn below it
const PANEL_X = 712;
const STATS_BOTTOM = 540;

const BG = "#121a33";
const INK = "#ffffff";
const SOFT = "#b9c0da";
const FAINT = "#8c94b2";
const PAPER = "#f6f8fd";
const PAPER_INK = "#131a30";
const PAPER_SOFT = "#48506b";
const RULE = "rgba(255,255,255,0.14)";
const PAPER_RULE = "#dde2ee";

async function loadFonts() {
  if (!document.fonts?.load) return;
  try {
    await Promise.all([
      document.fonts.load(`700 56px ${FONT_DISPLAY}`),
      document.fonts.load(`400 24px ${FONT_BODY}`),
      document.fonts.load(`700 20px ${FONT_BODY}`),
      document.fonts.load(`600 54px ${FONT_NUMERIC}`),
    ]);
  } catch {
    // The card still draws, in the fallback fonts.
  }
}

const parts = (hex) => {
  const h = String(hex).replace("#", "");
  return /^[0-9a-f]{6}$/i.test(h) ? [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) : null;
};
// A colour moved part of the way to white (amount > 0) or to black (amount < 0), so it stays readable on the dark or the white part of the card.
function shade(hex, amount) {
  const rgb = parts(hex);
  if (!rgb) return hex;
  const to = amount > 0 ? 255 : 0;
  return `#${rgb.map((v) => Math.round(v + (to - v) * Math.abs(amount)).toString(16).padStart(2, "0")).join("")}`;
}
// How light a colour looks, 0 to 1.
const lightness = (hex) => {
  const rgb = parts(hex);
  return rgb ? (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255 : 0.4;
};

// Text cut with an ellipsis so it fits one line.
function fit(ctx, text, maxWidth) {
  let t = String(text ?? "");
  if (ctx.measureText(t).width <= maxWidth) return t;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxWidth) t = t.slice(0, -1).trimEnd();
  return `${t}…`;
}

const wrap = (ctx, text, width, lines) => wrapLines(text, (t) => ctx.measureText(t).width, width, lines);

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function text(ctx, value, x, y, { font, colour, align = "left" }) {
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(value, x, y);
}

// ---------- the panel on the right ----------

const PANEL_LEFT = PANEL_X + 40;
const PANEL_W = W - 40 - PANEL_LEFT;
const PANEL_BOTTOM = FOOT - 20;

// How a bar's label breaks into lines beside its value: whole words on up to two lines, so a long name is never cut off part-way through.
function barLayout(ctx, b, w) {
  ctx.font = `700 21px ${FONT_NUMERIC}`;
  const valueW = ctx.measureText(b.valueText).width;
  ctx.font = `500 20px ${FONT_BODY}`;
  const lines = wrap(ctx, b.label, w - valueW - 18, 2);
  return { lines: lines.length ? lines : [""] };
}

const barHeight = (layout) => 56 + (layout.lines.length - 1) * 24;

function drawBar(ctx, b, layout, x, top, w) {
  text(ctx, b.valueText, x + w, top + 24, { font: `700 21px ${FONT_NUMERIC}`, colour: PAPER_INK, align: "right" });
  layout.lines.forEach((line, i) => text(ctx, line, x, top + 24 + i * 24, { font: `500 20px ${FONT_BODY}`, colour: PAPER_INK }));
  const y = top + 35 + (layout.lines.length - 1) * 24;
  ctx.fillStyle = "#e4e8f3";
  roundRect(ctx, x, y, w, 11, 5.5);
  ctx.fill();
  const width = Math.max(11, Math.min(1, b.fraction) * w);
  ctx.fillStyle = b.colour;
  roundRect(ctx, x, y, width, 11, 5.5);
  ctx.fill();
  // A pale party colour (a yellow) is edged so it does not fade into the white.
  if (lightness(b.colour) > 0.66) {
    ctx.strokeStyle = shade(b.colour, -0.35);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

// A heading, the bars, then up to two short facts. Whatever does not fit above the foot is left off from the bottom (the second fact first, then the last bars).
function drawPanel(ctx, spec) {
  const titled = Boolean(spec.panelTitle);
  const bars = (spec.bars ?? []).slice(0, titled || spec.panelFacts?.length ? 4 : 6);
  const facts = (spec.panelFacts ?? []).slice(0, 2);
  let top0 = MAST + (titled ? 70 : 34);
  const plan = (nBars, nFacts) => {
    const rows = bars.slice(0, nBars).map((b) => ({ b, layout: barLayout(ctx, b, PANEL_W) }));
    ctx.font = `500 19px ${FONT_BODY}`;
    const fs = facts.slice(0, nFacts).map((f) => ({ f, lines: wrap(ctx, f.text, PANEL_W, 3) }));
    const height = rows.reduce((t, r) => t + barHeight(r.layout), 0) + fs.reduce((t, r) => t + 46 + r.lines.length * 25, 0);
    return { rows, fs, height };
  };
  let nBars = bars.length;
  let nFacts = facts.length;
  let layout = plan(nBars, nFacts);
  while (top0 + layout.height > PANEL_BOTTOM && (nFacts > 0 || nBars > 1)) {
    if (nFacts > 0 && (nBars <= 3 || nFacts > 1)) nFacts -= 1;
    else nBars -= 1;
    layout = plan(nBars, nFacts);
  }

  // With no heading over them the bars sit in the middle of the panel.
  if (!titled) top0 = Math.max(top0, Math.round((MAST + FOOT - layout.height) / 2) - 30);

  if (titled) {
    ctx.font = `700 22px ${FONT_BODY}`;
    text(ctx, fit(ctx, spec.panelTitle, PANEL_W), PANEL_LEFT, MAST + 46, { font: `700 22px ${FONT_BODY}`, colour: PAPER_INK });
  }
  let top = top0;
  layout.rows.forEach((r) => {
    drawBar(ctx, r.b, r.layout, PANEL_LEFT, top, PANEL_W);
    top += barHeight(r.layout);
  });
  layout.fs.forEach(({ f, lines }) => {
    ctx.fillStyle = PAPER_RULE;
    ctx.fillRect(PANEL_LEFT, top + 10, PANEL_W, 1);
    text(ctx, f.label, PANEL_LEFT, top + 35, { font: `700 16px ${FONT_BODY}`, colour: PAPER_SOFT });
    lines.forEach((line, i) => text(ctx, line, PANEL_LEFT, top + 60 + i * 25, { font: `500 19px ${FONT_BODY}`, colour: PAPER_INK }));
    top += 46 + lines.length * 25;
  });
}

// A line chart of one series: the line, a soft fill under it, the first and last values, and the years at each end.
function drawLine(ctx, line, accent) {
  const pts = (line.points ?? []).filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));
  if (pts.length < 2) return;
  const x = PANEL_LEFT;
  const w = PANEL_W;
  const stroke = lightness(accent) > 0.55 ? shade(accent, -0.35) : accent;
  ctx.font = `700 21px ${FONT_BODY}`;
  wrap(ctx, line.label ?? "", w, 2).forEach((l, i) => text(ctx, l, x, MAST + 46 + i * 27, { font: `700 21px ${FONT_BODY}`, colour: PAPER_INK }));
  const top = MAST + 128;
  const bottom = FOOT - 62;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  let lo = Math.min(...ys);
  let hi = Math.max(...ys);
  if (hi === lo) { hi += 1; lo -= 1; }
  const pad = (hi - lo) * 0.08;
  lo -= pad;
  hi += pad;
  const px = (t) => x + 6 + ((t - x0) / (x1 - x0 || 1)) * (w - 12 - 90);
  const py = (v) => bottom - ((v - lo) / (hi - lo)) * (bottom - top);
  const trace = () => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(px(p[0]), py(p[1])) : ctx.moveTo(px(p[0]), py(p[1])))); };
  trace();
  ctx.lineTo(px(pts.at(-1)[0]), bottom);
  ctx.lineTo(px(pts[0][0]), bottom);
  ctx.closePath();
  const fill = ctx.createLinearGradient(0, top, 0, bottom);
  fill.addColorStop(0, `${stroke}40`);
  fill.addColorStop(1, `${stroke}00`);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.fillStyle = PAPER_RULE;
  ctx.fillRect(x, bottom, w, 1);
  trace();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();
  const end = pts.at(-1);
  ctx.beginPath();
  ctx.arc(px(end[0]), py(end[1]), 7, 0, Math.PI * 2);
  ctx.fillStyle = stroke;
  ctx.fill();
  ctx.font = `700 24px ${FONT_NUMERIC}`;
  text(ctx, fit(ctx, line.lastText ?? "", 80), px(end[0]) + 12, py(end[1]) + 8, { font: `700 24px ${FONT_NUMERIC}`, colour: PAPER_INK });
  const small = { font: `400 17px ${FONT_BODY}`, colour: PAPER_SOFT };
  ctx.font = small.font;
  text(ctx, fit(ctx, [line.firstLabel, line.firstText].filter(Boolean).join(": "), 220), x, bottom + 28, small);
  text(ctx, fit(ctx, line.lastLabel ?? "", 150), x + w - 90, bottom + 28, { ...small, align: "right" });
}

function drawHexes(ctx, hexes) {
  const x = PANEL_X + 24;
  const y = MAST + 18;
  const w = W - x - 24;
  const h = FOOT - y - 18;
  const xs = hexes.map((c) => c.x);
  const ys = hexes.map((c) => c.y);
  const minX = Math.min(...xs) - 1;
  const maxX = Math.max(...xs) + 1;
  const minY = Math.min(...ys) - 1;
  const maxY = Math.max(...ys) + 1;
  const scale = Math.min(w / (maxX - minX), h / (maxY - minY));
  const ox = x + (w - (maxX - minX) * scale) / 2;
  const oy = y + (h - (maxY - minY) * scale) / 2;
  for (const c of hexes) {
    const cx = ox + (c.x - minX) * scale;
    const cy = oy + (c.y - minY) * scale;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 180) * (60 * i - 30);
      const px = cx + scale * 0.95 * Math.cos(a);
      const py = cy + scale * 0.95 * Math.sin(a);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = c.colour;
    ctx.fill();
  }
}

// ---------- the portrait, the masthead and the foot ----------
// The MP's portrait, loaded so it can be drawn on the card: the sharp 512-pixel copy kept on this site where there is one (the card draws the face at several hundred pixels, so the
// 128-pixel copy would look soft), then Parliament's own 240-pixel picture. Parliament's picture server allows images to be used this way, but a copy the page already showed without
// asking is kept by the browser without that permission and would spoil the image, so a harmless extra word on its address asks for a fresh one. Resolves to null if no picture can be
// had in a few seconds; the card is then drawn with the person's initials instead.
function loadOne(src) {
  return new Promise((resolve) => {
    const img = new Image();
    const timer = setTimeout(() => resolve(null), 6000);
    img.crossOrigin = "anonymous";
    img.onload = () => { clearTimeout(timer); resolve(img.naturalWidth > 0 ? img : null); };
    img.onerror = () => { clearTimeout(timer); resolve(null); };
    img.src = src;
  });
}

async function loadPortrait(url) {
  if (!url || typeof Image === "undefined") return null;
  const sharp = hqPortraitUrl(url);
  if (sharp) { const img = await loadOne(sharp); if (img) return img; }
  const full = fullPortraitUrl(url);
  return loadOne(`${full}${full.includes("?") ? "&" : "?"}card=1`);
}

// The portrait: a tall rounded frame with the party colour along its foot, or the person's initials on that colour.
const FACE = { x: PAD, y: MAST + 34, w: 176, h: 216 };
function drawPortrait(ctx, photo, initials, accent, box = FACE) {
  const { x, y, w, h } = box;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = BG;
  roundRect(ctx, x, y, w, h, 20);
  ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, x, y, w, h, 20);
  ctx.clip();
  if (photo) {
    // Fill the frame, losing the sides of a wide picture or the foot of a tall one (faces are at the top).
    const sw = Math.min(photo.naturalWidth, photo.naturalHeight * (w / h));
    const sh = sw * (h / w);
    ctx.fillStyle = "#e8ebf2";
    ctx.fillRect(x, y, w, h);
    ctx.drawImage(photo, (photo.naturalWidth - sw) / 2, 0, sw, sh, x, y, w, h);
  } else {
    ctx.fillStyle = accent;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = lightness(accent) > 0.6 ? PAPER_INK : INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 70px ${FONT_DISPLAY}`;
    ctx.fillText(initials, x + w / 2, y + h / 2);
  }
  ctx.fillStyle = accent;
  ctx.fillRect(x, y + h - 9, w, 9);
  ctx.restore();
}

// The site's book mark and name, and what kind of card this is.
function drawMasthead(ctx, spec, accent, hasPanel) {
  if (typeof Path2D !== "undefined") {
    ctx.save();
    ctx.translate(PAD, 30);
    ctx.scale(0.5, 0.5);
    const paint = (d, colour) => { ctx.fillStyle = colour; ctx.fill(new Path2D(d)); };
    [COVER_LEFT, COVER_RIGHT].forEach((d) => paint(d, "#3f6fe0"));
    [PAGE_LEFT, PAGE_RIGHT].forEach((d) => paint(d, "#ffffff"));
    paint(RIBBON, "#e9a93a");
    ctx.strokeStyle = "#3f6fe0";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    [...RULES_LEFT, ...RULES_RIGHT].forEach((d) => ctx.stroke(new Path2D(d)));
    ctx.restore();
  }
  text(ctx, "Domesday Live", PAD + 74, 61, { font: `700 28px ${FONT_DISPLAY}`, colour: INK });
  const right = hasPanel ? PANEL_X - 36 : W - PAD;
  ctx.font = `600 19px ${FONT_BODY}`;
  text(ctx, fit(ctx, spec.kicker ?? "", right - 360), right, 59, { font: `600 19px ${FONT_BODY}`, colour: shade(accent, 0.55), align: "right" });
  ctx.fillStyle = RULE;
  ctx.fillRect(PAD, MAST, right - PAD, 1);
}

// Where the figures came from, and the address. The site's name is already along the top, so it is taken off the front of the source line.
export function sourceLine(footer) {
  const bits = String(footer ?? "").split(" · ").filter((b) => b && b !== "Domesday Live");
  const line = bits.join(", ");
  return line.charAt(0).toUpperCase() + line.slice(1);
}

function drawFoot(ctx, spec, foot = FOOT, height = H) {
  ctx.fillStyle = "#0b1024";
  ctx.fillRect(0, foot, W, height - foot);
  ctx.font = `400 18px ${FONT_BODY}`;
  text(ctx, fit(ctx, sourceLine(spec.footer), W - PAD * 2 - 280), PAD, foot + 41, { font: `400 18px ${FONT_BODY}`, colour: FAINT });
  text(ctx, "domesdaylive.co.uk", W - PAD, foot + 41, { font: `700 19px ${FONT_BODY}`, colour: INK, align: "right" });
}

// Rows of seats in a half circle, for a card with nothing to chart.
function drawSeats(ctx, accent) {
  const cx = W - 250;
  const cy = FOOT - 44;
  ctx.fillStyle = `${shade(accent, 0.35)}66`;
  for (let ring = 0; ring < 6; ring++) {
    const r = 70 + ring * 29;
    const n = 9 + ring * 4;
    for (let i = 0; i < n; i++) {
      const a = Math.PI - (Math.PI * i) / (n - 1);
      ctx.beginPath();
      ctx.arc(cx + r * Math.cos(a), cy - r * Math.sin(a), 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ---------- the figures and the heading ----------

// The big figures, placed from the bottom up. Returns where they start, so the heading knows how much room it has.
function layoutStats(ctx, stats, width, hasPanel) {
  if (!stats.length) return { top: STATS_BOTTOM + 10, draw: () => {} };
  const cols = hasPanel ? Math.min(2, stats.length) : Math.min(4, stats.length);
  const colW = Math.min(width / cols, hasPanel ? width / 2 : 290);
  ctx.font = `400 19px ${FONT_BODY}`;
  const labels = stats.map((s) => wrap(ctx, s.label, colW - 28, 2));
  const rows = [];
  for (let i = 0; i < stats.length; i += cols) rows.push(Math.max(...labels.slice(i, i + cols).map((l) => l.length)));
  const rowH = rows.map((lines) => 72 + (lines - 1) * 22);
  const height = rowH.reduce((t, h) => t + h, 0) + (rows.length - 1) * 16;
  const top = STATS_BOTTOM - height;
  const draw = () => {
    ctx.fillStyle = RULE;
    ctx.fillRect(PAD, top - 16, width, 1);
    let y = top;
    rows.forEach((_, r) => {
      stats.slice(r * cols, r * cols + cols).forEach((s, c) => {
        const x = PAD + c * colW;
        ctx.font = `600 46px ${FONT_NUMERIC}`;
        text(ctx, fit(ctx, s.value, colW - 20), x, y + 40, { font: `600 46px ${FONT_NUMERIC}`, colour: INK });
        labels[r * cols + c].forEach((line, j) => text(ctx, line, x, y + 68 + j * 22, { font: `400 19px ${FONT_BODY}`, colour: SOFT }));
      });
      y += rowH[r] + 16;
    });
  };
  return { top, draw };
}

// A note made of parts loses whole parts from the end before any is cut off part-way.
function noteLines(ctx, spec, width, room) {
  if (!spec.note || room < 1) return [];
  ctx.font = `400 19px ${FONT_BODY}`;
  let lines = wrap(ctx, spec.note, width, room);
  const bits = spec.noteParts ?? [];
  for (let k = bits.length; k >= 1; k--) {
    const all = `${bits.slice(0, k).join(". ")}.`;
    lines = wrap(ctx, all, width, room);
    if (!lines.at(-1)?.endsWith("…") || all.endsWith("…")) break;
  }
  return lines;
}

const drawNote = (ctx, lines, x, y) => lines.forEach((line, i) => text(ctx, line, x, y + i * 26, { font: `400 19px ${FONT_BODY}`, colour: SOFT }));

// The largest of the sizes at which the title fits its lines and the whole heading fits above `limit`.
function chooseTitle(ctx, title, width, sizes, heightOf, limit) {
  let chosen = null;
  for (const size of sizes) {
    ctx.font = `700 ${size}px ${FONT_DISPLAY}`;
    const lines = wrap(ctx, title, width, 2);
    chosen = { size, lines };
    const whole = !lines.at(-1)?.endsWith("…") || String(title).endsWith("…");
    if (whole && heightOf(chosen) <= limit) break;
  }
  return chosen;
}

function drawTitle(ctx, { size, lines }, x, top) {
  lines.forEach((line, i) => text(ctx, line, x, top + Math.round(size * 0.8) + i * Math.round(size * 1.08), { font: `700 ${size}px ${FONT_DISPLAY}`, colour: INK }));
  return top + Math.round(size * 0.8) + (lines.length - 1) * Math.round(size * 1.08); // the last line's baseline
}

// A person: portrait, then name, party and seat beside it, with their posts under those.
function drawPersonHeading(ctx, spec, accent, width, limit) {
  const x = FACE.x + FACE.w + 28;
  const w = PAD + width - x;
  const [first, ...rest] = String(spec.subtitle ?? "").split(" · ").filter(Boolean);
  const top = FACE.y + 2;
  const nameBottom = (t) => top + Math.round(t.size * 0.8) + (t.lines.length - 1) * Math.round(t.size * 1.08);
  const title = chooseTitle(ctx, spec.title, w, [52, 44, 38, 33], (t) => nameBottom(t) + (first ? 54 : 0) + (rest.length ? 36 : 0), limit);
  let y = drawTitle(ctx, title, x, top);
  if (first) {
    ctx.font = `700 18px ${FONT_BODY}`;
    const label = fit(ctx, first, w - 32);
    const pillW = ctx.measureText(label).width + 32;
    ctx.fillStyle = accent;
    roundRect(ctx, x, y + 18, pillW, 36, 18);
    ctx.fill();
    if (lightness(accent) < 0.18) { ctx.strokeStyle = shade(accent, 0.4); ctx.lineWidth = 1.5; ctx.stroke(); }
    text(ctx, label, x + 16, y + 42, { font: `700 18px ${FONT_BODY}`, colour: lightness(accent) > 0.6 ? PAPER_INK : INK });
    y += 54;
  }
  if (rest.length) {
    ctx.font = `400 23px ${FONT_BODY}`;
    text(ctx, fit(ctx, rest.join(", "), w), x, y + 34, { font: `400 23px ${FONT_BODY}`, colour: SOFT });
    y += 36;
  }
  const room = Math.min(3, Math.floor((limit - (y + 34)) / 26) + 1);
  drawNote(ctx, noteLines(ctx, spec, w, room), x, y + 34);
}

// Anything else: a title, what it is about, then its note or the key to its colours.
function drawHeading(ctx, spec, width, limit, big) {
  const top = MAST + 36;
  ctx.font = `400 24px ${FONT_BODY}`;
  const sub = wrap(ctx, String(spec.subtitle ?? "").split(" · ").join(", "), width, big ? 4 : 2);
  const legend = (spec.legend ?? []).slice(0, 6);
  const extra = sub.length * 34 + (legend.length ? Math.ceil(legend.length / 2) * 32 + 20 : 0);
  const title = chooseTitle(ctx, spec.title, width, big ? [70, 60, 50, 42] : [56, 48, 40, 34], (t) => top + Math.round(t.size * 0.8) + (t.lines.length - 1) * Math.round(t.size * 1.08) + 8 + extra, limit);
  let y = drawTitle(ctx, title, PAD, top);
  sub.forEach((line, i) => text(ctx, line, PAD, y + 44 + i * 34, { font: `400 24px ${FONT_BODY}`, colour: SOFT }));
  y += sub.length ? 44 + (sub.length - 1) * 34 : 0;
  if (legend.length) {
    legend.forEach((k, i) => {
      const x = PAD + (i % 2) * 300;
      const row = y + 46 + Math.floor(i / 2) * 32;
      ctx.fillStyle = k.colour;
      roundRect(ctx, x, row - 15, 16, 16, 4);
      ctx.fill();
      ctx.font = `400 19px ${FONT_BODY}`;
      text(ctx, fit(ctx, k.label, 260), x + 26, row, { font: `400 19px ${FONT_BODY}`, colour: SOFT });
    });
    y += 46 + (Math.ceil(legend.length / 2) - 1) * 32;
  }
  const room = Math.min(3, Math.floor((limit - (y + 42)) / 26) + 1);
  drawNote(ctx, noteLines(ctx, spec, width, room), PAD, y + 42);
}

const kit = () => ({ text, wrap, fit, roundRect, shade, lightness, drawMasthead, drawPortrait, drawFoot });

// A card's size: an MP's report card is taller than the rest, by as much as it has to say.
export const cardSize = (spec, ctx) => (spec?.layout === "report" ? [REPORT_W, reportHeight(ctx, spec, kit())] : [W, H]);

// The whole card, on a canvas context of that size. Separate from the canvas itself so a test can check what goes where.
export function drawShareCard(ctx, spec, photo = null) {
  if (spec.layout === "report") return drawReportCard(ctx, spec, photo, kit());
  const accent = spec.accent || "#1E4FB8";
  const wantsPortrait = Boolean(spec.photo || spec.initials);
  const hasBars = Boolean(spec.bars?.length || spec.panelFacts?.length);
  const hasPanel = Boolean(hasBars || spec.hexes?.length || spec.line?.points?.length);
  const stats = (spec.stats ?? []).slice(0, 4);
  const seats = !hasPanel && !wantsPortrait && stats.length <= 2;

  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(0, 0, 20, 0, 0, 640);
  glow.addColorStop(0, `${accent}3d`);
  glow.addColorStop(1, `${accent}00`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  if (hasPanel) {
    ctx.fillStyle = PAPER;
    ctx.fillRect(PANEL_X, 0, W - PANEL_X, FOOT);
  }
  if (seats) drawSeats(ctx, accent);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, W, 8);

  drawMasthead(ctx, spec, accent, hasPanel);

  const width = hasPanel ? PANEL_X - 36 - PAD : W - PAD * 2;
  const figures = layoutStats(ctx, stats, width, hasPanel);
  const limit = stats.length ? figures.top - 36 : FOOT - 30;
  if (wantsPortrait) {
    drawPortrait(ctx, photo, spec.initials ?? "", accent);
    drawPersonHeading(ctx, spec, accent, width, limit);
  } else drawHeading(ctx, spec, seats ? 640 : width, limit, !hasPanel);
  figures.draw();

  if (hasBars) drawPanel(ctx, spec);
  if (spec.line?.points?.length) drawLine(ctx, spec.line, accent);
  if (spec.hexes?.length) drawHexes(ctx, spec.hexes);
  drawFoot(ctx, spec);
}

export async function renderShareCard(spec, { withPhoto = true } = {}) {
  await loadFonts();
  const photo = withPhoto && spec.photo ? await loadPortrait(spec.photo) : null;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const [w, h] = cardSize(spec, ctx); // measuring needs the context; setting the size afterwards clears it
  canvas.width = w * SCALE;
  canvas.height = h * SCALE;
  ctx.scale(SCALE, SCALE);
  drawShareCard(ctx, spec, photo);

  // A portrait the browser would not let be exported spoils the whole image; if so, draw the card again with initials in its place.
  try {
    return await new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't make the image"))), "image/png"));
  } catch (error) {
    if (photo) return renderShareCard(spec, { withPhoto: false });
    throw error;
  }
}

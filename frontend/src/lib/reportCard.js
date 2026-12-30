// Draws an MP's report card (mpReportSpec in shareSpecs.js): a taller picture than the other share cards, so it has room for the post they hold,
// the posts they held before, how they won the seat, where their declared money came from and what they do in the Commons.
// The top is navy (who they are, their job, four figures); the lower part is white, in two columns of short sections.
// The drawing helpers come from shareCard.js as `kit`, so the two files never import each other.
import { FONT_DISPLAY, FONT_BODY, FONT_NUMERIC } from "../theme";

export const REPORT_W = 1200;
export const REPORT_H = 1500; // the tallest it gets
const MIN_H = 1080;
const FOOT_H = 68;
const PAD = 56;
const FACE = { x: PAD, y: 122, w: 224, h: 276 };
const COL_GAP = 56;
const COL_W = (REPORT_W - PAD * 2 - COL_GAP) / 2;
const PAPER_TOP = 750;

const INK = "#ffffff";
const SOFT = "#c3c9e0";
const PAPER = "#f6f8fd";
const PAPER_INK = "#131a30";
const PAPER_SOFT = "#48506b";
const PAPER_RULE = "#d9deec";

// Name, party, seat and how long they have been there, beside the portrait.
function drawWho(ctx, spec, accent, kit) {
  const x = FACE.x + FACE.w + 36;
  const w = REPORT_W - PAD - x;
  const sizes = [68, 58, 50, 42];
  let size = sizes.at(-1);
  let lines = [];
  for (const s of sizes) {
    ctx.font = `700 ${s}px ${FONT_DISPLAY}`;
    lines = kit.wrap(ctx, spec.title, w, 2);
    size = s;
    if (!lines.at(-1)?.endsWith("…") && (lines.length === 1 || s <= 58)) break;
  }
  const step = Math.round(size * 1.08);
  lines.forEach((line, i) => kit.text(ctx, line, x, FACE.y + Math.round(size * 0.82) + i * step, { font: `700 ${size}px ${FONT_DISPLAY}`, colour: INK }));
  let y = FACE.y + Math.round(size * 0.82) + (lines.length - 1) * step + 24;
  const [party, ...rest] = String(spec.subtitle ?? "").split(" · ").filter(Boolean);
  if (party) {
    ctx.font = `700 22px ${FONT_BODY}`;
    const label = kit.fit(ctx, party, w - 40);
    ctx.fillStyle = accent;
    kit.roundRect(ctx, x, y, ctx.measureText(label).width + 40, 44, 22);
    ctx.fill();
    kit.text(ctx, label, x + 20, y + 30, { font: `700 22px ${FONT_BODY}`, colour: kit.lightness(accent) > 0.6 ? PAPER_INK : INK });
    y += 44;
  }
  if (rest.length) {
    ctx.font = `600 29px ${FONT_BODY}`;
    kit.text(ctx, kit.fit(ctx, rest.join(", "), w), x, y + 42, { font: `600 29px ${FONT_BODY}`, colour: INK });
    y += 42;
  }
  if (spec.since) {
    ctx.font = `400 23px ${FONT_BODY}`;
    kit.text(ctx, kit.fit(ctx, spec.since, w), x, y + 36, { font: `400 23px ${FONT_BODY}`, colour: SOFT });
  }
}

// The job they hold now, in its own band across the card. Two posts sit side by side.
const ROLE = { y: 424, h: 156 };
function drawRole(ctx, role, accent, kit) {
  const w = REPORT_W - PAD * 2;
  ctx.save();
  kit.roundRect(ctx, PAD, ROLE.y, w, ROLE.h, 18);
  ctx.clip();
  ctx.fillStyle = "rgba(255,255,255,0.09)";
  ctx.fillRect(PAD, ROLE.y, w, ROLE.h);
  ctx.fillStyle = accent;
  ctx.fillRect(PAD, ROLE.y, 10, ROLE.h);
  ctx.restore();
  const posts = role.posts.slice(0, 2);
  const each = (w - 38 - 28 - (posts.length - 1) * 36) / posts.length;
  const sizes = posts.length > 1 ? [25, 22] : [36, 31, 27];
  const fitted = posts.map((p) => {
    let size = sizes.at(-1);
    let lines = [];
    for (const s of sizes) {
      ctx.font = `700 ${s}px ${FONT_DISPLAY}`;
      lines = kit.wrap(ctx, p.title, each, 2);
      size = s;
      if (!lines.at(-1)?.endsWith("…")) break;
    }
    const step = Math.round(size * 1.14);
    // From the label's top to the foot of the last line drawn.
    return { ...p, size, lines, step, height: 54 + size * 0.8 + (lines.length - 1) * step + (p.note ? 34 : 6) };
  });
  // The words sit in the middle of the band, however many lines they take.
  const top = ROLE.y + Math.max(10, Math.round((ROLE.h - Math.max(...fitted.map((f) => f.height))) / 2));
  kit.text(ctx, role.label, PAD + 38, top + 20, { font: `700 20px ${FONT_BODY}`, colour: kit.shade(accent, 0.6) });
  fitted.forEach((p, i) => {
    const x = PAD + 38 + i * (each + 36);
    const first = top + 36 + Math.round(p.size * 0.8);
    p.lines.forEach((line, j) => kit.text(ctx, line, x, first + j * p.step, { font: `700 ${p.size}px ${FONT_DISPLAY}`, colour: INK }));
    if (p.note) {
      ctx.font = `400 19px ${FONT_BODY}`;
      kit.text(ctx, kit.fit(ctx, p.note, each), x, first + (p.lines.length - 1) * p.step + 34, { font: `400 19px ${FONT_BODY}`, colour: SOFT });
    }
  });
}

// Up to four figures in a row.
function drawFigures(ctx, stats, kit) {
  if (!stats.length) return;
  const w = (REPORT_W - PAD * 2) / Math.max(stats.length, 3);
  stats.slice(0, 4).forEach((s, i) => {
    const x = PAD + i * w;
    if (i > 0) {
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(x - 14, 610, 1, 104);
    }
    ctx.font = `600 54px ${FONT_NUMERIC}`;
    kit.text(ctx, kit.fit(ctx, s.value, w - 28), x + 4, 658, { font: `600 54px ${FONT_NUMERIC}`, colour: INK });
    ctx.font = `400 19px ${FONT_BODY}`;
    kit.wrap(ctx, s.label, stats.length < 3 ? 480 : w - 36, 2).forEach((line, j) => kit.text(ctx, line, x + 4, 692 + j * 23, { font: `400 19px ${FONT_BODY}`, colour: SOFT }));
  });
}

const HEAD = 46; // a section's heading and the room under it
const AFTER = 26; // between one section and the next

// How one item of a section lays out: its height, and how to draw it from a given top.
function plan(ctx, kind, item, accent, kit) {
  if (kind === "bars") {
    ctx.font = `700 23px ${FONT_NUMERIC}`;
    const valueW = ctx.measureText(item.valueText).width;
    ctx.font = `500 22px ${FONT_BODY}`;
    const lines = kit.wrap(ctx, item.label, COL_W - valueW - 20, 2);
    const h = 58 + (lines.length - 1) * 27;
    return { h, draw: (x, top) => {
      kit.text(ctx, item.valueText, x + COL_W, top + 22, { font: `700 23px ${FONT_NUMERIC}`, colour: PAPER_INK, align: "right" });
      lines.forEach((line, i) => kit.text(ctx, line, x, top + 22 + i * 27, { font: `500 22px ${FONT_BODY}`, colour: PAPER_INK }));
      const y = top + 34 + (lines.length - 1) * 27;
      ctx.fillStyle = "#e1e6f3";
      kit.roundRect(ctx, x, y, COL_W, 10, 5);
      ctx.fill();
      ctx.fillStyle = kit.lightness(item.colour) > 0.66 ? kit.shade(item.colour, -0.3) : item.colour;
      kit.roundRect(ctx, x, y, Math.max(10, Math.min(1, item.fraction) * COL_W), 10, 5);
      ctx.fill();
    } };
  }
  if (kind === "posts") {
    ctx.font = `600 22px ${FONT_BODY}`;
    const lines = kit.wrap(ctx, item.title, COL_W - 30, 2);
    const h = lines.length * 27 + 34;
    return { h, draw: (x, top) => {
      ctx.fillStyle = kit.lightness(accent) > 0.66 ? kit.shade(accent, -0.3) : accent;
      ctx.beginPath();
      ctx.arc(x + 7, top + 13, 7, 0, Math.PI * 2);
      ctx.fill();
      lines.forEach((line, i) => kit.text(ctx, line, x + 30, top + 21 + i * 27, { font: `600 22px ${FONT_BODY}`, colour: PAPER_INK }));
      kit.text(ctx, item.years, x + 30, top + 21 + lines.length * 27, { font: `400 19px ${FONT_BODY}`, colour: PAPER_SOFT });
    } };
  }
  ctx.font = `500 22px ${FONT_BODY}`;
  const lines = kit.wrap(ctx, item, COL_W, 4);
  return { h: lines.length * 30 + 4, draw: (x, top) => lines.forEach((line, i) => kit.text(ctx, line, x, top + 22 + i * 30, { font: `500 22px ${FONT_BODY}`, colour: PAPER_INK })) };
}

// A column of sections, filled from the top. A list loses items from the end before its section is left out; nothing is drawn over the foot.
function drawColumn(ctx, sections, x, start, foot, accent, kit) {
  const bottom = foot - 22;
  let top = start;
  for (const section of sections) {
    const room = bottom - top - HEAD;
    const rows = section.items.map((item) => plan(ctx, section.kind, item, accent, kit));
    let used = 0;
    let n = 0;
    while (n < rows.length && used + rows[n].h <= room) used += rows[n++].h;
    if (!n) continue;
    kit.text(ctx, section.title, x, top + 22, { font: `700 26px ${FONT_DISPLAY}`, colour: PAPER_INK });
    ctx.fillStyle = PAPER_RULE;
    ctx.fillRect(x, top + 34, COL_W, 2);
    let y = top + HEAD;
    rows.slice(0, n).forEach((r) => { r.draw(x, y); y += r.h; });
    top = y + AFTER;
  }
}

// How tall a column would be with nothing left out.
const natural = (ctx, sections, accent, kit) => sections.reduce((t, section) => t + HEAD + section.items.reduce((n, item) => n + plan(ctx, section.kind, item, accent, kit).h, 0) + AFTER, 0) - AFTER;

// As tall as what there is to say, within limits, so an MP with little on record does not get half a card of white.
export function reportHeight(ctx, spec, kit) {
  const accent = spec.accent || "#1E4FB8";
  const tallest = Math.max(0, ...(spec.columns ?? []).map((c) => (c.length ? natural(ctx, c, accent, kit) : 0)));
  return Math.round(Math.min(REPORT_H, Math.max(MIN_H, PAPER_TOP + 30 + tallest + 52 + FOOT_H)));
}

export function drawReportCard(ctx, spec, photo, kit) {
  const accent = spec.accent || "#1E4FB8";
  const height = reportHeight(ctx, spec, kit);
  const foot = height - FOOT_H;
  ctx.fillStyle = "#121a33";
  ctx.fillRect(0, 0, REPORT_W, height);
  const glow = ctx.createRadialGradient(0, 0, 20, 0, 0, 760);
  glow.addColorStop(0, `${accent}45`);
  glow.addColorStop(1, `${accent}00`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, REPORT_W, PAPER_TOP);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, REPORT_W, 8);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, PAPER_TOP, REPORT_W, foot - PAPER_TOP);

  kit.drawMasthead(ctx, spec, accent, false);
  kit.drawPortrait(ctx, photo, spec.initials ?? "", accent, FACE);
  drawWho(ctx, spec, accent, kit);
  if (spec.role?.posts?.length) drawRole(ctx, spec.role, accent, kit);
  drawFigures(ctx, spec.stats ?? [], kit);
  const [left = [], right = []] = spec.columns ?? [];
  // Both columns start level.
  drawColumn(ctx, left, PAD, PAPER_TOP + 30, foot, accent, kit);
  drawColumn(ctx, right, PAD + COL_W + COL_GAP, PAPER_TOP + 30, foot, accent, kit);
  kit.drawFoot(ctx, spec, foot, height);
}

// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import CountUp from "./CountUp";

// The count is run through a spread of awkward part-way values, so what is shown on the way up can be checked.
vi.mock("motion/react", () => ({ useInView: () => true, useReducedMotion: () => false }));
const finishes = { value: false };
vi.mock("../lib/tween", () => ({
  tween: (from, to, { onUpdate, onComplete }) => {
    for (const part of [0.1234567, 0.5, 0.6576923, 0.9999999]) onUpdate(from + (to - from) * part);
    if (finishes.value) { onUpdate(to); onComplete?.(); }
    return { stop() {} };
  },
}));

// Draws the counter and returns every piece of text its formatter produced, and the drawn element.
function count(value, format = (v) => `${v}%`, props = {}) {
  const seen = [];
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  globalThis.IS_REACT_ACT_ENVIRONMENT = false;
  flushSync(() => root.render(<CountUp value={value} format={(v, p) => { const text = format(v, p); seen.push(text); return text; }} {...props} />));
  return new Promise((done) => setTimeout(() => { const counting = host.querySelector("[data-counting]"); done({ seen, counting, html: host.innerHTML, text: host.textContent }); root.unmount(); host.remove(); }, 20));
}

describe("CountUp", () => {
  it("never shows more places on the way up than the figure it ends on, even with a formatter that does not round", async () => {
    const { seen } = await count(16.5);
    expect(seen.length).toBeGreaterThan(2);
    for (const text of seen) expect(text).toMatch(/^\d+(\.\d)?%$/);
  });

  it("counts a whole number in whole numbers", async () => {
    const { seen } = await count(186649);
    for (const text of seen) expect(text).toMatch(/^\d+%$/);
  });

  it("holds a figure with decimals to the same places all the way up, so it does not change width between 10% and 10.9%", async () => {
    const { seen } = await count(20.7, (v, p) => `${v.toFixed(p)}%`);
    for (const text of seen) expect(text).toMatch(/^\d+\.\d%$/);
  });

  // The figure changes width as it counts, so the box it is drawn in has to follow it: never narrower (a digit could be sliced), never wider (it could stick out of its card).
  const place = (el) => [el.style.width, el.style.whiteSpace, el.style.left, el.style.right, el.style.textAlign];

  it("counts in a box as wide as the figure in it, placed where the final figure will be", async () => {
    const at = async (anchor) => place((await count(20.7, undefined, { anchor })).counting);
    expect(await at("start")).toEqual(["max-content", "nowrap", "0px", "", "left"]);
    expect(await at("end")).toEqual(["max-content", "nowrap", "", "0px", "right"]);
    expect(await at("middle")).toEqual(["max-content", "nowrap", "-1em", "-1em", "center"]);
  });

  // jsdom lays nothing out, so the lines the final value takes are stood in for here.
  const onLines = async (...tops) => {
    const real = Range.prototype.getClientRects;
    Range.prototype.getClientRects = () => tops.map((top) => ({ top }));
    try { return await count(20.7, (v) => `${v} million`); } finally { Range.prototype.getClientRects = real; }
  };

  it("counts a value with words on one line when the final one fits on one", async () => {
    expect(place((await onLines(10, 10)).counting)).toEqual(["max-content", "nowrap", "0px", "", "left"]);
  });

  it("holds a value that takes two lines to the space it has, so it wraps as the final one will", async () => {
    expect(place((await onLines(10, 30)).counting)).toEqual(["", "", "0px", "0px", "left"]);
  });

  it("is left as ordinary text once the count has ended: no counting layer and no hidden copy", async () => {
    finishes.value = true;
    const { counting, text, html } = await count(97.7, (v, p) => `${v.toFixed(p)}%`, { anchor: "middle" });
    finishes.value = false;
    expect(counting).toBeNull();
    expect(text).toBe("97.7%");
    expect(html).not.toContain("visibility");
    expect(html).not.toContain("position: absolute");
  });
});

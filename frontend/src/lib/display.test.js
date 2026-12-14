import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import vm from "node:vm";
import { compactHeader, clean, DEFAULTS, isDefault, load, save, zoomFor, apply, screenScale, KEY } from "./display";

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), m }; };
const fakeRoot = () => { const attrs = new Map(); const style = { zoom: "", setProperty(k, v) { this[k] = v; }, removeProperty(k) { this[k] = ""; } }; return { attrs, style, setAttribute: (k, v) => attrs.set(k, v), removeAttribute: (k) => attrs.delete(k) }; };

describe("display preferences", () => {
  it("starts with everything off", () => { expect(isDefault(DEFAULTS)).toBe(true); });
  it("drops anything it does not understand", () => {
    expect(clean({ size: 9, readable: "yes", spacing: true, nope: 1 })).toEqual({ ...DEFAULTS, spacing: true });
    expect(clean(null)).toEqual(DEFAULTS);
    expect(clean("big")).toEqual(DEFAULTS);
  });
  it("saves a choice, and forgets it when everything goes back to standard", () => {
    const s = memory();
    save({ ...DEFAULTS, size: 1, contrast: true }, s);
    expect(load(s)).toEqual({ ...DEFAULTS, size: 1, contrast: true });
    save(DEFAULTS, s);
    expect(s.m.has(KEY)).toBe(false);
  });
  it("survives damaged storage", () => {
    const s = memory(); s.setItem(KEY, "{not json");
    expect(load(s)).toEqual(DEFAULTS);
  });
  it("holds the zoom back on narrow screens so the page keeps at least 340 pixels", () => {
    expect(zoomFor(2, 1280)).toBe(1.3);
    expect(zoomFor(2, 390)).toBeCloseTo(390 / 340, 5);
    expect(zoomFor(1, 320)).toBe(1);
    expect(zoomFor(0, 1280)).toBe(1);
  });
  it("folds the header into its phone layout early when the text is bigger or wider", () => {
    expect(compactHeader(DEFAULTS, 1280)).toBe(false);
    expect(compactHeader({ ...DEFAULTS, size: 2 }, 1280)).toBe(true);
    expect(compactHeader({ ...DEFAULTS, size: 1 }, 1500)).toBe(false);
    expect(compactHeader({ ...DEFAULTS, readable: true }, 1280)).toBe(true);
    expect(compactHeader({ ...DEFAULTS, readable: true }, 1920)).toBe(false);
    expect(compactHeader(DEFAULTS, 1280)).toBe(false);
  });
  it("puts the choices on the page as attributes", () => {
    const root = fakeRoot();
    apply({ ...DEFAULTS, readable: true, size: 1 }, root, 1280);
    expect(root.attrs.get("data-readable")).toBe("on");
    expect(root.attrs.has("data-spacing")).toBe(false);
    expect(root.style.zoom).toBe("1.15");
    apply(DEFAULTS, root, 1280);
    expect(root.attrs.has("data-readable")).toBe(false);
    expect(root.style.zoom).toBe("");
  });
});

describe("filling a big screen", () => {
  it("leaves phones, tablets and laptops as they are", () => {
    for (const [w, h] of [[320, 640], [390, 844], [1024, 1366], [1280, 800], [1366, 768], [1440, 900]]) expect(screenScale(w, h)).toBe(1);
  });
  it("scales a big screen by its width, held back where it is short for its width, and never past the limit", () => {
    expect(screenScale(1920, 1080)).toBe(1.33);
    expect(screenScale(2560, 1300)).toBe(1.77);
    expect(screenScale(3440, 1300)).toBe(1.85);
    expect(screenScale(2560, 720)).toBe(1); // a very wide, very short window stays as it is
    expect(screenScale(7680, 4000)).toBe(2.4);
    expect(screenScale(0, 0)).toBe(1);
  });
  it("always leaves at least a laptop's width and height of page to see", () => {
    for (let w = 1440; w <= 5200; w += 97) for (let h = 700; h <= 2900; h += 89) {
      const s = screenScale(w, h);
      expect(w / s).toBeGreaterThanOrEqual(1440);
      expect(h / s).toBeGreaterThanOrEqual(700);
    }
  });
  it("is set the same way by the script that runs before the page is drawn", () => {
    const source = fs.readFileSync(new URL("../../public/early.js", import.meta.url), "utf8");
    const first = source.slice(0, source.indexOf("// If the app never draws"));
    const run = (width, height, stored, path = "/") => {
      const style = { setProperty(k, v) { this[k] = v; } };
      const root = { style, setAttribute() {}, appendChild() {}, removeChild() {} };
      // a browser that scales its measurements: a probe at twice the size measures twice as wide
      const probe = () => { const style = { cssText: "" }; return { style, getBoundingClientRect: () => ({ width: style.cssText.includes("zoom:2") ? 200 : 100 }) }; };
      const document = { documentElement: root, createElement: probe };
      vm.runInNewContext(first, { window: { innerWidth: width, innerHeight: height, location: { pathname: path } }, document, localStorage: { getItem: (k) => (k === KEY ? stored : null) } });
      return Number(style.zoom ?? 1);
    };
    for (const [w, h] of [[390, 844], [1440, 900], [1512, 860], [1920, 960], [2560, 1300], [3440, 1300], [5120, 2700]]) {
      expect(run(w, h, null)).toBe(screenScale(w, h));
      for (const size of [1, 2]) {
        const screen = screenScale(w, h);
        expect(run(w, h, JSON.stringify({ ...DEFAULTS, size }))).toBeCloseTo(screen * zoomFor(size, w / screen), 2);
      }
    }
    expect(run(2560, 1300, null, "/embed/mp/1")).toBe(1);
  });
});

describe("drawings on a magnified page", () => {
  // a stand-in for a browser: the drawing is 100 units wide, and the square is reported `at` of the way across it
  const browser = (at, width = 177) => {
    const el = (left, w) => ({ style: {}, setAttribute() {}, appendChild() {}, remove() {}, getBoundingClientRect: () => ({ left, width: w }) });
    let made = 0;
    return { appendChild() {}, ownerDocument: { createElementNS: () => (made++ === 0 ? el(10, width) : el(10 + at * width, 17)) } };
  };
  const fresh = async () => { vi.resetModules(); return (await import("./display")).drawingsStray; };

  it("leaves a browser that draws them in place alone", async () => {
    expect((await fresh())(browser(0.4))).toBe(false);
  });
  it("spots one that moves them by the magnification too far, even a small one", async () => {
    expect((await fresh())(browser(0.4 * 1.77))).toBe(true);
    expect((await fresh())(browser(0.4 * 1.03))).toBe(true);
  });
  it("says nothing when there is nothing to measure", async () => {
    expect((await fresh())(browser(0, 0))).toBe(false);
    expect((await fresh())({})).toBe(false);
  });
});


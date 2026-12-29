import { describe, it, expect } from "vitest";
import { place, shapeAt, pageAt, mesh, PAGE_MS, GAP_MS, inSoftware } from "./pagePeel";

const W = 86, H = 98;
const grid = [0, 0.25, 0.5, 0.75, 1];

describe("the torn-off calendar page", () => {
  it("starts exactly flat on the pad", () => {
    const flat = shapeAt(0);
    for (const u of grid) for (const v of grid) {
      const [x, y, z] = place(u, v, W, H, flat);
      expect(x).toBeCloseTo(u * W, 4);
      expect(y).toBeCloseTo(v * H, 4);
      expect(z).toBeCloseTo(0, 4);
    }
  });

  it("leads with the bottom corner and curls it tighter than the other side", () => {
    const early = shapeAt(0.3);
    const [, , right] = place(1, 1, W, H, early);
    const [, , left] = place(0, 1, W, H, early);
    expect(right).toBeGreaterThan(left);
    expect(right).toBeGreaterThan(8);
  });

  it("stays held along the binding until it has turned", () => {
    for (const p of [0.1, 0.4, 0.7]) {
      for (const u of grid) {
        const [, y, z] = place(u, 0, W, H, shapeAt(p));
        expect(y).toBeCloseTo(0, 4);
        expect(z).toBeCloseTo(0, 4);
      }
    }
  });

  it("does not stretch like rubber: distances across and down the sheet hardly change", () => {
    for (const p of [0.25, 0.45, 0.65, 0.85]) {
      const shape = shapeAt(p);
      let longest = 0;
      for (let i = 0; i < 20; i++) for (let j = 0; j < 20; j++) {
        const a = place(i / 20, j / 20, W, H, shape), b = place((i + 1) / 20, j / 20, W, H, shape), c = place(i / 20, (j + 1) / 20, W, H, shape);
        longest = Math.max(longest, Math.abs(Math.hypot(...a.map((v, k) => v - b[k])) / (W / 20) - 1), Math.abs(Math.hypot(...a.map((v, k) => v - c[k])) / (H / 20) - 1));
      }
      expect(longest).toBeLessThan(0.14);
    }
  });

  it("ends above the rings and gone", () => {
    const [, y] = place(0.5, 1, W, H, shapeAt(1));
    expect(y).toBeLessThan(-H * 0.3);
    expect(pageAt(PAGE_MS, 0).fade).toBe(0);
    expect(pageAt(PAGE_MS + GAP_MS, 1).fade).toBe(0);
  });

  it("gives every corner of the mesh a finite position and a unit normal", () => {
    for (const p of [0, 0.34, 0.55, 1]) {
      const data = mesh(W, H, shapeAt(p));
      expect(data.every(Number.isFinite)).toBe(true);
      for (let k = 0; k < data.length; k += 8) expect(Math.hypot(data[k + 3], data[k + 4], data[k + 5])).toBeCloseTo(1, 4);
    }
  });
});

describe("drawing without a graphics chip", () => {
  const gl = (renderer) => ({ getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 1 }), getParameter: () => renderer });
  it("is told apart from a real one", () => {
    expect(inSoftware(gl("ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (LLVM 10.0.0)), SwiftShader driver)"))).toBe(true);
    expect(inSoftware(gl("llvmpipe (LLVM 15.0.7, 256 bits)"))).toBe(true);
    expect(inSoftware(gl("ANGLE (Apple, ANGLE Metal Renderer: Apple M2 Pro, Unspecified Version)"))).toBe(false);
    expect(inSoftware(gl("Apple GPU"))).toBe(false);
  });
});

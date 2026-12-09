// @vitest-environment jsdom
import { describe, expect, it, vi, afterEach } from "vitest";
import { createRoot } from "react-dom/client";
import { act, useEffect } from "react";
import { useProgressiveRows } from "./useProgressiveRows";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let api;
function Demo({ total, ready }) {
  const [shown, reset] = useProgressiveRows(total, { first: 10, step: 40, ready });
  useEffect(() => { api = { shown, reset }; });
  return <p>{shown}</p>;
}
// Each batch is scheduled after the one before has drawn, so time is moved on one batch at a time.
const tick = (times) => { for (let i = 0; i < times; i++) act(() => { vi.advanceTimersByTime(40); }); };
const mount = (props) => { const el = document.createElement("div"); document.body.append(el); const root = createRoot(el); act(() => root.render(<Demo {...props} />)); return { root, el }; };

afterEach(() => { vi.useRealTimers(); document.body.innerHTML = ""; });

describe("useProgressiveRows", () => {
  it("shows the first rows, and no more until the box is ready", () => {
    vi.useFakeTimers();
    const { root } = mount({ total: 100, ready: false });
    expect(api.shown).toBe(10);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(api.shown).toBe(10);
    act(() => root.unmount());
  });

  it("adds the rest in batches once ready, and stops at the total", () => {
    vi.useFakeTimers();
    const { root } = mount({ total: 100, ready: true });
    expect(api.shown).toBe(10);
    act(() => { vi.advanceTimersByTime(40); });
    expect(api.shown).toBe(50);
    tick(10);
    expect(api.shown).toBe(100);
    act(() => root.unmount());
  });

  it("never shows more rows than there are, and reset goes back to the first rows", () => {
    vi.useFakeTimers();
    const { root } = mount({ total: 6, ready: true });
    expect(api.shown).toBe(6);
    act(() => api.reset());
    expect(api.shown).toBe(6);
    act(() => root.unmount());
    const second = mount({ total: 100, ready: true });
    tick(10);
    expect(api.shown).toBe(100);
    act(() => api.reset());
    expect(api.shown).toBe(10);
    act(() => second.root.unmount());
  });
});

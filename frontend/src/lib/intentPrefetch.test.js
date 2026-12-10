// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";

const preloadView = vi.fn();
vi.mock("../pageLoaders", () => ({ preloadView: (k) => preloadView(k) }));
vi.mock("./lowData", () => ({ lowData: () => false }));
const { installIntentPrefetch, pageKeyOf } = await import("./intentPrefetch");

const link = (href, attrs = {}) => { const a = document.createElement("a"); a.setAttribute("href", href); for (const [k, v] of Object.entries(attrs)) a.setAttribute(k, v); document.body.append(a); return a; };

describe("pageKeyOf", () => {
  it("names the page a link goes to", () => {
    expect(pageKeyOf(link("/payWork"))).toBe("payWork");
    expect(pageKeyOf(link("#/lords/3680"))).toBe("lords");
    expect(pageKeyOf(link("/taxRates/vat?x=1"))).toBe("taxRates");
  });
  it("names nothing for outside links, new-tab links, downloads and the home page", () => {
    expect(pageKeyOf(link("https://example.com/a"))).toBeNull();
    expect(pageKeyOf(link("//example.com/a"))).toBeNull();
    expect(pageKeyOf(link("/payWork", { target: "_blank" }))).toBeNull();
    expect(pageKeyOf(link("/data.csv", { download: "" }))).toBeNull();
    expect(pageKeyOf(link("/"))).toBeNull();
  });
});

describe("installIntentPrefetch", () => {
  beforeEach(() => { preloadView.mockClear(); document.body.innerHTML = ""; vi.useFakeTimers(); });
  it("fetches at once on a touch or keyboard focus, and after a short rest for a mouse", () => {
    const off = installIntentPrefetch();
    const a = link("/payWork");
    a.dispatchEvent(new Event("touchstart", { bubbles: true }));
    expect(preloadView).toHaveBeenCalledWith("payWork");
    preloadView.mockClear();
    a.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    expect(preloadView).toHaveBeenCalledWith("payWork");
    preloadView.mockClear();
    a.dispatchEvent(new MouseEvent("pointerover", { bubbles: true }));
    expect(preloadView).not.toHaveBeenCalled();
    vi.advanceTimersByTime(80);
    expect(preloadView).toHaveBeenCalledWith("payWork");
    off();
  });
  it("does not fetch for a pointer that only passes over", () => {
    const off = installIntentPrefetch();
    const a = link("/payWork");
    a.dispatchEvent(new MouseEvent("pointerover", { bubbles: true }));
    a.dispatchEvent(new MouseEvent("pointerout", { bubbles: true }));
    vi.advanceTimersByTime(200);
    expect(preloadView).not.toHaveBeenCalled();
    off();
  });
});

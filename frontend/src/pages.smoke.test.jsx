// @vitest-environment jsdom
// Draws every page of the site, as a phone and as a desktop, before a build is allowed to go out (see "build" in package.json). A page that throws while drawing shows visitors
// the "Something broke" box, or nothing, and only on the screen size that reaches the faulty line: in December 2026 one line in one phone diagram left a whole page blank on the
// live site. This fails the build instead, so the hosting keeps serving the last good version. No browser and no network: data requests are refused, so it checks that pages
// draw, not how they look (the browser tests in e2e/ do that).
import { beforeAll, afterEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { LOADERS } from "./pageLoaders";
import { TABS } from "../e2e/pageTabs.mjs";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const SCREENS = { phone: 390, desktop: 1280 };
let width = SCREENS.phone;

// The pieces of a browser that pages use and the test environment lacks.
function matches(query) {
  const max = /max-width:\s*([\d.]+)px/.exec(query);
  const min = /min-width:\s*([\d.]+)px/.exec(query);
  if (max || min) return (!max || width <= Number(max[1])) && (!min || width >= Number(min[1]));
  if (/pointer:\s*coarse|hover:\s*none/.test(query)) return width === SCREENS.phone;
  return false;
}

// Every picture is told it is on screen at once, so the drawings that wait to be scrolled to are drawn too.
class SeenAtOnce {
  constructor(callback) { this.callback = callback; }
  observe(target) {
    const box = { x: 0, y: 0, top: 0, left: 0, right: width, bottom: 400, width, height: 400 };
    queueMicrotask(() => this.callback([{ target, isIntersecting: true, intersectionRatio: 1, intersectionRect: box, boundingClientRect: box, rootBounds: { height: 844 } }], this));
  }
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
}
class Still { observe() {} unobserve() {} disconnect() {} }

let App;
let ThemeProvider;
const thrown = [];

beforeAll(async () => {
  // Never the real data service, whatever the build machine has in its settings.
  vi.stubEnv("VITE_SUPABASE_URL", "http://127.0.0.1:1");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "test-key-not-real");
  vi.stubGlobal("fetch", () => Promise.reject(new TypeError("no network in this test")));
  vi.stubGlobal("matchMedia", (query) => ({ get matches() { return matches(query); }, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  vi.stubGlobal("IntersectionObserver", SeenAtOnce);
  vi.stubGlobal("ResizeObserver", Still);
  window.scrollTo = () => {};
  Element.prototype.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
  HTMLCanvasElement.prototype.getContext = () => null;
  SVGElement.prototype.getBBox = () => ({ x: 0, y: 0, width: 0, height: 0 });
  SVGElement.prototype.getTotalLength = () => 0;
  SVGElement.prototype.getComputedTextLength = () => 0;
  window.addEventListener("error", (e) => thrown.push(e.message));

  ({ default: App } = await import("./App"));
  ({ ThemeProvider } = await import("./lib/ThemeContext"));
});

let root;
let host;
afterEach(async () => {
  await act(async () => { root?.unmount(); });
  host?.remove();
  vi.restoreAllMocks();
});

async function open(path) {
  thrown.length = 0;
  // Every error boundary, including the quiet ones round the footer and dialogs, reports here.
  const problems = [];
  vi.spyOn(console, "error").mockImplementation((...args) => {
    if (String(args[0]).startsWith("Caught by ErrorBoundary")) problems.push(String(args[1]?.message ?? args[1]));
  });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  window.history.replaceState(null, "", path);
  host = document.createElement("div");
  host.id = "root"; // App looks for the same element the real page has.
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => { root.render(<ThemeProvider><App /></ThemeProvider>); });
  // The page's code arrives a moment after the frame round it.
  for (let i = 0; i < 1000 && !host.querySelector("h1") && problems.length === 0; i += 1) await act(async () => { await new Promise((r) => setTimeout(r, 10)); });
  await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
  return { problems: [...problems, ...thrown], heading: Boolean(host.querySelector("h1")) };
}

const PAGES = [...new Set(["home", "list", "partymatch", ...Object.keys(LOADERS), ...TABS])];

for (const [screen, pixels] of Object.entries(SCREENS)) {
  describe(`every page draws on a ${screen}`, () => {
    it.each(PAGES)("%s", async (page) => {
      width = pixels;
      const result = await open(page === "home" ? "/" : `/${page}`);
      expect(result).toEqual({ problems: [], heading: true });
    }, 30000);
  });
}

// How a visitor likes the site to look, kept on their own device. It covers text size, a more readable typeface, roomier spacing, stronger contrast,
// underlined links and calmer motion. Nothing here is sent anywhere. The choices are put on the page as attributes (data-readable and so on), and the
// style sheet that reads them is loaded only when one is switched on, so a visitor who changes nothing downloads nothing extra.

export const KEY = "simple-politics-display";
export const DEFAULTS = { size: 0, readable: false, spacing: false, contrast: false, links: false, calm: false };
// Text size is the page zoomed a little, because most of the site's sizes are written in pixels. On a narrow screen the zoom is held back so the page
// is never squeezed into less than 340 pixels, where it would stop fitting.
export const SIZES = [1, 1.15, 1.3];
export const SIZE_LABELS = ["Standard", "Larger", "Largest"];
export const MIN_WIDTH = 340;

// On a big screen the whole page is scaled up so that it fills the screen, keeping the layout it has on a laptop. The layout is left alone up to 1440 pixels wide; above that it grows
// with the width, held back where the window is short for its width (an ultrawide screen), so that there is always a laptop's height of page to see.
export const LAPTOP = { width: 1440, height: 700 };
export const MAX_SCREEN_SCALE = 2.4;
export const screenScale = (width, height) => {
  if (!width || !height) return 1;
  const scale = Math.min(width / LAPTOP.width, height / LAPTOP.height, MAX_SCREEN_SCALE);
  return scale >= 1.03 ? Math.floor(scale * 100) / 100 : 1;
};

export const zoomFor = (size, width) => {
  const wanted = SIZES[size] ?? 1;
  if (!width) return wanted;
  return Math.max(1, Math.min(wanted, width / MIN_WIDTH));
};

// Anything stored that is not understood is dropped, so a changed or damaged value can never leave the page in a strange state.
export function clean(raw) {
  const out = { ...DEFAULTS };
  if (!raw || typeof raw !== "object") return out;
  if (Number.isInteger(raw.size) && raw.size >= 0 && raw.size < SIZES.length) out.size = raw.size;
  for (const k of ["readable", "spacing", "contrast", "links", "calm"]) out[k] = raw[k] === true;
  return out;
}

export const isDefault = (prefs) => JSON.stringify(clean(prefs)) === JSON.stringify(DEFAULTS);

export function load(storage) {
  try {
    const s = storage ?? window.localStorage;
    return clean(JSON.parse(s.getItem(KEY) ?? "null"));
  } catch {
    return { ...DEFAULTS };
  }
}

export function save(prefs, storage) {
  try {
    const s = storage ?? window.localStorage;
    if (isDefault(prefs)) s.removeItem(KEY); else s.setItem(KEY, JSON.stringify(clean(prefs)));
  } catch {
    // The choice still applies for this visit even if it cannot be kept.
  }
}

// The header folds its menu into a drawer at 1100 pixels. Zoomed text makes the page narrower than that, and a wider typeface makes the menu longer.
export const compactHeader = (prefs, width, screen = 1) => {
  if (!width) return false;
  const p = clean(prefs);
  const wide = p.readable || p.spacing;
  const zoom = zoomFor(p.size, width / screen);
  if (zoom <= 1 && !wide) return false;
  return width / screen / zoom <= 1100 + (wide ? 400 : 0);
};

// Current browsers scale what getBoundingClientRect reports along with the page (lib/zoom.js relies on that). One that does not is left at its normal size on a big screen.
let measuresZoomed = null;
const zoomsMeasurements = (root) => {
  if (measuresZoomed == null) {
    // two probes, one at twice the size: comparing them works whether or not the page has already been scaled
    const [plain, twice] = ["", ";zoom:2"].map((extra) => {
      const probe = root.ownerDocument.createElement("div");
      probe.style.cssText = `position:absolute;visibility:hidden;width:100px;height:1px${extra}`;
      root.appendChild(probe);
      return probe;
    });
    measuresZoomed = Math.round((twice.getBoundingClientRect().width / plain.getBoundingClientRect().width) * 10) === 20;
    plain.remove();
    twice.remove();
  }
  return measuresZoomed;
};

// Safari's engine has a fault on a magnified page: anything inside a drawing that the style sheet positions, turns or grows is moved that many times too far (a paper meant to fly
// between two dots lands well past them), whether or not it is animating. This asks the browser directly: a small square moved 40 of a drawing's 100 units should be measured 40% along.
// Where it is not, index.css holds what is inside each drawing at size one (the drawing itself still grows with the page), which puts everything back.
let strays = null;
export const drawingsStray = (root) => {
  if (strays != null) return strays;
  const doc = root.ownerDocument;
  if (!doc?.createElementNS) return false;
  const make = (name) => doc.createElementNS("http://www.w3.org/2000/svg", name);
  const svg = make("svg");
  const square = make("rect");
  svg.setAttribute("width", "100");
  svg.setAttribute("height", "100");
  svg.style.position = "absolute";
  svg.style.visibility = "hidden";
  square.setAttribute("width", "10");
  square.setAttribute("height", "10");
  square.style.transform = "translate(40px, 0px)";
  svg.appendChild(square);
  root.appendChild(svg);
  const outer = svg.getBoundingClientRect();
  const inner = square.getBoundingClientRect();
  svg.remove();
  if (!outer.width) return false; // nothing was laid out, so nothing is known yet
  strays = Math.abs((inner.left - outer.left) / outer.width - 0.4) > 0.005;
  return strays;
};

// Pages shown inside someone else's page keep the size they are given.
const embedded = () => typeof window !== "undefined" && window.location.pathname.startsWith("/embed");

let sheet = null;
// Puts the choices on the page. `root` and `width` can be given so this can be tested without a browser.
export function apply(prefs, root = document.documentElement, width = typeof window === "undefined" ? 0 : window.innerWidth, height = typeof window === "undefined" ? 0 : window.innerHeight) {
  const p = clean(prefs);
  const flags = { readable: p.readable, spacing: p.spacing, contrast: p.contrast, links: p.links, calm: p.calm };
  for (const [k, on] of Object.entries(flags)) {
    if (on) root.setAttribute(`data-${k}`, "on"); else root.removeAttribute(`data-${k}`);
  }
  const screen = screenScale(width, height) > 1 && !embedded() && zoomsMeasurements(root) ? screenScale(width, height) : 1;
  const zoom = Math.round(screen * zoomFor(p.size, width / screen) * 1000) / 1000;
  if (zoom > 1) { root.style.zoom = String(zoom); root.style.setProperty("--ui-zoom", String(zoom)); } else { root.style.removeProperty("zoom"); root.style.removeProperty("--ui-zoom"); }
  // The probe is measured with the mark off, as the mark's own rule would correct it.
  root.removeAttribute("data-svg-unzoom");
  if (zoom > 1 && drawingsStray(root)) { root.setAttribute("data-svg-unzoom", ""); root.style.setProperty("--svg-unzoom", String(1 / zoom)); } else root.style.removeProperty("--svg-unzoom");
  root.setAttribute("data-text-size", String(p.size));
  // Bigger or wider letters need the header's phone layout sooner than the page's own width says, so the menu never runs into the buttons beside it.
  const compact = compactHeader(p, width, screen);
  if (compact) root.setAttribute("data-compact", "on"); else root.removeAttribute("data-compact");
  // The style sheet that holds these rules is only fetched once something needs it: a choice made here, or a header that has to fold.
  if ((!isDefault(p) || compact) && !sheet && typeof document !== "undefined") sheet = import("../display.css");
  return p;
}

export function start() {
  const prefs = load();
  apply(prefs);
  window.addEventListener("resize", () => apply(load()));
  // The header's layout depends on the language, so a change of language lays it out again.
  window.addEventListener("sp-lang", () => apply(load()));
  return prefs;
}

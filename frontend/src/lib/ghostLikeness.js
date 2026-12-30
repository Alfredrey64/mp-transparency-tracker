// Makes the copy of the page being left (pageGhost.js) look exactly as the page did at the moment of the click. A plain clone does not: it is taken back to each element's
// resting state, so anything moving, under the pointer, scrolled or painted on a canvas would jump as the copy appears.

// Every element of the page beside its twin in the copy. An emptied box (a big page, off the screen) has no children, so the walk stops there.
export function pairs(source, copy, out = []) {
  out.push([source, copy]);
  const a = source.children, b = copy.children;
  for (let i = 0; i < a.length && i < b.length; i++) pairs(a[i], b[i], out);
  return out;
}

const HOVERED = ["transform", "translate", "scale", "box-shadow", "border-top-color", "border-right-color", "border-bottom-color", "border-left-color", "background-color", "color", "opacity", "filter", "text-decoration-line"];
const NOT_PROPERTIES = new Set(["offset", "computedOffset", "easing", "composite"]);
const cssName = (k) => (k === "cssOffset" ? "offset" : k === "cssFloat" ? "float" : k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`));

// Called before the copy goes on the page, while the original is still there to be read.
export function matchLook(list, view) {
  const twin = new Map(list);
  const hold = (from, to, names) => {
    if (!names.length) return;
    const now = view.getComputedStyle(from);
    for (const n of names) to.style.setProperty(n, now.getPropertyValue(n), "important");
  };
  for (const [from, to] of list) {
    // Safari writes a shorthand holding var() back into the style attribute as empty longhands ("border-top-width: ;"), so a copied card loses its border. Put those back.
    const empty = [...(from.getAttribute("style") ?? "").matchAll(/(?:^|;)\s*([a-z-]+):\s*(?=;|$)/g)].map((m) => m[1]);
    hold(from, to, empty);
    if (from.matches(":hover")) hold(from, to, HOVERED);
    if (from.tagName === "IMG") { to.loading = "eager"; to.decoding = "sync"; }
    if (from.tagName === "CANVAS" && from.width && from.height) to.getContext("2d")?.drawImage(from, 0, 0);
  }
  // Whatever is part way through an animation or a transition is held where it has got to.
  for (const run of view.document.getAnimations?.() ?? []) {
    const { effect } = run;
    const to = effect?.target && twin.get(effect.target);
    if (!to || effect.pseudoElement) continue;
    hold(effect.target, to, [...new Set(effect.getKeyframes().flatMap((f) => Object.keys(f)).filter((k) => !NOT_PROPERTIES.has(k)).map(cssName))]);
  }
}

// How far each scrolling box inside the page had been moved. A copy starts unscrolled, and can only be scrolled once it is on the page.
export function scrollsOf(list) {
  return list.filter(([from]) => from.scrollLeft || from.scrollTop).map(([from, to]) => [to, from.scrollLeft, from.scrollTop]);
}

// Ids come off the copy, so there is never a second element of the same name. Those inside a drawing stay: its gradients and clips are found by id, and would vanish from the
// copy as soon as the original left the page.
export function dropIds(copy) {
  copy.removeAttribute("id");
  copy.querySelectorAll("[id]").forEach((e) => { if (!e.closest("svg")) e.removeAttribute("id"); });
}

// The page's colours and banner pattern are custom properties set above the page's own content, and the scroll position is one too. The copy sits outside all of that, so it
// is given the values the old page had; otherwise it takes the next page's colour.
export function keepColours(from, ghost, view) {
  const above = [];
  for (let e = from.parentElement; e; e = e.parentElement) above.unshift(e);
  for (const e of above) for (const name of e.style) if (name.startsWith("--") && name !== "--ui-zoom") ghost.style.setProperty(name, e.style.getPropertyValue(name));
  const scrolled = view.getComputedStyle(from).getPropertyValue("--sy");
  if (scrolled) ghost.style.setProperty("--sy", scrolled);
}

// How far the copy has to be moved down to sit where the original was. On a very large page the boxes standing in for what is off the screen can lose a margin, which would
// shift everything after them by a few pixels, so the first block that starts on the screen is measured in both.
export function drift(list, below) {
  for (const [from, to] of list) {
    const a = from.getBoundingClientRect();
    if (a.height < 8 || a.top < below || !from.childElementCount) continue;
    return to.childElementCount ? a.top - to.getBoundingClientRect().top : 0;
  }
  return 0;
}

// Pictures in a copy are drawn a moment after it is made, even ones already on screen, which would show as blank circles. The copy stays see-through until they are ready
// (the real page is underneath, looking the same), or for a sixth of a second at most.
export function whenPainted(list, ghost, view) {
  const waiting = list.filter(([from, to]) => {
    if (from.tagName !== "IMG" || !from.complete || !to.decode) return false;
    const r = from.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < view.innerHeight;
  });
  if (!waiting.length) return Promise.resolve();
  ghost.style.opacity = "0";
  const show = () => { ghost.style.opacity = ""; };
  return Promise.race([Promise.allSettled(waiting.map(([, to]) => to.decode())), new Promise((resolve) => setTimeout(resolve, 160))]).then(show, show);
}

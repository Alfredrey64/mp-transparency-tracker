import { toCss } from "./zoom.js";
import { drift, dropIds, keepColours, matchLook, pairs, scrollsOf, whenPainted } from "./ghostLikeness.js";
// A picture of the page you are leaving, laid over the new one and then faded away, so one page melts into the next without a dip to a blank or pale screen. It is a copy
// of the page's own markup (not a screenshot), placed where the old page was on screen, under the header and everything fixed to the screen. On a very large page only what
// is on the screen is copied (the rest is left as empty boxes of the same size), and nothing in the copy can be clicked, focused or read out.
const MAX_NODES = 3500;
const FADE_MS = 210;

// A copy of a very large page: everything on the screen in full, and each block above or below it as an empty box of the same size, so nothing on the screen moves.
// Tables are copied whole, since emptying cells would change their columns. Returns null if what is on screen is itself too much to copy.
function copyInView(source, view) {
  let count = 0;
  const copy = (el) => {
    const out = el.cloneNode(false);
    for (const node of el.childNodes) {
      if (node.nodeType !== 1) { out.appendChild(node.cloneNode(false)); continue; }
      if (++count > MAX_NODES) return out;
      const box = node.getBoundingClientRect();
      if (box.height && (box.bottom < 0 || box.top > view.innerHeight) && node.childElementCount && !node.closest("table")) {
        const shell = node.cloneNode(false);
        shell.style.boxSizing = "border-box";
        shell.style.width = `${toCss(box.width)}px`;
        shell.style.height = `${toCss(box.height)}px`;
        out.appendChild(shell);
      } else out.appendChild(copy(node));
    }
    return out;
  };
  const out = copy(source);
  return count > MAX_NODES ? null : out;
}

export function takeGhost(doc = document) {
  removeGhosts(doc);
  const main = doc.getElementById("main-content");
  if (!main) return null;
  const view = doc.defaultView;
  const header = doc.querySelector(".site-header");
  const top = Math.max(0, header ? header.getBoundingClientRect().bottom : 0);
  const rect = main.getBoundingClientRect();
  if (rect.bottom <= top || rect.top >= view.innerHeight) return null;

  const copy = main.getElementsByTagName("*").length > MAX_NODES ? copyInView(main, view) : main.cloneNode(true);
  if (!copy) return null;
  const twins = pairs(main, copy);
  matchLook(twins, view);
  const scrolled = scrollsOf(twins);
  copy.removeAttribute("tabindex");
  dropIds(copy);

  const inner = doc.createElement("div");
  inner.className = "page-ghost-inner";
  inner.style.cssText = `top:${toCss(rect.top - top)}px;left:${toCss(rect.left)}px;width:${toCss(rect.width)}px`;
  inner.appendChild(copy);
  const ghost = doc.createElement("div");
  ghost.className = "page-ghost";
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  ghost.style.top = `${toCss(top)}px`;
  ghost.appendChild(inner);
  // The "On this page" button belongs to the page and is made again for the next one, so it goes into the copy and fades out with it. The copy reaches the foot of the
  // screen, so a button fixed to the foot stays exactly where it was.
  for (const tool of doc.querySelectorAll('.pt-tools[data-on="1"]')) ghost.appendChild(tool.cloneNode(true));
  keepColours(main, ghost, view);
  doc.body.appendChild(ghost);
  for (const [el, left, down] of scrolled) { el.scrollLeft = left; el.scrollTop = down; }
  const off = drift(twins, top);
  if (Math.abs(off) > 0.5) inner.style.top = `${toCss(rect.top - top + off)}px`;
  const ready = whenPainted(twins, ghost, view);

  return { ...fading(ghost), ready };
}

// A layer over the page that is faded away by the graphics chip, so a busy moment on the page cannot make it stutter.
function fading(ghost) {
  let gone = false;
  const remove = () => { if (!gone) { gone = true; ghost.remove(); } };
  setTimeout(remove, FADE_MS + 600);
  return {
    remove,
    // Fades the picture away over the new page (already in place underneath), then takes it away and calls `done`.
    fade(done) {
      if (gone) { done?.(); return; }
      const finish = () => { remove(); done?.(); };
      if (!ghost.animate) { finish(); return; }
      ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS, easing: "cubic-bezier(0.15, 0.75, 0.25, 1)", fill: "forwards" }).finished.then(finish, finish);
    },
  };
}

// The same for the first page, where the frame the page was sent with (scripts/prerender.mjs) is held over the app as it draws, then faded away. Words in the frame that
// had not yet appeared stay unseen.
export function coverOpening(frame, doc = document) {
  removeGhosts(doc);
  const view = doc.defaultView;
  const copy = frame.cloneNode(true);
  const parts = ":scope > .pre-top > *, :scope > :not(.pre-top)";
  const shown = copy.querySelectorAll(parts);
  frame.querySelectorAll(parts).forEach((e, i) => { shown[i].style.opacity = view.getComputedStyle(e).opacity; });
  copy.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
  const ghost = doc.createElement("div");
  ghost.className = "page-ghost page-ghost-open";
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  ghost.appendChild(copy);
  doc.body.appendChild(ghost);
  return fading(ghost);
}

export function removeGhosts(doc = document) {
  doc.querySelectorAll(".page-ghost").forEach((g) => g.remove());
}

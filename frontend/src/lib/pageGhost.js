import { toCss } from "./zoom.js";
// A picture of the page you are leaving, laid over the new one and then wiped away from the top down, so the new page is revealed edge first, the two are never mixed (no
// words showing through each other) and the screen never dips to blank or to a pale flash in between. It is a copy of the page's own markup (not a screenshot), placed where the old page was on screen, under the header and everything fixed to
// the screen. On a very large page only what is on the screen is copied (the rest is left as empty boxes of the same size), and nothing in the copy can be clicked, focused or read out.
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
  copy.removeAttribute("id");
  copy.removeAttribute("tabindex");
  copy.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));

  const inner = doc.createElement("div");
  inner.className = "page-ghost-inner";
  inner.style.cssText = `top:${toCss(rect.top - top)}px;left:${toCss(rect.left)}px;width:${toCss(rect.width)}px`;
  inner.appendChild(copy);
  // Two layers that move in opposite directions: the outer one (which clips) slides down while the inner one slides up by the same amount, so the picture stays where it is on
  // the screen and only its top edge comes down. Moving layers is done by the graphics chip, so a busy moment on the page cannot make it stutter, as animating the clip itself could.
  const shift = doc.createElement("div");
  shift.className = "page-ghost-shift";
  shift.appendChild(inner);
  const clip = doc.createElement("div");
  clip.className = "page-ghost-clip";
  clip.appendChild(shift);
  const ghost = doc.createElement("div");
  ghost.className = "page-ghost";
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  ghost.style.top = `${toCss(top)}px`;
  ghost.appendChild(clip);
  doc.body.appendChild(ghost);

  let gone = false;
  const remove = () => { if (!gone) { gone = true; ghost.remove(); } };
  setTimeout(remove, FADE_MS + 600);
  return {
    remove,
    // Wipes the picture away from the top down, over the new page (already in place underneath), then takes it away and calls `done`.
    fade(done) {
      if (gone) { done?.(); return; }
      const finish = () => { remove(); done?.(); };
      if (!clip.animate) { finish(); return; }
      const timing = { duration: FADE_MS, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" };
      shift.animate([{ transform: "translate3d(0, 0, 0)" }, { transform: "translate3d(0, -100%, 0)" }], timing);
      clip.animate([{ transform: "translate3d(0, 0, 0)" }, { transform: "translate3d(0, 100%, 0)" }], timing).finished.then(finish, finish);
    },
  };
}

export function removeGhosts(doc = document) {
  doc.querySelectorAll(".page-ghost").forEach((g) => g.remove());
}

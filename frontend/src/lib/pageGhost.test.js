// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from "vitest";
import { takeGhost, removeGhosts, coverOpening } from "./pageGhost";

describe("takeGhost", () => {
  beforeEach(() => { document.body.innerHTML = ""; });

  it("returns nothing when there is no page", () => {
    expect(takeGhost()).toBeNull();
  });

  it("copies the page without its ids, hides it from everything, and takes it away again", () => {
    document.body.innerHTML = `<header class="site-header"></header><main id="main-content" tabindex="-1"><h1 id="t">Title</h1></main>`;
    const main = document.getElementById("main-content");
    main.getBoundingClientRect = () => ({ top: 10, bottom: 600, left: 0, right: 800, width: 800, height: 590 });
    const ghost = takeGhost();
    expect(ghost).not.toBeNull();
    const g = document.querySelector(".page-ghost");
    expect(g.getAttribute("aria-hidden")).toBe("true");
    expect(g.querySelector("[id]")).toBeNull();
    expect(g.textContent).toBe("Title");
    expect(document.querySelectorAll("#main-content")).toHaveLength(1);
    ghost.remove();
    expect(document.querySelector(".page-ghost")).toBeNull();
  });

  it("leaves a very large page to the plain fade", () => {
    document.body.innerHTML = `<main id="main-content">${"<i></i>".repeat(5001)}</main>`;
    expect(takeGhost()).toBeNull();
  });

  it("copies what is on screen of a very large page, leaving the rest as boxes of the same size", () => {
    document.body.innerHTML = `<main id="main-content"><section class="seen"><p>On screen</p></section><section class="below">${"<i></i>".repeat(5001)}</section></main>`;
    const box = (top, height) => () => ({ top, bottom: top + height, left: 0, right: 800, width: 800, height });
    document.getElementById("main-content").getBoundingClientRect = box(10, 9000);
    document.querySelector(".seen").getBoundingClientRect = box(10, 300);
    document.querySelector(".below").getBoundingClientRect = box(5000, 4000);
    const ghost = takeGhost();
    expect(ghost).not.toBeNull();
    const copy = document.querySelector(".page-ghost");
    expect(copy.textContent).toBe("On screen");
    expect(copy.querySelectorAll("i")).toHaveLength(0);
    expect(copy.querySelector(".below").style.height).toBe("4000px");
    ghost.remove();
  });

  it("keeps only one picture at a time", () => {
    document.body.innerHTML = `<div class="page-ghost"></div><div class="page-ghost"></div>`;
    removeGhosts();
    expect(document.querySelectorAll(".page-ghost")).toHaveLength(0);
  });

  it("holds a copy of the first page's frame over it, keeping unseen words unseen", () => {
    document.body.innerHTML = `<div id="root"><div class="pre" data-path="/x"><div class="pre-top"><h1 style="opacity:0">Heading</h1></div></div></div>`;
    const cover = coverOpening(document.querySelector(".pre"));
    const layer = document.querySelector(".page-ghost-open");
    expect(layer.getAttribute("aria-hidden")).toBe("true");
    expect(layer.querySelector("h1").style.opacity).toBe("0");
    cover.remove();
    expect(document.querySelector(".page-ghost")).toBeNull();
  });
});

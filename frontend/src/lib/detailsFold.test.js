// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { installDetailsFold } from "./detailsFold";

// jsdom has no layout or animations, so the animation is a stub that records what it was asked to do and lets the test finish it.
function setup(html) {
  document.body.innerHTML = html;
  const animations = [];
  HTMLElement.prototype.animate = vi.fn(function (frames, options) {
    const a = { frames, options, cancel: vi.fn(() => a.oncancel?.()), finish: () => a.onfinish?.() };
    animations.push(a);
    return a;
  });
  return { animations, off: installDetailsFold(document), box: document.querySelector("details"), summary: document.querySelector("summary") };
}

afterEach(() => { delete HTMLElement.prototype.animate; document.body.innerHTML = ""; });

describe("installDetailsFold", () => {
  it("opens at once, with the height animated", () => {
    const { animations, box, summary, off } = setup("<details><summary>More</summary><p>Words</p></details>");
    summary.click();
    expect(box.open).toBe(true);
    expect(animations).toHaveLength(1);
    expect(box.style.overflow).toBe("hidden");
    animations[0].finish();
    expect(box.open).toBe(true);
    expect(box.style.overflow).toBe("");
    off();
  });

  it("stays open until the closing fold has finished", () => {
    const { animations, box, summary, off } = setup("<details open><summary>More</summary><p>Words</p></details>");
    summary.click();
    expect(box.open).toBe(true);
    animations[0].finish();
    expect(box.open).toBe(false);
    off();
  });

  it("turns round if pressed again part-way", () => {
    const { animations, box, summary, off } = setup("<details open><summary>More</summary><p>Words</p></details>");
    summary.click();
    summary.click();
    expect(animations[0].cancel).toHaveBeenCalled();
    animations[1].finish();
    expect(box.open).toBe(true);
    off();
  });

  it("leaves a link inside the summary alone, and boxes marked data-no-fold", () => {
    const { animations, box, off } = setup('<details><summary><a href="#x">Go</a></summary></details><details data-no-fold><summary id="b">Plain</summary></details>');
    box.querySelector("a").click();
    document.getElementById("b").click();
    expect(animations).toHaveLength(0);
    off();
  });

  it("does nothing when the reader asks for reduced motion", () => {
    window.matchMedia = () => ({ matches: true });
    const { animations, summary, off } = setup("<details><summary>More</summary></details>");
    summary.click();
    expect(animations).toHaveLength(0);
    off();
    delete window.matchMedia;
  });
});

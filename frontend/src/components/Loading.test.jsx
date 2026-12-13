import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import Loading from "./Loading";

const file = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("Loading", () => {
  it("a whole page is the chamber and nothing else: no boxes, no pulsing lines, and no words to see at first", () => {
    const html = renderToStaticMarkup(<Loading />);
    expect(html).toContain("loading-page");
    expect(html).toContain("/chamber.svg");
    expect(html).not.toContain("loading-tiles");
    expect(html).not.toContain("loading-bars");
    expect(html).toContain("Loading…");
    expect(html).not.toContain('data-on="1"');
    expect(html).not.toContain("Try again");
  });

  it("a box inside a page draws the same chamber, small", () => {
    const html = renderToStaticMarkup(<Loading compact />);
    expect(html).not.toContain("loading-page");
    expect(html).not.toContain("loading-slow");
    expect(html).toContain("ld-house");
  });

  it("the chamber has one seat for each of the 650 MPs", () => {
    expect(file("../../public/chamber.svg").match(/h0/g)).toHaveLength(650);
  });

  it("the first-load screen draws the same picture and holds its rules, and it is saved for use offline", () => {
    const page = file("../../index.html");
    for (const part of ['src="/chamber.svg"', ".ld-house{", "@keyframes ld-wipe"]) expect(page).toContain(part);
    expect(file("../../public/sw.js")).toContain('cache.add("/chamber.svg")');
  });
});

// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { hideBrokenImages } from "./brokenImages";

describe("hideBrokenImages", () => {
  it("marks a picture that fails and unmarks it if another source loads", () => {
    const stop = hideBrokenImages(document);
    const img = document.body.appendChild(document.createElement("img"));
    img.dispatchEvent(new Event("error"));
    expect(img.hasAttribute("data-broken")).toBe(true);
    img.dispatchEvent(new Event("load"));
    expect(img.hasAttribute("data-broken")).toBe(false);
    stop();
    img.dispatchEvent(new Event("error"));
    expect(img.hasAttribute("data-broken")).toBe(false);
  });
});

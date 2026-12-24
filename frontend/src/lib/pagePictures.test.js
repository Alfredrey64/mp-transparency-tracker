import { describe, it, expect } from "vitest";
import { pagePictures } from "./pagePictures";

const can = { startViewTransition() {} };
const ua = {
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1",
  iphoneChrome: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0 Mobile/15E148 Safari/604.1",
  macSafari: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15",
  chrome: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
  headless: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/140.0.0.0 Safari/537.36",
  firefox: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:145.0) Gecko/20100101 Firefox/145.0",
};

describe("page pictures", () => {
  it("are never used in Safari's engine, whatever the browser is called", () => {
    for (const agent of [ua.iphone, ua.iphoneChrome, ua.macSafari]) expect(pagePictures(can, agent)).toBe(false);
  });
  it("are used in the other engines that offer them", () => {
    for (const agent of [ua.chrome, ua.headless, ua.firefox]) expect(pagePictures(can, agent)).toBe(true);
  });
  it("are not used where the browser has none", () => {
    expect(pagePictures({}, ua.chrome)).toBe(false);
  });
});

import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import LoadingHero from "./LoadingHero";

describe("LoadingHero", () => {
  it("draws a chamber of whole seats and three lines about what is being fetched, hidden from screen readers", () => {
    const html = renderToStaticMarkup(<LoadingHero />);
    expect((html.match(/<circle/g) ?? []).length).toBeGreaterThan(60);
    expect(html).toContain('aria-hidden="true"');
    for (const line of ["Opening the register", "Counting the votes", "Checking the figures"]) expect(html).toContain(line);
  });
});

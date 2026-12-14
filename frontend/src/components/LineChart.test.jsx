import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import LineChart from "./LineChart";

describe("a line chart before it has measured its width", () => {
  // A chart wider than 960 is drawn taller than its stated height. A box of the stated height alone let the page dip for a frame each time a chart was redrawn (a region or a place picked).
  it("holds its space with an empty drawing of the widest shape, not only a minimum height", () => {
    const html = renderToStaticMarkup(<LineChart lines={[{ name: "a", points: [{ x: 2000, y: 1 }, { x: 2001, y: 2 }] }]} xTicks={[]} yFormat={(v) => String(v)} ariaLabel="a chart" accent="#123456" height={300} />);
    expect(html).toContain('viewBox="0 0 960 300"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("min-height:300px");
  });
});

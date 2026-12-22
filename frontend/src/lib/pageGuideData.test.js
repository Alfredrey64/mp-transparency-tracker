import { describe, it, expect } from "vitest";
import { NO_GUIDE, guideFor } from "./pageGuideData";
import * as guides from "../data/pageGuides";
import { PAGE_NAMES } from "../../e2e/pageList.mjs";

describe("pages with no explainer box", () => {
  it("are exactly the ones listed, so no page holds space for a box it will not show", () => {
    expect(PAGE_NAMES.filter((p) => !guideFor(guides, p)).sort()).toEqual([...NO_GUIDE].sort());
  });
});

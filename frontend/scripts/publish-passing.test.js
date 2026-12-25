import { describe, it, expect } from "vitest";
import { pickPassing } from "./publish-passing.mjs";

// A pretend set of files: `ok(inPlace)` stands for the tests.
function run(files, ok) {
  const inPlace = new Set(files);
  const result = pickPassing(files, { apply: (f) => inPlace.add(f), revert: (f) => inPlace.delete(f), test: () => ok(inPlace) });
  return { ...result, left: [...inPlace].sort() };
}

describe("publishing each page's new figures on their own", () => {
  it("publishes everything when the tests pass", () => {
    expect(run(["a", "b"], () => true)).toMatchObject({ passed: ["a", "b"], held: [], left: ["a", "b"] });
  });
  it("holds back only the file that upsets the tests", () => {
    expect(run(["a", "bad", "c"], (s) => !s.has("bad"))).toMatchObject({ passed: ["a", "c"], held: ["bad"], left: ["a", "c"] });
  });
  it("lets in a file that needs one listed after it", () => {
    expect(run(["needs", "base", "bad"], (s) => !s.has("bad") && (!s.has("needs") || s.has("base")))).toMatchObject({ held: ["bad"], left: ["base", "needs"] });
  });
  it("publishes nothing when the tests fail without any new figures", () => {
    expect(run(["a", "b"], () => false)).toMatchObject({ passed: [], held: ["a", "b"], broken: true, left: [] });
  });
});

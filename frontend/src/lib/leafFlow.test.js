import { describe, expect, it } from "vitest";
import { laneOf, leafOrder } from "./leafFlow";

describe("leaves on the bill tree", () => {
  const routes = [{ key: "gone", n: 13 }, { key: "second", n: 267 }, { key: "law", n: 8 }];
  const order = leafOrder(routes);
  it("divide as the bills did", () => {
    expect(order).toHaveLength(288);
    for (const r of routes) expect(order.filter((key) => key === r.key)).toHaveLength(r.n);
  });
  it("send a gold leaf along early and then at even spaces", () => {
    const law = order.flatMap((key, i) => (key === "law" ? [i] : []));
    expect(law[0]).toBeLessThan(36);
    const gaps = law.slice(1).map((at, i) => at - law[i]);
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThanOrEqual(2);
  });
  it("keep every leaf inside its branch", () => {
    for (let k = 0; k < 200; k += 1) expect(Math.abs(laneOf(k))).toBeLessThanOrEqual(1);
  });
});
